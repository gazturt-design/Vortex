/** Netflix-style floating hero — softer blob, better layering */
(function () {
  function css() {
    if (document.getElementById("vxHeroNetflix")) return;
    var s = document.createElement("style");
    s.id = "vxHeroNetflix";
    s.textContent = `
      .nf-hero{
        position:relative;
        isolation:isolate;
        min-height:58vh;
        max-height:78vh;
        border-radius:0 0 18px 18px;
        overflow:hidden;
        margin:0 0 8px;
        box-shadow:0 18px 40px rgba(0,0,0,.45);
      }
      .nf-hero-layer{
        border-radius:0 0 18px 18px;
        filter:saturate(1.05);
      }
      .nf-hero-veil{
        background:
          radial-gradient(ellipse at 20% 80%,rgba(0,0,0,.7) 0%,transparent 55%),
          linear-gradient(180deg,transparent 40%,#0a0a0a 100%) !important;
      }
      .nf-hero-content{
        padding:0 6% 14% !important;
      }
      .nf-hero-content h1{
        font-weight:800 !important;
        letter-spacing:-.02em !important;
        text-shadow:0 6px 28px rgba(0,0,0,.75) !important;
      }
      .nf-hero-content p{
        color:#e8e8e8 !important;
        text-shadow:0 2px 12px rgba(0,0,0,.6);
      }
      .nf-hero-dots{
        bottom:18px !important;
        right:18px !important;
      }
      .nf-hero-dots b{
        width:7px !important;
        height:7px !important;
        background:rgba(255,255,255,.4) !important;
      }
      .nf-hero-dots b.on{
        width:18px !important;
        border-radius:4px !important;
        background:#e50914 !important;
      }
      @media (max-width:820px){
        .nf-hero{
          min-height:46vh;
          max-height:60vh;
          border-radius:0 0 14px 14px;
        }
        .nf-hero-content{
          padding:0 16px 18% !important;
        }
        .nf-hero-content h1{
          font-size:1.35rem !important;
        }
      }
    `;
    document.head.appendChild(s);
  }

  function boot() {
    css();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 400);
})();