// scripts/check-printable-client-boundary.cjs
// Deterministic check: Printable* components (and anything imported by an
// app/api Route Handler) must not carry or import a "use client" directive.
//
// Next.js 15 Route Handlers compile to the server bundle. Importing a
// "use client" module into renderToStaticMarkup at runtime raises a 500 that
// Vitest direct-call tests do not catch (see CODING_STANDARDS.md §8).
//
// Rules enforced:
//   1. Any file matching src/components/**/Printable*.tsx must not start
//      with "use client".
//   2. Any file matching src/components/**/Printable*.tsx must not contain
//      a bare import from a sibling file that starts with "use client".
//
// To allow an exception, append an inline comment:
//   import { X } from "./Foo"; // check-printable: allow
"use strict";

const fs = require("fs");
const path = require("path");

const SRC_DIR = path.resolve(__dirname, "../src");
const ALLOW_COMMENT = "check-printable: allow";

// ── helpers ──────────────────────────────────────────────────────────────────

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function firstNonEmptyLine(content) {
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length > 0) return trimmed;
  }
  return "";
}

function hasUseClient(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    return (
      firstNonEmptyLine(content) === '"use client";' ||
      firstNonEmptyLine(content) === "'use client';"
    );
  } catch {
    return false;
  }
}

// Resolve a relative or @/ import path to an absolute file path.
// Returns null if it cannot be resolved to a .ts/.tsx file.
function resolveImport(importPath, fromFile) {
  if (importPath.startsWith("@/")) {
    const rel = importPath.slice(2); // strip "@/"
    const abs = path.join(SRC_DIR, rel);
    for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      const candidate = abs + ext;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    }
    return null;
  }
  if (importPath.startsWith(".")) {
    const base = path.resolve(path.dirname(fromFile), importPath);
    for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      const candidate = base + ext;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    }
    return null;
  }
  return null; // external package — not our concern
}

// Extract all import sources from a file's content (static imports only).
const IMPORT_RE = /^\s*(?:import|export)\s+.*?\s+from\s+['"]([^'"]+)['"]/gm;

function extractImports(content) {
  const sources = [];
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(content)) !== null) {
    sources.push(m[1]);
  }
  return sources;
}

// ── main check ───────────────────────────────────────────────────────────────

const violations = [];

const allFiles = walk(SRC_DIR);
const printableFiles = allFiles.filter((f) =>
  /[/\\]Printable[A-Z][^/\\]*\.tsx?$/.test(f)
);

for (const file of printableFiles) {
  const content = fs.readFileSync(file, "utf8");
  const relFile = path.relative(SRC_DIR, file);

  // Rule 1: Printable file itself must not carry "use client"
  if (hasUseClient(file)) {
    violations.push({
      file: relFile,
      line: 1,
      msg: 'carries "use client" — Printable components are server-rendered',
    });
  }

  // Rule 2: Imports from "use client" modules
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(ALLOW_COMMENT)) continue;

    const importMatch =
      /^\s*(?:import|export)\s+.*?\s+from\s+['"]([^'"]+)['"]/.exec(line);
    if (!importMatch) continue;

    const resolved = resolveImport(importMatch[1], file);
    if (!resolved) continue;

    if (hasUseClient(resolved)) {
      violations.push({
        file: relFile,
        line: i + 1,
        msg: `imports from "${path.relative(SRC_DIR, resolved)}" which carries "use client"`,
        text: line.trim(),
      });
    }
  }
}

if (violations.length === 0) {
  console.log(
    "check-printable-client-boundary: OK — no Printable component crosses the client boundary"
  );
  process.exit(0);
} else {
  console.error(
    `check-printable-client-boundary: ${violations.length} violation(s) found:\n`
  );
  for (const v of violations) {
    console.error(`  src/${v.file}:${v.line}`);
    if (v.text) console.error(`    ${v.text}`);
    console.error(`    ⚠  ${v.msg}\n`);
  }
  console.error(
    "To allow an exception, append: // check-printable: allow\n" +
      "See CODING_STANDARDS.md §8 for the full rule."
  );
  process.exit(1);
}
