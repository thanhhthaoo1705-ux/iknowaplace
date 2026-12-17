// Soften a picture with a light Gaussian blur (edges kept sharp-free, no dark border).
// Run: swift tools/blur.swift <in> <out.jpg> <radius in pixels>
import Foundation
import CoreImage
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
let img = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let out = img.clampedToExtent().applyingGaussianBlur(sigma: Double(a[3])!).cropped(to: img.extent)
let cg = CIContext().createCGImage(out, from: img.extent, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)!
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, cg, [kCGImageDestinationLossyCompressionQuality: 0.82] as CFDictionary); CGImageDestinationFinalize(d)
