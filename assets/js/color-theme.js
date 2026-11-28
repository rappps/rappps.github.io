/* ==========================================================
   TEMA WARNA
   Tombol palet di navbar membuka menu pilihan tema warna.
   Tema yang dipilih mengubah warna seluruh website, disimpan di
   localStorage ("selected-color") dan diterapkan lewat atribut
   data-color pada <html>. Nilai warnanya ada di components.css
   (blok "10. TEMA WARNA"), lengkap dengan versi light & dark.
   ========================================================== */

(function () {
  const DEFAULT_COLOR = "navy";
  const button = document.getElementById("color-button"),
    menu = document.getElementById("color-menu"),
    metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!button || !menu) return;

  const options = [...menu.querySelectorAll(".color-picker__option")];

  // Warna bar browser di HP ikut tema (dibaca dari CSS yang sedang aktif)
  function syncMetaTheme() {
    if (!metaTheme) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue("--first-color").trim();
    if (color) metaTheme.setAttribute("content", color);
  }

  function applyColor(name, save) {
    if (!options.some((o) => o.dataset.color === name)) name = DEFAULT_COLOR;

    if (name === DEFAULT_COLOR) delete document.documentElement.dataset.color;
    else document.documentElement.dataset.color = name;

    options.forEach((o) => o.setAttribute("aria-checked", o.dataset.color === name));
    syncMetaTheme();

    if (save) {
      try { localStorage.setItem("selected-color", name); } catch (e) {}
    }
  }

  function openMenu(open) {
    menu.classList.toggle("show", open);
    button.setAttribute("aria-expanded", open);
  }

  // Muat tema tersimpan
  let saved = DEFAULT_COLOR;
  try { saved = localStorage.getItem("selected-color") || DEFAULT_COLOR; } catch (e) {}
  applyColor(saved, false);

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    openMenu(!menu.classList.contains("show"));
  });

  options.forEach((o) => o.addEventListener("click", () => applyColor(o.dataset.color, true)));

  // Dark/light mode berganti -> warna bar browser ikut disesuaikan
  const themeButton = document.getElementById("theme-button");
  if (themeButton) themeButton.addEventListener("click", syncMetaTheme);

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
