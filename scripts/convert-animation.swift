// Converts the owner's Higgsfield clips into web-ready entry videos.
//
// Run: npm run convert-animation              (converts every film in the list below)
//      npm run convert-animation -- "ver 02 upscaled"  (converts just that one)
// macOS only: uses the built-in AVFoundation, so nothing extra needs installing.
//
// Each film is a version folder in animation/ with one folder per act:
//   animation/<version>/act 1/*, act 2/*, ...   (any number of acts; clips play in order of the
//   number after the act number, e.g. "act 2 - 01", "act 2 - 02")
// Output, in the film's folder under public/animation/:
//   act1.mp4, act2.mp4, ...
//   act{N}-first.jpg (shown while a video loads)
//   still.jpg (the reduced-motion image, if the film has one)
//
// What it does to each act:
// - joins the act's clips into one video
// - resizes every clip to fill the film's size, e.g. 1280×720 (a few pixels are trimmed at the edges
//   where shapes differ)
// - sets one frame rate (30 fps) and removes the sound
// - saves it as a normal, compact web video (a full picture every second)

import AVFoundation
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers

// Set per film by the loop at the bottom.
var width = 1280
var height = 720
let fps: Int32 = 30

let keyframeEveryNFrames = 30  // how often a full picture is stored (30 = once a second)

/// One entry film: where its clips are and where the web files go.
struct Film {
  let source: String  // version folder inside animation/
  let output: String  // folder inside public/animation/ (the site reads from here)
  let still: String?  // reduced-motion image inside animation/stills/, if any
  let width: Int  // picture size of the web videos
  let height: Int
  let bitsPerSecond: Int  // picture data per second: higher is sharper but a bigger download
}

let films = [
  Film(
    source: "ver 01", output: "desktop", still: "reduced-motion-shopfront.jpg",
    width: 1280, height: 720, bitsPerSecond: 2_500_000),  // the letter
  // The owner's ver 02 edit upscaled to 1080p (Bytedance Video Upscale; see docs/intro-2/PRODUCTION.md).
  // Fine miniature detail (windows, leaves) needs more data than the drawn film to stay sharp.
  Film(
    source: "ver 02 upscaled", output: "miniature", still: "reduced-motion-miniature.jpg",
    width: 1920, height: 1080, bitsPerSecond: 10_000_000),  // stop-motion miniature London
]

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let animationDir = root.appendingPathComponent("animation")
// Set per film by the loop at the bottom.
var inputDir = animationDir
var outputDir = animationDir

func fail(_ message: String) -> Never {
  FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
  exit(1)
}

/// The film's act numbers, from its "act N" folders (1, 2, ...).
func actNumbers() -> [Int] {
  let names = (try? FileManager.default.contentsOfDirectory(atPath: inputDir.path)) ?? []
  let numbers = names.compactMap { name -> Int? in
    guard name.hasPrefix("act ") else { return nil }
    return Int(name.dropFirst(4).trimmingCharacters(in: .whitespaces))
  }.sorted()
  if numbers.isEmpty { fail("No \"act N\" folders found in \(inputDir.path)") }
  if numbers != Array(1...numbers.count) { fail("Act folders in \(inputDir.path) should be act 1, act 2, ... with no gaps") }
  return numbers
}

/// The clip's number: the second number in its name ("act 2 - 03 - lit up" → 3), so spacing
/// differences like "act 2-01" and "act 2 - 02" still sort correctly.
func clipNumber(_ url: URL) -> Int {
  let name = url.deletingPathExtension().lastPathComponent
  let numbers = name.split(whereSeparator: { !$0.isNumber }).compactMap { Int($0) }
  return numbers.count >= 2 ? numbers[1] : Int.max
}

func clips(forAct n: Int) -> [URL] {
  let dir = inputDir.appendingPathComponent("act \(n)")
  let files = (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? []
  let videos = files
    .filter { ["mov", "mp4", "m4v"].contains($0.pathExtension.lowercased()) }
    .sorted { a, b in
      let (na, nb) = (clipNumber(a), clipNumber(b))
      if na != nb { return na < nb }
      return a.lastPathComponent.localizedStandardCompare(b.lastPathComponent) == .orderedAscending
    }
  if videos.isEmpty { fail("No clips found in \(dir.path)") }
  return videos
}

/// Joins the clips (video only) and returns the joined video plus how to resize each clip.
func buildComposition(_ urls: [URL]) -> (AVMutableComposition, AVMutableVideoComposition) {
  let composition = AVMutableComposition()
  guard let track = composition.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)
  else { fail("Could not create a video track") }

  let instruction = AVMutableVideoCompositionInstruction()
  let layer = AVMutableVideoCompositionLayerInstruction(assetTrack: track)
  var cursor = CMTime.zero

  for url in urls {
    let asset = AVURLAsset(url: url)
    guard let source = asset.tracks(withMediaType: .video).first else { fail("No video in \(url.lastPathComponent)") }
    let range = CMTimeRange(start: .zero, duration: source.timeRange.duration)
    do { try track.insertTimeRange(range, of: source, at: cursor) } catch { fail("Could not add \(url.lastPathComponent): \(error)") }

    // Scale so the clip covers the whole frame, centred ("aspect fill").
    let shown = source.naturalSize.applying(source.preferredTransform)
    let w = abs(shown.width), h = abs(shown.height)
    let scale = max(CGFloat(width) / w, CGFloat(height) / h)
    let dx = (CGFloat(width) - w * scale) / 2
    let dy = (CGFloat(height) - h * scale) / 2
    let transform = source.preferredTransform
      .concatenating(CGAffineTransform(scaleX: scale, y: scale))
      .concatenating(CGAffineTransform(translationX: dx, y: dy))
    layer.setTransform(transform, at: cursor)

    print("  + \(url.lastPathComponent) (\(Int(w))×\(Int(h)), \(String(format: "%.2f", range.duration.seconds))s)")
    cursor = cursor + range.duration
  }

  instruction.timeRange = CMTimeRange(start: .zero, duration: cursor)
  instruction.layerInstructions = [layer]
  let videoComposition = AVMutableVideoComposition()
  videoComposition.renderSize = CGSize(width: width, height: height)
  videoComposition.frameDuration = CMTime(value: 1, timescale: fps)
  videoComposition.instructions = [instruction]
  return (composition, videoComposition)
}

func encode(act: Int, bitsPerSecond: Int, to output: URL) {
  let (composition, videoComposition) = buildComposition(clips(forAct: act))
  try? FileManager.default.removeItem(at: output)

  guard let reader = try? AVAssetReader(asset: composition) else { fail("Could not read act \(act)") }
  let readerOutput = AVAssetReaderVideoCompositionOutput(
    videoTracks: composition.tracks(withMediaType: .video),
    videoSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
  readerOutput.videoComposition = videoComposition
  reader.add(readerOutput)

  guard let writer = try? AVAssetWriter(outputURL: output, fileType: .mp4) else { fail("Could not write \(output.path)") }
  writer.shouldOptimizeForNetworkUse = true  // lets the browser start playing before the whole file arrives
  let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: bitsPerSecond,
      AVVideoMaxKeyFrameIntervalKey: keyframeEveryNFrames,
      AVVideoAllowFrameReorderingKey: false,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    ],
  ])
  input.expectsMediaDataInRealTime = false
  writer.add(input)

  reader.startReading()
  writer.startWriting()
  writer.startSession(atSourceTime: .zero)

  while let buffer = readerOutput.copyNextSampleBuffer() {
    while !input.isReadyForMoreMediaData { usleep(2_000) }
    if !input.append(buffer) { fail("Encoding failed: \(writer.error?.localizedDescription ?? "unknown")") }
  }
  input.markAsFinished()
  let done = DispatchSemaphore(value: 0)
  writer.finishWriting { done.signal() }
  done.wait()
  if writer.status != .completed { fail("Encoding failed: \(writer.error?.localizedDescription ?? "unknown")") }
}

func saveJPEG(_ image: CGImage, to url: URL, quality: Double = 0.82) {
  guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil)
  else { fail("Could not write \(url.path)") }
  CGImageDestinationAddImage(dest, image, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
  CGImageDestinationFinalize(dest)
}

/// Saves the first frame of a finished video as a JPEG.
func savePosters(video: URL, act: Int) {
  let asset = AVURLAsset(url: video)
  let generator = AVAssetImageGenerator(asset: asset)
  generator.requestedTimeToleranceBefore = .zero
  generator.requestedTimeToleranceAfter = .zero
  for (name, time) in [("first", CMTime.zero)] {
    guard let image = try? generator.copyCGImage(at: time, actualTime: nil) else { fail("No \(name) frame for act \(act)") }
    saveJPEG(image, to: outputDir.appendingPathComponent("act\(act)-\(name).jpg"))
  }
}

/// Copies the reduced-motion still, at most 2048px wide, as a compressed JPEG.
func saveStill(_ name: String) {
  let source = animationDir.appendingPathComponent("stills/\(name)")
  guard let src = CGImageSourceCreateWithURL(source as CFURL, nil),
    let image = CGImageSourceCreateThumbnailAtIndex(src, 0, [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceThumbnailMaxPixelSize: 2048,
    ] as CFDictionary)
  else { fail("Could not read \(source.path)") }
  saveJPEG(image, to: outputDir.appendingPathComponent("still.jpg"), quality: 0.8)
}

func sizeText(_ url: URL) -> String {
  let bytes = (try? FileManager.default.attributesOfItem(atPath: url.path)[.size] as? Int) ?? 0
  return String(format: "%.1f MB", Double(bytes) / 1_000_000)
}

// Convert every film, or only the one named on the command line.
let wanted = CommandLine.arguments.dropFirst().first
let chosen = films.filter { wanted == nil || $0.source == wanted }
if chosen.isEmpty { fail("No film called \"\(wanted ?? "")\". Films: \(films.map(\.source).joined(separator: ", "))") }

for film in chosen {
  (width, height) = (film.width, film.height)
  inputDir = animationDir.appendingPathComponent(film.source)
  outputDir = root.appendingPathComponent("public/animation/\(film.output)")
  print("\(film.source) → public/animation/\(film.output)/ (\(width)×\(height))")
  try? FileManager.default.createDirectory(at: outputDir, withIntermediateDirectories: true)

  for act in actNumbers() {
    print("Act \(act):")
    let out = outputDir.appendingPathComponent("act\(act).mp4")
    encode(act: act, bitsPerSecond: film.bitsPerSecond, to: out)
    savePosters(video: out, act: act)
    let seconds = AVURLAsset(url: out).duration.seconds
    print("  → \(out.lastPathComponent): \(String(format: "%.2f", seconds))s, \(sizeText(out))")
  }
  if let still = film.still {
    saveStill(still)
    print("Still → still.jpg: \(sizeText(outputDir.appendingPathComponent("still.jpg")))")
  }

  // Some sandboxed environments leave temporary copies (name.mp4.sb-…) behind; remove them.
  for file in (try? FileManager.default.contentsOfDirectory(atPath: outputDir.path)) ?? [] where file.contains(".sb-") {
    try? FileManager.default.removeItem(at: outputDir.appendingPathComponent(file))
  }
}
