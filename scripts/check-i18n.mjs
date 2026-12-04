#!/usr/bin/env node
/**
 * check-i18n.mjs
 *
 * Scans src/**\/*.tsx and src/**\/*.ts for all usages of i18n keys via:
 *   t.keyName
 *   t['keyName']
 *   t["keyName"]
 *   t(`keyName`)
 *
 * Then verifies every key found is present in both bn.json and en.json.
 * Exits 1 when any key is missing; exits 0 on success.
 */

import { readFileSync, readdirSync, statSync } from "fs";
import { join, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const root = resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// 1. Load both locale files
// ---------------------------------------------------------------------------

const bn = JSON.parse(readFileSync(join(root, "src/i18n/bn.json"), "utf8"));
const en = JSON.parse(readFileSync(join(root, "src/i18n/en.json"), "utf8"));

// ---------------------------------------------------------------------------
// 2. Collect all .tsx / .ts files under src/
// ---------------------------------------------------------------------------

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else if (full.endsWith(".tsx") || full.endsWith(".ts")) {
      files.push(full);
    }
  }
  return files;
}

const srcDir = join(root, "src");
const tsxFiles = walk(srcDir);

// ---------------------------------------------------------------------------
// 3. Extract key names from t.key and t['key'] / t["key"] / t(`key`)
// ---------------------------------------------------------------------------

// t.identifier
const DOT_RE = /\bt\.([A-Za-z_][A-Za-z0-9_]*)/g;
// t['key'], t["key"], t[`key`]
const BRACKET_RE = /\bt\[['"`]([^'"`\]]+)['"`]\]/g;
// t('key'), t("key"), t(`key`) — function-style
const CALL_RE = /\bt\(['"`]([^'"`]+)['"`]\)/g;

const usedKeys = new Set();

for (const file of tsxFiles) {
  const src = readFileSync(file, "utf8");

  for (const re of [DOT_RE, BRACKET_RE, CALL_RE]) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(src)) !== null) {
      const key = match[1];
      if (key) usedKeys.add(key);
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Find missing keys (ignore non-string keys like 'lang')
// ---------------------------------------------------------------------------

let missing = 0;

for (const key of [...usedKeys].sort()) {
  // Skip keys that are meta / structural fields, not UI string keys
  if (key === "lang") continue;

  const inBn = key in bn;
  const inEn = key in en;

  if (!inBn || !inEn) {
    missing++;
    const where = !inBn && !inEn ? "bn + en" : !inBn ? "bn" : "en";
    console.error(`  MISSING  ${key}  (${where})`);
  }
}

// ---------------------------------------------------------------------------
// 5. Report
// ---------------------------------------------------------------------------

if (missing === 0) {
  console.log(`✓ All ${usedKeys.size} i18n keys found in both bn.json and en.json.`);
  process.exit(0);
} else {
  console.error(
    `\n✗ ${missing} key(s) missing. Add them to src/i18n/bn.json and/or src/i18n/en.json.\n`
  );
  process.exit(1);
}
