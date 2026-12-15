// Ús: swiftc -O scripts/extract-pdf-text.swift -o /tmp/pdftext && /tmp/pdftext in.pdf out.json
// Extreu les línies de text d'un PDF amb PDFKit (macOS) incloent la posició (x, y, pàgina),
// perquè no depenem de poppler i perquè l'ordre de lectura pla del PDF surt barrejat.
// Sortida: JSON [{p, x, y, w, t}], amb y mesurada des de dalt de la pàgina.
import PDFKit
import Foundation

let args = CommandLine.arguments
guard args.count == 3, let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
    FileHandle.standardError.write("Ús: pdftext in.pdf out.json\n".data(using: .utf8)!)
    exit(1)
}
var rows: [[String: Any]] = []
for i in 0..<doc.pageCount {
    guard let page = doc.page(at: i) else { continue }
    let pb = page.bounds(for: .mediaBox)
    guard let sel = page.selection(for: pb) else { continue }
    for line in sel.selectionsByLine() {
        let b = line.bounds(for: page)
        let t = (line.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        if t.isEmpty { continue }
        rows.append([
            "p": i + 1,
            "x": (b.minX * 10).rounded() / 10,
            "y": ((pb.height - b.maxY) * 10).rounded() / 10,
            "w": (b.width * 10).rounded() / 10,
            "t": t,
        ])
    }
}
let data = try JSONSerialization.data(withJSONObject: rows, options: [])
try data.write(to: URL(fileURLWithPath: args[2]))
