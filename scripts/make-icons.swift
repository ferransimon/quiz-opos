// Ús: swiftc -O scripts/make-icons.swift -o /tmp/makeicons && /tmp/makeicons public/icons
// Genera les icones PWA (192, 512 i 512 "maskable" amb marge de seguretat) amb AppKit.
import AppKit

func render(size: Int, safeScale: CGFloat, rounded: Bool, to path: String) {
    let s = CGFloat(size)
    // Bitmap amb els píxels exactes (NSImage usaria el factor d'escala de la pantalla i doblaria la mida).
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
                               bytesPerRow: 0, bitsPerPixel: 0)!
    rep.size = NSSize(width: s, height: s)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let rect = NSRect(x: 0, y: 0, width: s, height: s)
    let clip = rounded ? NSBezierPath(roundedRect: rect, xRadius: s * 0.22, yRadius: s * 0.22) : NSBezierPath(rect: rect)
    clip.addClip()
    let grad = NSGradient(colors: [
        NSColor(srgbRed: 0.894, green: 0.859, blue: 0.969, alpha: 1), // lavanda
        NSColor(srgbRed: 0.827, green: 0.914, blue: 0.973, alpha: 1), // cel
        NSColor(srgbRed: 0.824, green: 0.933, blue: 0.859, alpha: 1), // menta
    ])!
    grad.draw(in: rect, angle: -45)
    let glyph = "🔥" as NSString
    let font = NSFont.systemFont(ofSize: s * 0.52 * safeScale)
    let attrs: [NSAttributedString.Key: Any] = [.font: font]
    let g = glyph.size(withAttributes: attrs)
    glyph.draw(at: NSPoint(x: (s - g.width) / 2, y: (s - g.height) / 2), withAttributes: attrs)
    NSGraphicsContext.restoreGraphicsState()
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}

let dir = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "public/icons"
try! FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)
render(size: 192, safeScale: 1.0, rounded: true, to: "\(dir)/icon-192.png")
render(size: 512, safeScale: 1.0, rounded: true, to: "\(dir)/icon-512.png")
// Maskable: fons a sang (sense cantonades) i icona dins la zona segura (~60%).
render(size: 512, safeScale: 0.78, rounded: false, to: "\(dir)/icon-maskable-512.png")
