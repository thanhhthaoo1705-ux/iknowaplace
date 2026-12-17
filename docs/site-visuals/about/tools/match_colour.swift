// Give one picture the colour grading of another (Reinhard colour transfer in Lab-like space).
// Run: swift tools/match_colour.swift <picture> <colour reference> <output.png> [strength 0-1]
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

func load(_ p: String) -> (w: Int, h: Int, px: [UInt8]) {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  let w = img.width, h = img.height
  var px = [UInt8](repeating: 0, count: w * h * 4)
  let ctx = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: w, height: h))
  return (w, h, px)
}
// sRGB <-> l-alpha-beta (Reinhard et al. 2001)
func toLab(_ r: Double, _ g: Double, _ b: Double) -> (Double, Double, Double) {
  let L = log10(max(0.3811*r + 0.5783*g + 0.0402*b, 1e-4))
  let M = log10(max(0.1967*r + 0.7244*g + 0.0782*b, 1e-4))
  let S = log10(max(0.0241*r + 0.1288*g + 0.8444*b, 1e-4))
  return ((L+M+S)/sqrt(3), (L+M-2*S)/sqrt(6), (L-M)/sqrt(2))
}
func fromLab(_ l: Double, _ a: Double, _ b: Double) -> (Double, Double, Double) {
  let L = pow(10, l/sqrt(3) + a/sqrt(6) + b/sqrt(2))
  let M = pow(10, l/sqrt(3) + a/sqrt(6) - b/sqrt(2))
  let S = pow(10, l/sqrt(3) - 2*a/sqrt(6))
  return (4.4679*L - 3.5873*M + 0.1193*S, -1.2186*L + 2.3809*M - 0.1624*S, 0.0497*L - 0.2439*M + 1.2045*S)
}
func stats(_ px: [UInt8]) -> [(Double, Double)] {
  var s = [0.0, 0.0, 0.0], q = [0.0, 0.0, 0.0]; var n = 0.0
  var i = 0
  while i < px.count {
    let v = toLab(Double(px[i])/255, Double(px[i+1])/255, Double(px[i+2])/255)
    s[0] += v.0; s[1] += v.1; s[2] += v.2; q[0] += v.0*v.0; q[1] += v.1*v.1; q[2] += v.2*v.2; n += 1
    i += 4 * 3  // sample every third pixel for speed
  }
  return (0..<3).map { (s[$0]/n, sqrt(max(q[$0]/n - pow(s[$0]/n, 2), 1e-9))) }
}
let a = CommandLine.arguments
let k = a.count > 4 ? Double(a[4])! : 1.0
var pic = load(a[1]); let ref = load(a[2])
let sp = stats(pic.px), sr = stats(ref.px)
var i = 0
while i < pic.px.count {
  let v = toLab(Double(pic.px[i])/255, Double(pic.px[i+1])/255, Double(pic.px[i+2])/255)
  let c = [v.0, v.1, v.2]
  let t = (0..<3).map { j -> Double in
    let m = (c[j] - sp[j].0) * sr[j].1 / sp[j].1 + sr[j].0
    return c[j] + k * (m - c[j]) }
  let o = fromLab(t[0], t[1], t[2])
  pic.px[i] = UInt8(max(0, min(255, o.0*255))); pic.px[i+1] = UInt8(max(0, min(255, o.1*255))); pic.px[i+2] = UInt8(max(0, min(255, o.2*255)))
  i += 4
}
let ctx = CGContext(data: &pic.px, width: pic.w, height: pic.h, bitsPerComponent: 8, bytesPerRow: pic.w*4,
  space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[3]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(d, ctx.makeImage()!, nil); CGImageDestinationFinalize(d)
