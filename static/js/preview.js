(function () {
  "use strict";

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function easeCubic(t, x1, y1, x2, y2) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    const sampleCurveX = (p) => ((ax * p + bx) * p + cx) * p;
    const sampleCurveY = (p) => ((ay * p + by) * p + cy) * p;
    const sampleDerivativeX = (p) => (3 * ax * p + 2 * bx) * p + cx;
    const solve = (x) => {
      let t2 = x;
      for (let i = 0; i < 8; i++) {
        const x2 = sampleCurveX(t2) - x;
        if (Math.abs(x2) < 1e-6) return t2;
        const d2 = sampleDerivativeX(t2);
        if (Math.abs(d2) < 1e-6) break;
        t2 -= x2 / d2;
      }
      let t0 = 0;
      let t1 = 1;
      t2 = x;
      while (t0 < t1) {
        const x2 = sampleCurveX(t2);
        if (Math.abs(x2 - x) < 1e-6) return t2;
        if (x > x2) t0 = t2;
        else t1 = t2;
        t2 = (t1 - t0) * 0.5 + t0;
      }
      return t2;
    };
    return sampleCurveY(solve(t));
  }
  function e016(t) {
    return easeCubic(t, 0.16, 1, 0.3, 1);
  }
  function throughEase(t, easing) {
    if (easing === "ease" || easing === "easeInOut")
      return easeCubic(t, 0.42, 0, 0.58, 1);
    return t;
  }

  var SCRUBS = {
    "slide-up": function (p, r) {
      for (var i = 0; i < 3; i++) {
        var el = r["card" + i];
        if (!el) continue;
        var t0 = clamp(p * 1.28 - i * 0.22, 0, 1);
        var te = e016(t0);
        el.style.transition = "none";
        el.style.transform = "translateY(" + (1 - te) * 48 + "px)";
        el.style.opacity = String(te);
      }
    },
    "scale-pop": function (p, r) {
      for (var i = 0; i < 3; i++) {
        var el = r["pop" + i];
        if (!el) continue;
        var local = clamp(p * 3.2 - i, 0, 1);
        var s = 1;
        if (local <= 0) s = 1;
        else if (local < 0.2) s = lerp(1, 0.8, local / 0.2);
        else {
          var w = (local - 0.2) / 0.8;
          s = 0.8 + 0.2 * w + 0.08 * Math.sin(w * Math.PI);
        }
        el.style.transform = "scale(" + s + ")";
      }
    },
    "fade-blur": function (p, r) {
      var el = r.card;
      if (!el) return;
      var te = throughEase(p, "ease");
      el.style.opacity = String(te);
      el.style.filter = "blur(" + (1 - te) * 10 + "px)";
      el.style.transform = "scale(" + (0.96 + 0.04 * te) + ")";
    },
    skeleton: function (p, r) {
      var el = r.sk;
      if (!el) return;
      var u = p % 1;
      el.style.backgroundPosition = lerp(0, 200, u) + "% 0";
      el.style.transition = "none";
    },
    "bottom-sheet": function (p, r) {
      var sheet = r.sheet;
      var over = r.overlay;
      if (sheet) {
        var t = e016(p);
        sheet.style.transform = "translateY(" + (1 - t) * 100 + "%)";
      }
      if (over) {
        var t2 = e016(p);
        over.style.background = "rgba(0,0,0," + 0.5 * t2 + ")";
      }
    },
    "stagger-list": function (p, r) {
      for (var i = 0; i < 4; i++) {
        var el = r["item" + i];
        if (!el) continue;
        var t0 = clamp(p * 1.35 - i * 0.12, 0, 1);
        var te = e016(t0);
        el.style.transform = "translateX(" + (1 - te) * -18 + "px)";
        el.style.opacity = String(te);
      }
    },
    "flip-card": function (p, r) {
      var root = r.flipRoot;
      if (!root) return;
      root.style.transform = "translateZ(-1px) rotateY(" + p * 180 + "deg)";
      root.style.transformStyle = "preserve-3d";
    },
    "zoom-center": function (p, r) {
      var el = r.zoom;
      if (!el) return;
      var t = e016(p);
      el.style.opacity = String(t);
      el.style.transform = "scale(" + (0.4 + 0.6 * t) + ")";
    },
    crossfade: function (p, r) {
      if (r.cfa) r.cfa.style.opacity = String(1 - p);
      if (r.cfb) r.cfb.style.opacity = String(p);
    },
    "ripple-tap": function (p, r) {
      var ri = r.rip;
      if (!ri) return;
      ri.style.transform = "scale(" + (0.2 + p * 2.2) + ")";
      ri.style.opacity = String(Math.max(0, 1 - p * 0.9));
    },
    "toggle-switch": function (p, r) {
      if (r.thumb) r.thumb.style.left = 4 + p * 20 + "px";
      if (r.track) {
        r.track.style.background = p > 0.5 ? "rgba(232,255,71,0.35)" : "#2a2a2a";
      }
    },
    "like-heart": function (p, r) {
      if (r.heart) {
        r.heart.style.transform = "scale(" + (1 + 0.2 * Math.sin(p * Math.PI)) + ")";
      }
      for (var i = 0; i < 6; i++) {
        var pt = r["pt" + i];
        if (!pt) continue;
        var ang = (i / 6) * Math.PI * 2;
        var d = 36 * p;
        pt.style.opacity = String(Math.max(0, 0.8 - p * 1.2));
        pt.style.transform =
          "translate(" +
          Math.cos(ang) * d +
          "px, " +
          Math.sin(ang) * d +
          "px) scale(" +
          (0.5 + 0.5 * (1 - p)) +
          ")";
      }
    },
    "progress-bar": function (p, r) {
      if (r.fill) r.fill.style.width = p * 100 + "%";
    },
    "typing-dots": function (p, r) {
      for (var i = 0; i < 3; i++) {
        var d = r["d" + i];
        if (!d) continue;
        var phase = (p * 5 + i * 0.2) * Math.PI * 2;
        var off = (Math.sin(phase) * 0.5 + 0.5) * 8;
        d.style.transform =
          "translateY(-" + off + "px) scale(1, " + (1 + 0.15 * Math.sin(phase)) + ")";
      }
    },
    "circular-spinner": function (p, r) {
      if (r.spin) r.spin.style.transform = "rotate(" + p * 720 + "deg)";
    },
    "parallax-reveal": function (p, r) {
      if (r.plxBack) r.plxBack.style.transform = "translateY(" + p * 28 + "px)";
      if (r.plxFore) {
        r.plxFore.style.transform = "translateY(" + -p * 12 + "px)";
        r.plxFore.style.opacity = String(0.35 + 0.65 * p);
      }
    },
    "sticky-header-shrink": function (p, r) {
      var head = r.stkHead;
      if (!head) return;
      head.style.height = lerp(56, 40, p) + "px";
      head.style.fontSize = lerp(15, 12, p) + "px";
      var padY = lerp(14, 6, p);
      head.style.paddingTop = padY + "px";
      head.style.paddingBottom = padY + "px";
    },
  };

  function buildRefs() {
    var m = document.getElementById("scene-movable");
    var o = /** @type {Record<string, HTMLElement | null>} */ {};
    if (!m) return o;
    m.querySelectorAll("[data-scrub]").forEach(function (el) {
      var k = (el).getAttribute("data-scrub");
      if (k) o[k] = el;
    });
    return o;
  }

  var animId = (document.body.getAttribute("data-anim-id") || "").trim();
  var baseDur = parseInt(
    document.body.getAttribute("data-duration") || "520",
    10
  );
  var scrub = SCRUBS[animId] || function () {};
  var refs = {};
  var progress = 0;
  var dragging = false;
  var raf = null;
  var pct = document.getElementById("pct");
  var ov = document.getElementById("scrub-ov");

  function runScrub(p) {
    progress = p;
    scrub(p, refs);
    if (pct) pct.textContent = Math.round(p * 100) + "%";
  }

  function schedule() {
    if (raf != null) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      runScrub(progress);
    });
  }

  function relX(clientX) {
    if (!ov) return 0;
    var rect = ov.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return (clientX - rect.left) / rect.width;
  }

  if (ov) {
    ov.addEventListener("pointerdown", function (e) {
      (e).preventDefault();
      (ov).setPointerCapture((e).pointerId);
      dragging = true;
      progress = relX((e).clientX);
      runScrub(clamp(progress, 0, 1));
    });
    ov.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      progress = clamp(relX((e).clientX), 0, 1);
      schedule();
    });
    var up = function (e) {
      dragging = false;
      try {
        (ov).releasePointerCapture((e).pointerId);
      } catch (_) { /*  */ }
    };
    ov.addEventListener("pointerup", up);
    ov.addEventListener("pointercancel", up);
  }

  var speed = 1;
  function fixReplay() {
    if (!animId) return;
    var dur = Math.max(220, Math.min(baseDur, 2000)) / Math.max(0.25, speed);
    var t0 = 0;
    function step(now) {
      if (!t0) t0 = now;
      var t = (now - t0) / dur;
      var p = t >= 1 ? 1 : t;
      runScrub(p);
      if (t < 1) requestAnimationFrame(step);
    }
    runScrub(0);
    requestAnimationFrame(function () {
      requestAnimationFrame(step);
    });
  }
  (window).__replay = fixReplay;

  document.getElementById("replay") &&
    (document.getElementById("replay").onclick = function () {
      fixReplay();
    });

  document.getElementById("spd") &&
    (document.getElementById("spd").onclick = function (e) {
      var t = (e).target;
      if (t && (t).getAttribute && (t).getAttribute("data-s")) {
        speed = parseFloat((t).getAttribute("data-s") || "1");
        document
          .querySelectorAll("#spd .s")
          .forEach(function (b) { b.classList.remove("on"); });
        t.classList.add("on");
      }
    });

  var rawEl = document.getElementById("raw-css");
  var copy = document.getElementById("copy-css");
  if (copy && rawEl) {
    copy.onclick = function () {
      navigator.clipboard.writeText((rawEl).value || (rawEl).textContent || "");
      copy.classList.add("ok");
      copy.textContent = "Copied!";
      setTimeout(function () {
        copy.classList.remove("ok");
        copy.textContent = "Copy";
      }, 1500);
    };
  }
  var share = document.getElementById("share");
  if (share) {
    share.onclick = function () {
      var u = new URL(window.location.href);
      u.search = "";
      u.pathname = "/animations/" + animId;
      navigator.clipboard.writeText(u.toString());
      share.classList.add("ok");
      share.textContent = "Copied";
      setTimeout(function () {
        share.classList.remove("ok");
        share.textContent = "Share";
      }, 2000);
    };
  }

  function setDevice(d) {
    var scene = document.getElementById("scene-movable");
    if (!scene) return;
    var hostI = document.getElementById("host-iphone");
    var bar = document.getElementById("iphone-bar");
    var hostA = document.getElementById("host-android");
    var hostM = document.getElementById("host-mbook");
    if (d === "iphone" && hostI) {
      if (bar) hostI.insertBefore(scene, bar);
      else hostI.appendChild(scene);
    } else if (d === "android" && hostA) {
      hostA.appendChild(scene);
    } else if (d === "macbook" && hostM) {
      hostM.appendChild(scene);
    }
    [
      { id: "d-iphone", shell: "iphone" },
      { id: "d-android", shell: "android" },
      { id: "d-mbook", shell: "macbook" },
    ].forEach(function (x) {
      var el = document.getElementById(x.id);
      if (!el) return;
      var on = x.shell === d;
      el.classList.toggle("d-active", on);
      (el).style.display = on ? (x.shell === "mbook" ? "flex" : "flex") : "none";
      (el).style.flexDirection = x.shell === "mbook" ? "column" : undefined;
    });
    document
      .querySelectorAll("#dev-bt button")
      .forEach(function (b) {
        b.classList.toggle("on", (b).getAttribute("data-d") === d);
      });
    try {
      localStorage.setItem("ap-device", d);
    } catch (_) { /*  */ }
    refs = buildRefs();
    runScrub(progress);
  }
  (window).__setDevice = setDevice;

  document.getElementById("dev-bt") &&
    (document.getElementById("dev-bt").onclick = function (e) {
      var t = (e).target;
      if (t && (t).getAttribute("data-d")) {
        setDevice((t).getAttribute("data-d") || "iphone");
      }
    });

  var saved = (function () {
    try {
      return localStorage.getItem("ap-device");
    } catch (_) {
      return null;
    }
  })();
  if (saved && ["iphone", "android", "macbook"].indexOf(saved) >= 0) {
    setDevice(/** @type {string} */ (saved));
  } else {
    setDevice("iphone");
  }

  var jsonEl = document.getElementById("an-json");
  var anList = [];
  if (jsonEl) {
    try {
      anList = JSON.parse(jsonEl.textContent || "[]");
    } catch (e) {
      anList = [];
    }
  }
  var ids = anList.map(function (a) { return a.id; });

  document.addEventListener("keydown", function (e) {
    var el = (e).target;
    if (
      el &&
      ((el).tagName === "INPUT" ||
        (el).tagName === "TEXTAREA" ||
        (el).isContentEditable)
    ) {
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      fixReplay();
    } else if (e.code === "ArrowRight" || e.code === "ArrowLeft") {
      var i = ids.indexOf(animId);
      if (i < 0) return;
      var n =
        e.code === "ArrowRight" ? (i + 1) % ids.length : (i - 1 + ids.length) % ids.length;
      if (ids[n]) window.location.href = "/animations/" + ids[n];
    }
  });

  var qIn = document.getElementById("q");
  var curCat = "All";
  function applyFilter() {
    var q = ((qIn && (qIn).value) || "").toLowerCase().trim();
    document
      .querySelectorAll("#an-list li")
      .forEach(function (li) {
        var c = (li).getAttribute("data-cat") || "";
        var n = (li).getAttribute("data-n") || "";
        var id = (li).getAttribute("data-id") || "";
        var okCat = curCat === "All" || c === curCat;
        var okQ = !q || n.toLowerCase().indexOf(q) >= 0 || id.indexOf(q) >= 0;
        (li).style.display = okCat && okQ ? "" : "none";
      });
  }
  if (qIn) (qIn).oninput = applyFilter;
  document.getElementById("cat-btns") &&
    (document.getElementById("cat-btns").onclick = function (e) {
      var t = (e).target;
      if (t && (t).getAttribute("data-cat")) {
        curCat = (t).getAttribute("data-cat") || "All";
        document
          .querySelectorAll("#cat-btns b")
          .forEach(function (b) { b.classList.toggle("on", b === t); });
        applyFilter();
      }
    });

  function init() {
    refs = buildRefs();
    progress = 0;
    runScrub(0);
    requestAnimationFrame(function () { runScrub(0); });
  }
  init();
})();
