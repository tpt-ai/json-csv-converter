(function () {
  var BUY_URL = "https://tpt12.gumroad.com/l/YOURNAME"; // placeholder: fill in once the Gumroad listing exists
  var MAX_BYTES = 100 * 1024; // demo cap: input size
  var MAX_ROWS = 200;         // demo cap: data rows converted/shown

  var $ = function (id) { return document.getElementById(id); };
  ["buyTop", "buyModal"].forEach(function (id) { $(id).href = BUY_URL; });

  // ---------- CSV ----------
  function detectDelimiter(text) {
    var first = text.split(/\r?\n/)[0] || "", best = ",", bestN = 0, inQ = false;
    [",", ";", "\t", "|"].forEach(function (d) {
      var n = 0; inQ = false;
      for (var i = 0; i < first.length; i++) {
        if (first[i] === '"') inQ = !inQ; else if (!inQ && first[i] === d) n++;
      }
      if (n > bestN) { bestN = n; best = d; }
    });
    return best;
  }

  // RFC 4180 style: quotes, delimiters/newlines inside quotes, "" escapes, CRLF/LF/CR, BOM, blank lines skipped
  function parseCsv(text, d) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var rows = [], row = [], field = "", inQ = false, quoted = false, i = 0, n = text.length;
    function endField() { row.push(field); field = ""; quoted = false; }
    function endRow() {
      endField();
      if (!(row.length === 1 && row[0] === "" && !rowQuoted)) rows.push(row);
      row = []; rowQuoted = false;
    }
    var rowQuoted = false;
    while (i < n) {
      var c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
        else field += c;
      } else if (c === '"' && field === "" && !quoted) { inQ = true; quoted = true; rowQuoted = true; }
      else if (c === d) endField();
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; endRow(); }
      else field += c;
      i++;
    }
    if (inQ) throw new Error("Unterminated quoted field: a quote was opened but never closed.");
    if (field !== "" || row.length || quoted) endRow();
    return rows;
  }

  function csvCell(v, d) {
    v = v === null || v === undefined ? "" : String(v);
    if (v === "") return "";
    if (v.indexOf(d) >= 0 || /["\r\n]/.test(v) || /^\s|\s$/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  function toCsv(table, d, header) {
    var lines = [];
    if (header) lines.push(table.cols.map(function (c) { return csvCell(c, d); }).join(d));
    table.rows.forEach(function (r) { lines.push(r.map(function (c) { return csvCell(c, d); }).join(d)); });
    return lines.join("\r\n");
  }

  // ---------- flatten / table ----------
  function isObj(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function leaf(v) {
    if (v === null) return "";
    if (isObj(v)) return "{}";
    if (Array.isArray(v)) return "[]";
    return String(v);
  }
  function flatten(v, prefix, out) {
    if (isObj(v) && Object.keys(v).length) {
      Object.keys(v).forEach(function (k) { flatten(v[k], prefix ? prefix + "." + k : k, out); });
    } else if (Array.isArray(v) && v.length) {
      v.forEach(function (x, i) { flatten(x, prefix ? prefix + "." + i : String(i), out); });
    } else out[prefix || "value"] = leaf(v);
    return out;
  }
  function toTable(data) {
    var items = Array.isArray(data) ? data : [data];
    var allArrays = items.length && items.every(Array.isArray);
    var cols = [], seen = {}, maps = items.map(function (it) {
      var m = {};
      if (allArrays) it.forEach(function (x, i) { m["col" + (i + 1)] = (x !== null && typeof x === "object" && (Array.isArray(x) ? x.length : Object.keys(x).length)) ? JSON.stringify(x) : leaf(x); });
      else m = flatten(it, "", {});
      Object.keys(m).forEach(function (k) { if (!seen[k]) { seen[k] = 1; cols.push(k); } });
      return m;
    });
    var rows = maps.map(function (m) { return cols.map(function (c) { return m[c] === undefined ? "" : m[c]; }); });
    return { cols: cols, rows: rows };
  }

  function infer(v) {
    if (v === "true") return true;
    if (v === "false") return false;
    if (v === "null") return null;
    if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v) && isFinite(Number(v))) return Number(v);
    return v;
  }

  // ---------- convert (pure) ----------
  function convert(text, o) {
    var res = { error: null, notices: [], table: null, data: null, out: "", dir: "" };
    if (!text.trim()) return res;
    var bytes = new Blob([text]).size;
    if (bytes > MAX_BYTES) {
      res.error = "Input is " + Math.round(bytes / 1024) + " KB. The free demo handles up to 100 KB. Large files are in the full version.";
      res.overCap = true;
      return res;
    }
    var fmt = o.fmt;
    if (fmt === "auto") fmt = /^[\s﻿]*[\[{]/.test(text) ? "json" : "csv";
    var d = o.delim === "auto" ? (fmt === "csv" ? detectDelimiter(text) : ",") : o.delim;

    if (fmt === "json") {
      var data;
      try { data = JSON.parse(text); }
      catch (e) { res.error = "Invalid JSON: " + e.message; return res; }
      if (Array.isArray(data) && data.length > MAX_ROWS) {
        res.notices.push("Demo limit: only the first " + MAX_ROWS + " of " + data.length + " rows are converted.");
        data = data.slice(0, MAX_ROWS);
      }
      res.data = data;
      res.table = toTable(data);
      res.out = toCsv(res.table, d, o.header);
      res.dir = "JSON → CSV";
      return res;
    }

    var rows;
    try { rows = parseCsv(text, d); } catch (e) { res.error = "Invalid CSV: " + e.message; return res; }
    if (!rows.length) { res.error = "No rows found."; return res; }
    var cols, body;
    if (o.header) { cols = rows[0].slice(); body = rows.slice(1); }
    else {
      var w = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
      cols = []; for (var i = 0; i < w; i++) cols.push("col" + (i + 1));
      body = rows;
    }
    if (body.length > MAX_ROWS) {
      res.notices.push("Demo limit: only the first " + MAX_ROWS + " of " + body.length + " data rows are converted.");
      body = body.slice(0, MAX_ROWS);
    }
    var width = cols.length, ragged = false;
    body = body.map(function (r) {
      if (r.length !== width) ragged = true;
      if (r.length > width) { for (var c = width; c < r.length; c++) { if (cols.length <= c) cols.push("col" + (c + 1)); } }
      return r;
    });
    width = cols.length;
    body = body.map(function (r) { var x = r.slice(); while (x.length < width) x.push(""); return x; });
    if (ragged) res.notices.push("Some rows had a different number of fields; short rows were padded with empty cells.");
    var seenH = {}, dup = false;
    if (o.header) cols.forEach(function (c) { if (seenH[c]) dup = true; seenH[c] = 1; });
    if (dup) res.notices.push("Duplicate header names: later columns overwrite earlier ones in the JSON.");
    res.table = { cols: cols, rows: body };
    res.data = body.map(function (r) {
      var obj = {};
      cols.forEach(function (c, i) { var v = r[i]; obj[c === "" ? "col" + (i + 1) : c] = o.types ? infer(v) : v; });
      return obj;
    });
    res.out = JSON.stringify(res.data, null, 2);
    res.dir = "CSV → JSON";
    return res;
  }

  // ---------- rendering ----------
  function renderTable(t) {
    var box = $("vTable"); box.textContent = "";
    if (!t || !t.cols.length) { box.innerHTML = '<div class="none">Nothing to show yet.</div>'; return; }
    var tbl = document.createElement("table"), thead = document.createElement("thead"), tr = document.createElement("tr");
    var th0 = document.createElement("th"); th0.className = "rn"; th0.textContent = "#"; tr.appendChild(th0);
    t.cols.forEach(function (c) { var th = document.createElement("th"); th.textContent = c; tr.appendChild(th); });
    thead.appendChild(tr); tbl.appendChild(thead);
    var tb = document.createElement("tbody");
    t.rows.forEach(function (r, i) {
      var row = document.createElement("tr"), td0 = document.createElement("td"); td0.className = "rn"; td0.textContent = i + 1; row.appendChild(td0);
      r.forEach(function (v) { var td = document.createElement("td"); td.textContent = v; row.appendChild(td); });
      tb.appendChild(row);
    });
    tbl.appendChild(tb); box.appendChild(tbl);
  }

  function span(cls, txt) { var s = document.createElement("span"); s.className = cls; s.textContent = txt; return s; }
  function node(v, key, depth) {
    var label = key === null ? null : key;
    if (v !== null && typeof v === "object") {
      var arr = Array.isArray(v), keys = Object.keys(v);
      var det = document.createElement("details"); if (depth < 2) det.open = true;
      var sum = document.createElement("summary");
      if (label !== null) { sum.appendChild(span("k", label)); sum.appendChild(document.createTextNode(": ")); }
      sum.appendChild(document.createTextNode(arr ? "[" + keys.length + "]" : "{" + keys.length + "}"));
      det.appendChild(sum);
      keys.forEach(function (k) { det.appendChild(node(v[k], k, depth + 1)); });
      return det;
    }
    var d = document.createElement("div"); d.className = "leaf";
    if (label !== null) { d.appendChild(span("k", label)); d.appendChild(document.createTextNode(": ")); }
    var cls = v === null ? "z" : typeof v === "string" ? "s" : typeof v === "number" ? "n" : "b";
    d.appendChild(span(cls, typeof v === "string" ? JSON.stringify(v) : String(v)));
    return d;
  }
  function renderTree(data) {
    var box = $("vTree"); box.textContent = "";
    if (data === null || data === undefined) { if (data === null) { box.appendChild(node(null, null, 0)); return; } box.innerHTML = '<div class="none">Nothing to show yet.</div>'; return; }
    var root = node(data, null, 0);
    if (root.tagName === "DETAILS") { root.style.marginLeft = "0"; root.open = true; }
    box.appendChild(root);
  }

  var last = null;
  function update() {
    var text = $("input").value;
    var res = convert(text, { fmt: $("fmt").value, delim: $("delim").value, header: $("header").checked, types: $("types").checked });
    last = res;
    var bytes = new Blob([text]).size;
    $("inInfo").textContent = text ? "(" + (bytes / 1024).toFixed(1) + " KB / 100 KB)" : "";
    $("error").hidden = !res.error; $("error").textContent = res.error || "";
    $("notice").hidden = !res.notices.length; $("notice").textContent = res.notices.join(" ");
    $("dir").textContent = res.dir ? "(" + res.dir + ")" : "";
    renderTable(res.table); renderTree(res.data);
    $("vOut").textContent = res.out;
  }

  // views
  document.querySelectorAll(".tab").forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("active", x === b); });
      $("vTable").hidden = b.dataset.view !== "table";
      $("vTree").hidden = b.dataset.view !== "tree";
      $("vOut").hidden = b.dataset.view !== "out";
    };
  });

  var deb;
  $("input").oninput = function () { clearTimeout(deb); deb = setTimeout(update, 150); };
  ["fmt", "delim", "header", "types"].forEach(function (id) { $(id).onchange = update; });
  $("clear").onclick = function () { $("input").value = ""; update(); };
  $("sample").onclick = function () {
    $("input").value = '[\n  {"id": 1, "name": "Ada Lovelace", "tags": ["math", "poetry"], "address": {"city": "London", "zip": "N1"}},\n  {"id": 2, "name": "Grace \\"Amazing\\" Hopper", "tags": [], "address": {"city": "New York"}, "active": true}\n]';
    $("fmt").value = "auto"; update();
  };
  $("file").onchange = function (e) {
    var f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    if (f.size > MAX_BYTES) {
      $("error").hidden = false; $("error").textContent = f.name + " is " + Math.round(f.size / 1024) + " KB. The free demo handles up to 100 KB. Large files are in the full version.";
      return;
    }
    var r = new FileReader();
    r.onload = function () {
      $("input").value = r.result;
      if (/\.json$/i.test(f.name)) $("fmt").value = "json"; else if (/\.(csv|tsv)$/i.test(f.name)) { $("fmt").value = "csv"; if (/\.tsv$/i.test(f.name)) $("delim").value = "\t"; } else $("fmt").value = "auto";
      update();
    };
    r.readAsText(f);
  };

  $("copy").onclick = function () {
    var t = last && last.out;
    if (!t) return;
    var done = function () { $("copy").textContent = "Copied ✓"; setTimeout(function () { $("copy").textContent = "Copy output"; }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {} ta.remove();
    }
  };

  var TEXTS = {
    "Export": "Download your converted data as .csv or .json files. Included in the full version.",
    "Batch convert": "Convert many files in one go. Included in the full version.",
    "Large files": "Convert and browse files far beyond 100 KB / 200 rows. Included in the full version."
  };
  document.querySelectorAll("button.locked").forEach(function (b) {
    b.onclick = function () {
      $("mTitle").textContent = b.dataset.feature + " – full version";
      $("mText").textContent = TEXTS[b.dataset.feature];
      $("modal").hidden = false;
    };
  });
  $("mClose").onclick = function () { $("modal").hidden = true; };

  window.Conv = { parseCsv: parseCsv, toCsv: toCsv, flatten: flatten, toTable: toTable, convert: convert };
  $("sample").click();
})();
