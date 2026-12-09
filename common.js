// Shared helpers for the console pages.
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtCell = (v) => (v === null || v === undefined ? "(blank)" : typeof v === "number" && !Number.isInteger(v) ? v.toFixed(2) : v);
const num = (n) => Number(n).toLocaleString("en-US");

// Some data files are base64-encoded so a coding agent working in the folder doesn't read answers by accident.
function unpack(v) {
  if (typeof v !== "string") return v;
  if (!v) return null;
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(v), (c) => c.charCodeAt(0)))); } catch { return null; }
}

// Loads a data file (window.KEY = ...) and calls fn when it changed since the last load.
const seen = {};
function load(file, key, fn) {
  const s = document.createElement("script");
  s.src = `${file}?t=${Date.now()}`;
  s.onload = () => {
    s.remove();
    const v = window[key];
    const sig = typeof v === "string" ? v.length + ":" + v.slice(-40) : JSON.stringify(v ?? null).length + ":" + (v ? v.length : 0);
    if (seen[key] !== sig) { seen[key] = sig; fn(v); }
  };
  s.onerror = () => s.remove();
  document.body.appendChild(s);
}

const inline = (s) => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`(.+?)`/g, "<code>$1</code>");
function md(text) {
  const lines = esc(text).split("\n");
  let html = "", list = false, table = false, code = false;
  const close = () => { if (list) { html += "</ul>"; list = false; } if (table) { html += "</table>"; table = false; } };
  for (const line of lines) {
    if (/^\s*```/.test(line)) { close(); html += code ? "</pre>" : "<pre>"; code = !code; continue; }
    if (code) { html += line + "\n"; continue; }
    if (/^\s*\|/.test(line)) {
      if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) continue;
      if (!table) { close(); html += "<table>"; table = true; }
      html += "<tr>" + line.trim().replace(/^\||\|$/g, "").split("|").map((c) => `<td>${inline(c.trim())}</td>`).join("") + "</tr>";
      continue;
    }
    const li = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)/);
    if (li) { if (table) close(); if (!list) { html += "<ul>"; list = true; } html += `<li>${inline(li[1])}</li>`; continue; }
    close();
    const h = line.match(/^#{1,3}\s+(.*)/);
    if (h) html += `<p><strong>${inline(h[1])}</strong></p>`;
    else if (line.trim()) html += `<p>${inline(line)}</p>`;
  }
  close();
  if (code) html += "</pre>";
  return html;
}

function chartSvg(c) {
  const vals = c.values.map(Number);
  const max = Math.max(...vals.map(Math.abs), 1);
  const rowH = 28, labelW = 170, w = 600, barW = w - labelW - 90;
  const rows = c.labels.map((l, i) => {
    const len = Math.max(2, (Math.abs(vals[i]) / max) * barW);
    const y = i * rowH + 26;
    const pre = ["£", "$", "€"].includes(c.unit);
    const v = (pre ? c.unit : "") + vals[i].toLocaleString(undefined, { maximumFractionDigits: 2 }) + (c.unit && !pre ? c.unit : "");
    return `<text class="lbl" x="${labelW - 8}" y="${y + 13}" text-anchor="end">${esc(String(l).slice(0, 24))}</text>
      <rect x="${labelW}" y="${y}" width="${len}" height="18" rx="3" fill="var(--accent)"></rect>
      <text x="${labelW + len + 6}" y="${y + 13}">${esc(v)}</text>`;
  }).join("");
  return `<div class="chart"><svg viewBox="0 0 ${w} ${c.labels.length * rowH + 34}" role="img" aria-label="${esc(c.title || "Chart")}">
    <text x="0" y="14" font-weight="600">${esc(c.title || "")}</text>${rows}</svg></div>`;
}
