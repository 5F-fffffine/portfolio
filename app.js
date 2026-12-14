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

  document.querySelectorAll(".card[data-images], .feature[data-images]").forEach(function (card) {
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
