// Converts the owner's Higgsfield clips into web-ready entry videos.
//
// Run: npm run convert-animation   (macOS only: uses the built-in AVFoundation,
// so nothing extra needs installing)
//
// Input:  animation/act 1/*, animation/act 2/*, animation/act 3/*  (clips play in filename order)
//         animation/stills/reduced-motion-shopfront.jpg
// Output: public/animation/desktop/act1.mp4, act2.mp4, act3.mp4
//         public/animation/desktop/act{N}-first.jpg and act{N}-last.jpg (shown while a video loads)
//         public/animation/desktop/still.jpg (the reduced-motion image)
//
// What it does to each act:
// - joins the act's clips into one video
// - resizes every clip to fill 1280×720 (a few pixels are trimmed at the edges where shapes differ)
// - sets one frame rate (30 fps) and removes the sound
// - Act 1 just plays, so it is a normal small video (a full picture every second).
//   Acts 2 and 3 are scrubbed by scrolling, so EVERY frame is stored as a full picture.
//   That makes them bigger, but the browser can jump to any moment instantly, forwards or backwards.

import AVFoundation
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers

let width = 1280
let height = 720
let fps: Int32 = 30

struct ActSettings {
  let number: Int
  let keyframeEveryNFrames: Int  // 1 = every frame is a full picture (needed for smooth scrubbing)
  let bitsPerSecond: Int
}

let acts = [
  ActSettings(number: 1, keyframeEveryNFrames: 30, bitsPerSecond: 2_500_000),
  ActSettings(number: 2, keyframeEveryNFrames: 1, bitsPerSecond: 6_000_000),
  ActSettings(number: 3, keyframeEveryNFrames: 1, bitsPerSecond: 6_000_000),
]

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let inputDir = root.appendingPathComponent("animation")
let outputDir = root.appendingPathComponent("public/animation/desktop")

func fail(_ message: String) -> Never {
  FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
  exit(1)
}

func clips(forAct n: Int) -> [URL] {
  let dir = inputDir.appendingPathComponent("act \(n)")
  let files = (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? []
  let videos = files
    .filter { ["mov", "mp4", "m4v"].contains($0.pathExtension.lowercased()) }
    .sorted { $0.lastPathComponent.localizedStandardCompare($1.lastPathComponent) == .orderedAscending }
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

    // Scale so the clip covers the whole 1280×720 frame, centred ("aspect fill").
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

func encode(_ act: ActSettings, to output: URL) {
  let (composition, videoComposition) = buildComposition(clips(forAct: act.number))
  try? FileManager.default.removeItem(at: output)

  guard let reader = try? AVAssetReader(asset: composition) else { fail("Could not read act \(act.number)") }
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
      AVVideoAverageBitRateKey: act.bitsPerSecond,
      AVVideoMaxKeyFrameIntervalKey: act.keyframeEveryNFrames,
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

/// Saves the first and last frames of a finished video as JPEGs.
func savePosters(video: URL, act: Int) {
  let asset = AVURLAsset(url: video)
  let generator = AVAssetImageGenerator(asset: asset)
  generator.requestedTimeToleranceBefore = .zero
  generator.requestedTimeToleranceAfter = .zero
  let last = CMTime(seconds: max(0, asset.duration.seconds - 1.0 / Double(fps)), preferredTimescale: 600)
  for (name, time) in [("first", CMTime.zero), ("last", last)] {
    guard let image = try? generator.copyCGImage(at: time, actualTime: nil) else { fail("No \(name) frame for act \(act)") }
    saveJPEG(image, to: outputDir.appendingPathComponent("act\(act)-\(name).jpg"))
  }
}

/// Copies the reduced-motion still, at most 2048px wide, as a compressed JPEG.
func saveStill() {
  let source = inputDir.appendingPathComponent("stills/reduced-motion-shopfront.jpg")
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

try? FileManager.default.createDirectory(at: outputDir, withIntermediateDirectories: true)
for act in acts {
  print("Act \(act.number):")
  let out = outputDir.appendingPathComponent("act\(act.number).mp4")
  encode(act, to: out)
  savePosters(video: out, act: act.number)
  let seconds = AVURLAsset(url: out).duration.seconds
  print("  → \(out.lastPathComponent): \(String(format: "%.2f", seconds))s, \(sizeText(out))")
}
saveStill()

// Some sandboxed environments leave temporary copies (name.mp4.sb-…) behind; remove them.
for file in (try? FileManager.default.contentsOfDirectory(atPath: outputDir.path)) ?? [] where file.contains(".sb-") {
  try? FileManager.default.removeItem(at: outputDir.appendingPathComponent(file))
}
print("Still → still.jpg: \(sizeText(outputDir.appendingPathComponent("still.jpg")))")
