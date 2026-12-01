// Builds the dashboard from the testing sheet:  node build.js <path to RoboticCellTesting.csv>
const fs = require("fs"), path = require("path");
const src = process.argv[2];
if (!src) { console.error("Usage: node build.js <RoboticCellTesting.csv>"); process.exit(1); }

// This site is public: hide the device name and network addresses.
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

const rows = parse(fs.readFileSync(src, "utf8").replace(/﻿/g, ""));
const field = (n) => mask(((rows.find((r) => r[0] === n) || [])[1] || "").trim());
const tests = rows.filter((r) => /^\d+$/.test(r[0])).map((r) => {
  const [no, module, name, how, expected, actual, status, tester, date, remarks] =
    Array.from({ length: 10 }, (_, i) => mask((r[i] || "").trim()));
  const s = /^not\s*working$/i.test(status) ? "Not Working" : /^working$/i.test(status) ? "Working" : "Not Tested";
  return { no: +no, module, name, how, expected, actual, status: s, tester, date, remarks };
});
if (!tests.length) { console.error("No test rows found"); process.exit(1); }
const data = { camera1: field("Camera 1 Firmware"), camera2: field("Camera 2 Firmware"),
  result: field("Final Result (OK / Not OK)"), built: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"), tests };

const json = JSON.stringify(data).replace(/</g, "\\u003c");
const tpl = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
fs.writeFileSync(path.join(__dirname, "index.html"), tpl.replace("__LOGO__", () => fs.readFileSync(path.join(__dirname, "logo.svg"), "utf8")).replace("__DATA__", () => json));
const count = {}; for (const t of tests) count[t.status] = (count[t.status] || 0) + 1;
console.log("index.html built:", tests.length, "tests", count);
