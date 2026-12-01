// Loads a testing sheet (CSV) into results.json for one device:
//   node import.js <sheet.csv> [device name]
// Run "git pull" first so results saved from the web page are not lost.
const fs = require("fs"), path = require("path");
const [src, device = "Demo01"] = process.argv.slice(2);
if (!src) { console.error("Usage: node import.js <sheet.csv> [device name]"); process.exit(1); }

// This site is public: hide the host name and network addresses.
const mask = (s) => s.replace(/ramsrcdemo\d+/gi, "cell Pi").replace(/\b10\.42\.0\.\d+\b/g, "[device-ip]");

function parse(text) {
  const rows = []; let row = [], v = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(v); v = ""; }
    else if (c === "\n") { row.push(v); rows.push(row); row = []; v = ""; }
    else if (c !== "\r") v += c;
  }
  if (v || row.length) { row.push(v); rows.push(row); }
  return rows;
}

const rows = parse(fs.readFileSync(src, "utf8").replace(/\uFEFF/g, ""));
const field = (n) => mask(((rows.find((r) => r[0] === n) || [])[1] || "").trim());
const file = path.join(__dirname, "results.json");
const data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { tests: [], devices: {} };
const tests = [], results = {};
for (const r of rows.filter((r) => /^\d+$/.test(r[0]))) {
  const [no, module, name, how, expected, actual, st, tester, date, remarks] =
    Array.from({ length: 10 }, (_, i) => mask((r[i] || "").trim()));
  tests.push({ no: +no, module, name, how, expected });
  const status = /^not\s*working$/i.test(st) ? "Not Working" : /^working$/i.test(st) ? "Working" : "Not Tested";
  const d = date.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  results[no] = { status, actual, tester, remarks, date: d ? `${d[1].padStart(2, "0")}-${d[2].padStart(2, "0")}-${d[3]}` : date };
}
if (!tests.length) { console.error("No test rows found"); process.exit(1); }
data.tests = tests;
data.devices[device] = { camera1: field("Camera 1 Firmware"), camera2: field("Camera 2 Firmware"),
  result: field("Final Result (OK / Not OK)"), updated: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"), results };
fs.writeFileSync(file, JSON.stringify(data, null, 1) + "\n");
console.log("results.json:", device, tests.length, "tests");
