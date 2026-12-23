// mesh-gradient-mu の動作確認: node test-mu.js
"use strict";
const assert = require("assert");
const M = require("./mesh-gradient-mu.js");

// パレットとサイズが揃っている
assert.strictEqual(M.PALETTES.length, 6);
assert.strictEqual(M.SIZES.length, 4);
for (const p of M.PALETTES) {
  assert.ok(M.isHex(p.bg), p.id + " bg");
  assert.strictEqual(p.colors.length, 4);
  p.colors.forEach((c) => assert.ok(M.isHex(c), p.id + " " + c));
}

// 同じ種なら同じ配置、違う種なら違う配置
const colors = M.PALETTES[0].colors;
const a = M.generateBlobs(42, 6, 1200, 630, colors);
const b = M.generateBlobs(42, 6, 1200, 630, colors);
const c = M.generateBlobs(43, 6, 1200, 630, colors);
assert.deepStrictEqual(a, b);
assert.notDeepStrictEqual(a, c);
assert.strictEqual(a.length, 6);
for (const blob of a) {
  assert.ok(blob.cx >= 0 && blob.cx <= 1200);
  assert.ok(blob.cy >= 0 && blob.cy <= 630);
  assert.ok(blob.r > 0);
  assert.ok(colors.includes(blob.color));
}

// SVG: 背景・ぼかし・円・粒が入り、粒オフでは feTurbulence が無い
const opts = { w: 1200, h: 630, bg: "#2b1a3a", blobs: a, blur: 110, grain: true };
const svg = M.buildSvg(opts);
assert.ok(svg.startsWith("<svg"));
assert.ok(svg.includes('width="1200"') && svg.includes('height="630"'));
assert.ok(svg.includes('fill="#2b1a3a"'));
assert.ok(svg.includes("feGaussianBlur") && svg.includes('stdDeviation="110"'));
assert.strictEqual((svg.match(/<circle/g) || []).length, 6);
assert.ok(svg.includes("feTurbulence"));
assert.ok(!M.buildSvg({ ...opts, grain: false }).includes("feTurbulence"));

// CSS: radial-gradient が円の数だけ並び、背景色で締まる
const css = M.buildCss(opts);
assert.strictEqual((css.match(/radial-gradient/g) || []).length, 6);
assert.ok(css.trimEnd().endsWith("#2b1a3a;"));

// 色判定
assert.ok(M.isHex("#ff8c69") && !M.isHex("red") && !M.isHex("#fff"));

console.log("mesh-gradient-mu: all tests passed");
