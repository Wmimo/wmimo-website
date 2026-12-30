#!/usr/bin/env node
/**
 * Documentation integrity check for wmimo-website:
 * - Verifies docs/content/zh/*.md and docs/content/en/*.md 1:1 parity
 * - Checks unclosed code fences across all markdown files
 * - Reports untagged code fences & remaining CJK chars in en/ (excluding dev-guide.md)
 * - Checks for stale locale counts (9/10 languages)
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const zhDir = path.join(root, 'docs/content/zh');
const enDir = path.join(root, 'docs/content/en');

let errors = 0;
let warnings = 0;

const zhFiles = fs.readdirSync(zhDir).filter(f => f.endsWith('.md')).sort();
const enFiles = fs.readdirSync(enDir).filter(f => f.endsWith('.md')).sort();

if (JSON.stringify(zhFiles) !== JSON.stringify(enFiles)) {
  console.error('ERROR: zh/ and en/ user doc file sets do not match!');
  console.error('  zh only:', zhFiles.filter(f => !enFiles.includes(f)));
  console.error('  en only:', enFiles.filter(f => !zhFiles.includes(f)));
  errors++;
} else {
  console.log(`OK: ${zhFiles.length} bilingual user doc pairs match 1:1.`);
}

const cjkRe = /[\u4e00-\u9fff]/;
const staleLocaleRe = /\b(9|10)\s+(languages|locales)\b|(9|10)\s*(种|个|国)语言/i;

function checkFile(filePath, isEnglish) {
  const rel = path.relative(root, filePath);
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  let inFence = false;
  let untagged = 0;
  let cjkLines = 0;

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      if (!inFence) {
        inFence = true;
        if (trimmed === '```') untagged++;
      } else {
        inFence = false;
      }
      return;
    }
    if (isEnglish && cjkRe.test(line)) {
      cjkLines++;
    }
    if (staleLocaleRe.test(line)) {
      console.error(`ERROR [${rel}:${idx + 1}] stale locale count: ${line.trim()}`);
      errors++;
    }
  });

  if (inFence) {
    console.error(`ERROR [${rel}] unclosed code fence`);
    errors++;
  }
  if (untagged > 0) {
    const sev = rel.endsWith('dev-guide.md') ? 'WARN' : 'ERROR';
    console.log(`${sev} [${rel}] ${untagged} untagged code fence(s)`);
    if (sev === 'ERROR') errors++;
    else warnings++;
  }
  if (isEnglish && cjkLines > 0) {
    const sev = rel.endsWith('dev-guide.md') ? 'WARN' : 'ERROR';
    console.log(`${sev} [${rel}] ${cjkLines} line(s) containing CJK characters`);
    if (sev === 'ERROR') errors++;
    else warnings++;
  }
}

for (const f of zhFiles) checkFile(path.join(zhDir, f), false);
for (const f of enFiles) checkFile(path.join(enDir, f), true);

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.md')) {
      checkFile(full, full.includes(`${path.sep}dev-docs${path.sep}en${path.sep}`));
    }
  }
}

walk(path.join(root, 'docs/dev-docs'));

console.log(`\nSummary: ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors > 0 ? 1 : 0);
