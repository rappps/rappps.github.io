/* ==========================================================
   EFEK TAMPILAN
   1. Progres scroll  : garis di atas layar + cincin di tombol panah atas
   2. Angka pencapaian: menghitung naik saat terlihat
                        (tahun dihitung dari data-since, project & klien dari projects.json)
   3. Pita tools      : digandakan otomatis agar bergulir tanpa putus
   4. Blob bernapas   : animasi bentuk blob foto Home (SMIL di index.html)
   Semua efek mengikuti "kurangi animasi" (prefers-reduced-motion).
   ========================================================== */

(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 1. PROGRES SCROLL ---------- */
  const ringRect = document.querySelector(".scrollup__ring rect");
  let ticking = false;

  function updateProgress() {
    ticking = false;
    const max = root.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty("--scroll-progress", p.toFixed(4));
    if (ringRect) ringRect.setAttribute("stroke-dasharray", (p * 100).toFixed(1) + " 100");
  }

  function requestProgress() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateProgress);
    }
  }

  window.addEventListener("scroll", requestProgress, { passive: true });
  window.addEventListener("resize", requestProgress);
  updateProgress();

  /* ---------- 2. ANGKA PENCAPAIAN ---------- */
  const statValues = [...document.querySelectorAll(".stats__value")];

  // Tahun pengalaman dihitung otomatis dari bulan mulai (data-since="YYYY-MM")
  statValues.forEach((el) => {
    if (!el.dataset.since) return;
    const [y, m] = el.dataset.since.split("-").map(Number);
    const years = Math.floor((Date.now() - new Date(y, m - 1, 1)) / (365.25 * 24 * 3600 * 1000));
    if (years > 0) el.dataset.to = years;
  });

  function animateValue(el) {
    const to = parseInt(el.dataset.to, 10) || 0;
    const from = parseInt(el.textContent, 10) || 0;
    el.dataset.done = "true";

    if (reduceMotion.matches || from === to) {
      el.textContent = to;
      return;
    }

    const start = performance.now();
    const duration = 1600;
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out
      el.textContent = Math.round(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateValue(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    statValues.forEach((el) => observer.observe(el));
  } else {
    statValues.forEach(animateValue);
  }

  // Jumlah project & klien diperbarui saat projects.json selesai dimuat
  document.addEventListener("projects:loaded", (e) => {
    const { projects, clients } = e.detail || {};
    const counts = { projects, clients };
    statValues.forEach((el) => {
      const value = counts[el.dataset.stat];
      if (typeof value !== "number") return;
      el.dataset.to = value;
      if (el.dataset.done) animateValue(el); // sudah tampil -> lanjut ke angka baru
    });
  });

  /* ---------- 3. PITA TOOLS BERJALAN ---------- */
  // Isi tiap baris digandakan agar animasi -50% menyambung tanpa jeda
  document.querySelectorAll(".tools__track").forEach((track) => {
    [...track.children].forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.classList.add("tools__item--clone");
      track.appendChild(clone);
    });
  });

  /* ---------- 4. BLOB BERNAPAS ---------- */
  // Animasi SMIL tidak bisa dihentikan lewat CSS, jadi dijeda lewat JS
  const blob = document.querySelector(".home__blob");
  function syncBlob() {
    if (!blob || !blob.pauseAnimations) return;
    if (reduceMotion.matches) blob.pauseAnimations();
    else blob.unpauseAnimations();
  }
  syncBlob();
  reduceMotion.addEventListener("change", syncBlob);
})();
