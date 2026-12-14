(function () {
  "use strict";

  /* ---------- 导航滚动状态 ---------- */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 移动端菜单 ---------- */
  var toggle = document.getElementById("navToggle");
  var links = document.querySelector(".nav__links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("open"); });
    });
  }

  /* ---------- 入场动画 ---------- */
  var revealEls = document.querySelectorAll(
    ".section__head, .card:not(.card--locked), .skill, .tl-item, .about__text, .contact"
  );
  revealEls.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 灯箱 ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCount = document.getElementById("lbCount");
  var btnClose = document.getElementById("lbClose");
  var btnPrev = document.getElementById("lbPrev");
  var btnNext = document.getElementById("lbNext");
  var current = [];
  var index = 0;

  function render() {
    lbImg.src = current[index];
    lbCount.textContent = (index + 1) + " / " + current.length;
  }
  function open(images) {
    current = images;
    index = 0;
    render();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function close() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function next() { if (!current.length) return; index = (index + 1) % current.length; render(); }
  function prev() { if (!current.length) return; index = (index - 1 + current.length) % current.length; render(); }

  document.querySelectorAll(".card[data-images]").forEach(function (card) {
    card.addEventListener("click", function () {
      var imgs = card.getAttribute("data-images").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      if (imgs.length) open(imgs);
    });
  });

  btnClose.addEventListener("click", close);
  btnNext.addEventListener("click", function (e) { e.stopPropagation(); next(); });
  btnPrev.addEventListener("click", function (e) { e.stopPropagation(); prev(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
  });
})();

/* ---------- Eye hero: 眼睛跟随鼠标 ---------- */
(function () {
  var eye = document.getElementById("eye");
  var iris = document.getElementById("irisGroup");
  if (!eye || !iris) return;

  var cx = 0, cy = 0, rw = 1;
  function measure() {
    var r = eye.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    rw = r.width || 1;
  }
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", measure, { passive: true });

  var MAXRX = 95, MAXRY = 40; // viewBox 用户单位
  var tx = 0, ty = 0, x = 0, y = 0, lastMove = 0;

  function onMove(e) {
    var p = e.touches ? e.touches[0] : e;
    var dx = p.clientX - cx, dy = p.clientY - cy;
    var dist = Math.hypot(dx, dy) || 1;
    var ang = Math.atan2(dy, dx);
    var k = Math.min(1, dist / (rw * 0.55 + 1));
    tx = Math.cos(ang) * MAXRX * k;
    ty = Math.sin(ang) * MAXRY * k;
    lastMove = performance.now();
  }
  window.addEventListener("mousemove", onMove, { passive: true });
  window.addEventListener("touchmove", onMove, { passive: true });

  function frame(t) {
    if (t - lastMove > 2600) { // 无操作时缓缓张望
      tx = Math.sin(t / 1400) * MAXRX * 0.5;
      ty = Math.cos(t / 1900) * MAXRY * 0.7;
    }
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    iris.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function blink() {
    eye.classList.add("blink");
    setTimeout(function () { eye.classList.remove("blink"); }, 130);
    schedule();
  }
  function schedule() { setTimeout(blink, 2600 + Math.random() * 3800); }
  schedule();
})();
