/* =========================================================
   QUALIFICATION — timeline zigzag + pin scroll
   Section "menempel" (sticky) selama timeline digulir di dalamnya,
   lalu lepas setelah item terakhir tampil.
   Tanpa pin bila: timeline muat di layar, atau prefers-reduced-motion.
   ========================================================= */
(function () {
  const pin = document.getElementById("qual-pin");
  const viewport = document.getElementById("qual-viewport");
  const track = document.getElementById("qual-track");
  const fill = document.getElementById("qual-line-fill");
  if (!pin || !viewport || !track) return;

  const sticky = pin.querySelector(".qual-sticky");
  const items = Array.from(track.querySelectorAll(".qual-item"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const SPEED = 1.25; // jarak scroll per 1px gerak timeline (lebih besar = lebih pelan)
  const STEP = 0.3;   // jarak scroll per item (x tinggi layar) — item menyala satu per satu
  const DWELL = 0.2;  // jeda di akhir (x tinggi layar) sebelum section dilepas

  let overflow = 0;   // seberapa jauh timeline perlu digeser
  let travel = 0;     // jarak scroll untuk progres 0 → 1
  let distance = 0;   // total jarak scroll selama pin (travel + jeda)
  let pinned = false;
  let ticking = false;

  function measure() {
    pin.classList.remove("qual-pin--active");
    pin.style.height = "";
    track.style.transform = "";

    if (reduceMotion.matches) {
      pinned = false;
      update();
      return;
    }

    pin.classList.add("qual-pin--active");
    overflow = Math.max(0, track.scrollHeight - viewport.clientHeight);
    pinned = true;

    travel = Math.max(overflow * SPEED, (items.length - 1) * STEP * window.innerHeight);
    distance = travel + window.innerHeight * DWELL;
    pin.style.height = sticky.offsetHeight + distance + "px";
    update();
  }

  function dotY(item) {
    const d = item.querySelector(".qual-item__dot");
    return item.offsetTop + (d ? d.offsetTop + d.offsetHeight / 2 : 0);
  }

  function update() {
    ticking = false;
    const lineTop = fill ? fill.parentElement.offsetTop : 0;
    const first = items.length ? dotY(items[0]) : 0;
    const last = items.length ? dotY(items[items.length - 1]) : 0;
    let pos = last; // posisi ujung garis progres (koordinat track)

    if (pinned) {
      const stickTop = parseFloat(getComputedStyle(sticky).top) || 0;
      const scrolled = stickTop - pin.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, scrolled / travel));
      track.style.transform = `translate3d(0, ${-(p * overflow)}px, 0)`;
      pos = first + p * (last - first);
    }

    items.forEach((item) => item.classList.toggle("is-active", dotY(item) <= pos + 2));
    if (fill) fill.style.height = Math.max(0, pos - lineTop) + "px";
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  let resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(measure, 120);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  reduceMotion.addEventListener?.("change", measure);
  // Ukur ulang setelah font/gambar & terjemahan selesai (tinggi kartu bisa berubah)
  window.addEventListener("load", measure);
  document.getElementById("lang-button")?.addEventListener("click", () => setTimeout(measure, 50));
  measure();
})();
