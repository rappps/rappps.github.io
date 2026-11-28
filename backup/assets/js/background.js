/* ==========================================================
   PEMILIH WARNA LATAR
   Tombol palet di navbar membuka menu pilihan latar.
   Pilihan disimpan di localStorage ("selected-bg") dan diterapkan
   lewat atribut data-bg pada <body>. Warna light/dark diatur di
   components.css (blok "10. PEMILIH WARNA LATAR"), jadi otomatis
   menyesuaikan saat dark mode dinyalakan / dimatikan.
   ========================================================== */

(function () {
  const DEFAULT_BG = "frost";
  const button = document.getElementById("bg-button"),
    menu = document.getElementById("bg-menu");
  if (!button || !menu) return;

  const options = [...menu.querySelectorAll(".bg-picker__option")];

  function applyBg(name, save) {
    if (!options.some((o) => o.dataset.bg === name)) name = DEFAULT_BG;

    if (name === DEFAULT_BG) delete document.body.dataset.bg;
    else document.body.dataset.bg = name;

    options.forEach((o) => o.setAttribute("aria-checked", o.dataset.bg === name));

    if (save) {
      try { localStorage.setItem("selected-bg", name); } catch (e) {}
    }
  }

  function openMenu(open) {
    menu.classList.toggle("show", open);
    button.setAttribute("aria-expanded", open);
  }

  // Muat pilihan tersimpan
  let saved = DEFAULT_BG;
  try { saved = localStorage.getItem("selected-bg") || DEFAULT_BG; } catch (e) {}
  applyBg(saved, false);

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    openMenu(!menu.classList.contains("show"));
  });

  options.forEach((o) =>
    o.addEventListener("click", () => applyBg(o.dataset.bg, true))
  );

  // Tutup saat klik di luar menu atau tekan Esc
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && e.target !== button) openMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("show")) {
      openMenu(false);
      button.focus();
    }
  });
})();
