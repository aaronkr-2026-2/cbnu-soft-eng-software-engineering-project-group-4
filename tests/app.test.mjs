import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

test("package.json has required scripts", () => {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  assert.ok(pkg.scripts.dev, "dev script should exist");
  assert.ok(pkg.scripts.build, "build script should exist");
  assert.ok(pkg.scripts.test, "test script should exist");
  assert.ok(pkg.scripts.lint, "lint script should exist");
});

test("core source files exist", () => {
  const requiredFiles = [
    "src/App.tsx",
    "src/main.tsx",
    "src/pages/LandingPage.tsx",
    "src/data/languages.ts",
    "src/config/site.ts",
  ];
  for (const file of requiredFiles) {
    assert.equal(existsSync(resolve(root, file)), true, `${file} should exist`);
  }
});

test("documentation index links resolve to existing files", () => {
  const docsReadme = readFileSync(resolve(root, "docs/README.md"), "utf8");
  const links = [...docsReadme.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 0, "docs/README.md should contain links");
  for (const link of links) {
    assert.equal(
      existsSync(resolve(root, "docs", link)),
      true,
      `docs/${link} should exist`
    );
  }
});
