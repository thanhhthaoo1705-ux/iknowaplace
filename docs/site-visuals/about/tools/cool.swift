import Foundation
import CoreImage
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
let input = URL(fileURLWithPath: a[1]), output = URL(fileURLWithPath: a[2])
let target = Double(a[3])!  // target temperature; lower than 6500 = cooler
let img = CIImage(contentsOf: input)!
let f = CIFilter(name: "CITemperatureAndTint")!
f.setValue(img, forKey: kCIInputImageKey)
f.setValue(CIVector(x: 6500, y: 0), forKey: "inputNeutral")
f.setValue(CIVector(x: target, y: 0), forKey: "inputTargetNeutral")
let ctx = CIContext()
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
let cg = ctx.createCGImage(f.outputImage!, from: img.extent, format: .RGBA8, colorSpace: cs)!
let d = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, cg, nil); CGImageDestinationFinalize(d)
