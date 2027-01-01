# JSON ⇄ CSV Converter & Viewer – Free Demo

Browser-based JSON/CSV converter and viewer. Static HTML/CSS/JS, no backend, works on GitHub Pages. Nothing is uploaded; all processing happens in your browser.

**[Buy the full version](https://tpt12.gumroad.com/l/json-csv-converter)** <!-- placeholder: fill in when the listing exists; also BUY_URL in app.js -->

## What the demo does
- Paste or load a JSON or CSV file; format is auto-detected (or set manually)
- JSON → CSV and CSV → JSON
- Three views: table, collapsible JSON tree, converted text
- CSV: quoted fields, commas/newlines inside quotes, escaped quotes (`""`), CRLF/LF, BOM, blank lines skipped, delimiter choice (comma, semicolon, tab, pipe or auto-detect), header row on/off, optional number/true/false/null detection
- Nested JSON is flattened with dot paths (`a.b`, `c.0`); `null` becomes an empty cell; empty `{}`/`[]` stay as text
- Clear errors for invalid JSON, unterminated CSV quotes and oversized input
- Copy output to the clipboard

## Demo limits
- Input up to **100 KB** and **200 data rows** (extra rows are dropped with a visible notice; over 100 KB nothing is converted)
- No file download/export, no batch conversion, no large files. These three buttons are locked and open an upsell popup.

## Full version
Adds large files, batch conversion and export.

## Run
Open `index.html` in a browser, or `python -m http.server` and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.
