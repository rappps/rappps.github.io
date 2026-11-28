/* ==========================================================
   CONTACT — tombol salin (email, WhatsApp, LinkedIn)
   Tombol [data-copy] menyalin nilainya ke clipboard, lalu
   menampilkan notifikasi singkat (#contact-toast) sesuai bahasa aktif.
   Butuh: i18n.js (I18N_ID), language.js (currentLang)
   ========================================================== */
(function () {
  const toast = document.getElementById("contact-toast");
  const buttons = document.querySelectorAll(".contact__icon-btn[data-copy]");
  if (!toast || !buttons.length) return;

  const toastText = toast.querySelector("span");
  let hideTimer;

  const t = (en) =>
    (typeof currentLang !== "undefined" && currentLang === "id" && typeof I18N_ID !== "undefined" && I18N_ID[en]) || en;

  function showToast(msg, ok) {
    toast.dataset.en = msg;
    toastText.textContent = t(msg);
    toast.classList.toggle("is-error", !ok);
    toast.classList.add("show");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  // Cadangan untuk browser lama / halaman non-HTTPS
  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  async function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        /* lanjut ke cadangan */
      }
    }
    return fallbackCopy(text);
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const ok = await copy(btn.dataset.copy);
      showToast(ok ? btn.dataset.copied || "Copied" : "Copy failed", ok);
      if (ok) {
        btn.classList.add("is-copied");
        setTimeout(() => btn.classList.remove("is-copied"), 1200);
      }
    });
  });

  // Ganti bahasa saat notifikasi tampil -> ikut diterjemahkan
  const langButton = document.getElementById("lang-button");
  if (langButton) {
    langButton.addEventListener("click", () => {
      if (toast.dataset.en) toastText.textContent = t(toast.dataset.en);
    });
  }
})();
