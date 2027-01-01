# JSON and CSV Converter and Viewer - Free Demo

A free browser demo for converting JSON to CSV and CSV to JSON. Paste or load a file, view it as a table, a collapsible JSON tree or converted text, and copy the output. All processing happens in your browser.

**[Buy the full version](https://tpt12.gumroad.com/l/json-csv-converter)** | **[Try the free demo](https://tpt-ai.github.io/json-csv-converter/)**

## Screenshots

![Demo, desktop view](01-demo.png)
![Demo, phone-width view](02-phone.png)

## What it does

- JSON to CSV and CSV to JSON, format auto-detected or set by hand
- Table, collapsible JSON tree and converted-text views
- CSV: quoted fields, escaped quotes, CRLF/LF, BOM, blank lines, delimiter choice, header row on/off
- Nested JSON flattened with dot paths (a.b, c.0); null becomes an empty cell
- Clear errors for invalid JSON, unclosed CSV quotes and oversized input
- Copy output to the clipboard

## How to use

1. Paste or load a JSON or CSV file. Leave format on auto-detect or set it.
2. Pick the conversion direction and check the table or JSON tree.
3. Adjust the CSV options (delimiter, header row, number detection) if needed.
4. Copy the output.

## Free demo and full version

**Free demo includes:**

- Input up to 100 KB and 200 data rows (extra rows are dropped with a notice)
- No file download, batch conversion or large files

**Full version adds:**

- Large files
- Batch conversion
- Export

## Get the full version

**[Buy the full version on Gumroad](https://tpt12.gumroad.com/l/json-csv-converter)**

What you get:

- The pre-built version, ready to open (no build step)
- Runs from one folder, no install
- Updates as stated on the Gumroad listing

## Privacy

Nothing is uploaded. All processing happens in your browser.

## Run locally

Open `index.html` in a browser (no build step), or run `python -m http.server` in this folder and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.

## Disclaimer

Check converted data against the source before you rely on it, especially nested or unusual JSON.
