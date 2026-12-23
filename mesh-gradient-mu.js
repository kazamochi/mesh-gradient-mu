// mesh-gradient-mu: ぼかしグラデーション背景素材の生成ロジック
// ブラウザとNodeの両方で使えるよう、DOMに触らない純粋関数だけを置く。
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MeshGradientMu = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PALETTES = [
    { id: "yuuyake", name: "ゆうやけ", bg: "#2b1a3a", colors: ["#ff8c69", "#ff5e8a", "#ffb86b", "#7b4b94"] },
    { id: "umi", name: "うみ", bg: "#062a3a", colors: ["#19b5c9", "#2e7fd9", "#7fe7dc", "#0b4f6c"] },
    { id: "mori", name: "もり", bg: "#10241a", colors: ["#4caf7d", "#a8d86e", "#2e7d5b", "#f2e394"] },
    { id: "sakura", name: "さくら", bg: "#fff0f3", colors: ["#ffb7c5", "#ff8fab", "#ffd6a5", "#cdb4db"] },
    { id: "yoru", name: "よる", bg: "#0b1026", colors: ["#3a4cc0", "#7b5ea7", "#1f7a8c", "#e0e6ff"] },
    { id: "sora", name: "そら", bg: "#eaf6ff", colors: ["#7fd1f0", "#a8c8ff", "#ffe29a", "#ffb3d9"] }
  ];

  var SIZES = [
    { id: "ogp", name: "OGP・ブログ見出し 1200×630", w: 1200, h: 630 },
    { id: "header", name: "SNSヘッダー 1500×500", w: 1500, h: 500 },
    { id: "wall", name: "壁紙・スライド 1920×1080", w: 1920, h: 1080 },
    { id: "square", name: "正方形 1080×1080", w: 1080, h: 1080 }
  ];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isHex(c) { return /^#[0-9a-fA-F]{6}$/.test(c); }

  // 色の円（ブロブ）を種から決定的に配置する。同じ種なら同じ絵になる。
  function generateBlobs(seed, count, w, h, colors) {
    var rand = mulberry32(seed);
    var blobs = [];
    var base = Math.max(w, h);
    for (var i = 0; i < count; i++) {
      blobs.push({
        cx: Math.round(rand() * w),
        cy: Math.round(rand() * h),
        r: Math.round(base * (0.28 + rand() * 0.34)),
        color: colors[i % colors.length]
      });
    }
    return blobs;
  }

  function buildSvg(opts) {
    var w = opts.w, h = opts.h, blur = opts.blur;
    var circles = opts.blobs.map(function (b) {
      return '<circle cx="' + b.cx + '" cy="' + b.cy + '" r="' + b.r +
        '" fill="' + b.color + '" opacity="0.85"/>';
    }).join("");
    var grain = opts.grain
      ? '<filter id="grain-mu"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>' +
        '<feColorMatrix type="saturate" values="0"/></filter>' +
        '<rect width="' + w + '" height="' + h + '" filter="url(#grain-mu)" opacity="0.07"/>'
      : "";
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
      '" viewBox="0 0 ' + w + " " + h + '">' +
      '<defs><filter id="blur-mu" x="-40%" y="-40%" width="180%" height="180%">' +
      '<feGaussianBlur stdDeviation="' + blur + '"/></filter></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="' + opts.bg + '"/>' +
      '<g filter="url(#blur-mu)">' + circles + "</g>" + grain + "</svg>";
  }

  // CSS版は radial-gradient の重ねで近似する（SVGと完全一致はしない）。
  function buildCss(opts) {
    var layers = opts.blobs.map(function (b) {
      var x = Math.round((b.cx / opts.w) * 100);
      var y = Math.round((b.cy / opts.h) * 100);
      var size = Math.round((b.r / Math.max(opts.w, opts.h)) * 100);
      return "radial-gradient(circle at " + x + "% " + y + "%, " + b.color +
        " 0%, transparent " + size + "%)";
    });
    return "background:\n  " + layers.join(",\n  ") + ",\n  " + opts.bg + ";";
  }

  return {
    PALETTES: PALETTES, SIZES: SIZES, mulberry32: mulberry32,
    isHex: isHex, generateBlobs: generateBlobs, buildSvg: buildSvg, buildCss: buildCss
  };
});
