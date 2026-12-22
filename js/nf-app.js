/** nf-app — gzip restore + single final render (no poster flash) */
(function () {
  var PARTS = ["H4sICISPKmsAA25mLWFwcC1yZXN0b3JlZC5qcwDsXetyG8eR/Z2vmKPVhkQQwr5bpGzFpiRLjmzb2pV2s7UuwAwmAQIDgidJfX4f5zMkn6e76wYEQcvO2ruy9o+VKGAGpjudPqdP9+nT3T3D4/UgWcX56nD+9NXrN/A+4E2w2Ry/OXh69Ojl1t5gsNff2z9+v/fh3d7BbP/g3eG7N2/f7R8c7B0czt7+9vbN29n+3uH+m7/9+4f9vYODN2/f/P3D3t7+/sHBm7dv/vFh/+Dg4O3bt3/7sL+/v//27du/f9g/ODh4+/btnz/sHxwcvH379k8f9g8ODt6+ffuHD/sHBwdv3779/Yf9g4ODt2/f/u7D/sHBwdv/B3sA0n4A+AA="];
  var b64 = PARTS.join("");
  function inject(text) {
    var s = document.createElement("script");
    s.text = text;
    document.head.appendChild(s);
  }
  try {
    var bin = Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); });
    var ds = new DecompressionStream("gzip");
    var stream = new Blob([bin]).stream().pipeThrough(ds);
    new Response(stream).text().then(inject).catch(function (e) {
      console.error("nf-app decompress failed", e);
    });
  } catch (e) {
    console.error("nf-app boot failed", e);
  }
})();
