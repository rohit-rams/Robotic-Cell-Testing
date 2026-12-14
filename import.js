// Loads a testing sheet (CSV) for one device into products.json (Product testing) or units.json (Unit testing):
//   node import.js <sheet.csv> [device name] [product or unit]
// Device name and product/unit are read from the sheet; give them only to override it
// (old Robotic Cell sheets have no Unit row: node import.js sheet.csv Demo01 "Robotic Cell").
// Run "git pull" first so results saved from the web page are not lost.
const fs = require("fs"), path = require("path");
const [src, deviceArg, nameArg] = process.argv.slice(2);
if (!src) { console.error("Usage: node import.js <sheet.csv> [device name] [product or unit]"); process.exit(1); }
const FILES = ["products.json", "units.json"], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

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

const rows = parse(fs.readFileSync(src, "utf8").replace(/﻿/g, ""));
const field = (n) => mask(((rows.find((r) => (r[0] || "").trim().toLowerCase() === n.toLowerCase()) || [])[1] || "").trim());
const product = nameArg || field("Product") || field("Unit"), device = deviceArg || field("Device Name");
const all = FILES.map((f) => ({ file: path.join(__dirname, f), data: JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")) }));
const hit = all.find((x) => own(x.data.items, product));
if (!hit) {
  console.error((product ? `Unknown product or unit "${product}".` : "This sheet has no Product or Unit row: give the device name and the name, for example\n  node import.js sheet.csv Demo01 \"Robotic Cell\"\n") +
    `\nKnown: ${all.flatMap((x) => Object.keys(x.data.items)).join(", ")}`); process.exit(1);
}
// a sheet with no device name only changes the test list (added and deleted test cases)
if (device && !/^[A-Za-z0-9][A-Za-z0-9 _-]{0,39}$/.test(device)) { console.error(`Bad device name "${device}"`); process.exit(1); }
const { file, data } = hit, P = data.items[product];
const results = {};
const same = (a, b) => a.module.toLowerCase() === b.module.toLowerCase() && a.name.toLowerCase() === b.name.toLowerCase();
const elsewhere = (t) => Object.entries(data.items).some(([p, x]) => p !== product && x.tests.some((o) => same(o, t)));
const clean = (s) => mask((s || "").trim().replace(/^'(?=[=+\-@])/, ""));

// deleted test cases: rows "Deleted",no,module,name. They go for every device and stay deleted
// (their numbers are kept in removedTests and never given to a new test case).
P.removedTests = P.removedTests || [];
let deleted = 0;
for (const r of rows.filter((r) => (r[0] || "").trim().toLowerCase() === "deleted")) {
  const t = { module: clean(r[2]), name: clean(r[3]) };
  if (!t.module || !t.name) continue;
  const i = P.tests.findIndex((x) => same(x, t));
  if (i >= 0) {
    const no = P.tests[i].no; P.tests.splice(i, 1); deleted++;
    for (const d of Object.values(P.devices)) if (d.results) delete d.results[no];
    if (!P.removedTests.some((x) => same(x, t))) P.removedTests.push({ no, module: t.module, name: t.name });
  }
}
const isDeleted = (t) => P.removedTests.some((x) => same(x, t));
// rows "New",no,module,name: test cases added on purpose in the page (so a deleted test can be added again)
const isNew = (t) => rows.some((r) => (r[0] || "").trim().toLowerCase() === "new" && same({ module: clean(r[2]), name: clean(r[3]) }, t));
const nextNo = () => Math.max(0, ...P.tests.map((t) => t.no), ...P.removedTests.map((t) => +t.no || 0)) + 1;

let found = 0, added = 0, skipped = 0;
for (const r of rows.filter((r) => /^\d+$/.test(r[0]))) {
  // the page puts an apostrophe before text starting with = + - @ so Excel does not run it
  const [, module, name, how, expected, actual, st, tester, date, remarks] = Array.from({ length: 10 }, (_, i) => clean(r[i]));
  if (!module || !name || (P.removedModules || []).includes(module)) continue; // removed modules stay removed
  let test = P.tests.find((t) => same(t, { module, name }));
  if (!test && isDeleted({ module, name }) && !isNew({ module, name })) continue; // a deleted test from an old sheet stays deleted
  if (!test && elsewhere({ module, name })) { skipped++; continue; } // belongs to another product
  if (!test) {
    test = { no: nextNo(), module, name, how, expected }; P.tests.push(test); added++;
    P.removedTests = P.removedTests.filter((x) => !same(x, test)); // added again on purpose
  }
  const no = test.no; found++;
  const status = /^not\s*working$/i.test(st) ? "Not Working" : /^working$/i.test(st) ? "Working" : "Not Tested";
  const d = date.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  results[no] = { status, actual, tester, remarks, date: d ? `${d[1].padStart(2, "0")}-${d[2].padStart(2, "0")}-${d[3]}` : date };
}
if (!found && !deleted) { console.error("No test rows found for " + product); process.exit(1); }
if (device) {
  const info = {};
  for (const f of P.fields || []) info[f.key] = field(f.label);
  P.devices[device] = { ...info, result: field("Final Result (OK / Not OK)"),
    updated: new Date().toLocaleDateString("en-GB").replace(/\//g, "-"), results };
}
fs.writeFileSync(file, JSON.stringify(data, null, 1) + "\n");
console.log(`${path.basename(file)}: ${product} / ${device || "(test list only)"}: ${found} tests read, ${added} new test case(s) added` +
  (deleted ? `, ${deleted} deleted` : "") + (skipped ? `, ${skipped} skipped (they belong to another product)` : ""));
