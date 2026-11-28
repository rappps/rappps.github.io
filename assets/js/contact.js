/* ==========================================================
   CONTACT FORM
   - Validasi: nama, email (format valid), dan pesan wajib diisi
   - Jika FORMSPREE_ENDPOINT diisi : pesan dikirim langsung ke email lewat Formspree
   - Jika kosong                   : membuka aplikasi email pengunjung (mailto)
                                     dengan nama, email & pesan sudah terisi
   - Pesan status ikut bahasa EN / ID
   Butuh: i18n.js (I18N_ID), language.js (currentLang)
   ========================================================== */

(function () {
  // Cara aktifkan Formspree (gratis, 50 pesan/bulan):
  // 1. Daftar di https://formspree.io  2. New Form -> isi email tujuan
  // 3. Salin endpoint, mis. "https://formspree.io/f/abcdwxyz", lalu tempel di bawah.
  const FORMSPREE_ENDPOINT = "";
  const MAIL_TO = "rafyandi.17@gmail.com";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameEl = document.getElementById("contact-name"),
    emailEl = document.getElementById("contact-email"),
    messageEl = document.getElementById("contact-message"),
    statusEl = document.getElementById("contact-status"),
    submitBtn = document.getElementById("contact-submit"),
    honeypot = form.querySelector(".contact__honeypot"),
    fields = [nameEl, emailEl, messageEl];

  // Terjemahkan pesan status sesuai bahasa aktif
  const t = (en) =>
    (typeof currentLang !== "undefined" && currentLang === "id" && typeof I18N_ID !== "undefined" && I18N_ID[en]) || en;

  function setStatus(msg, type) {
    statusEl.dataset.en = msg || "";
    statusEl.dataset.type = type || "";
    statusEl.textContent = msg ? t(msg) : "";
  }

  // Ganti bahasa saat pesan status sedang tampil -> ikut diterjemahkan
  const langButton = document.getElementById("lang-button");
  if (langButton) {
    langButton.addEventListener("click", () => {
      if (statusEl.dataset.en) statusEl.textContent = t(statusEl.dataset.en);
    });
  }

  // Hapus tanda merah begitu kolom diperbaiki
  fields.forEach((el) =>
    el.addEventListener("input", () => {
      if (el.value.trim() && el.checkValidity()) el.classList.remove("is-invalid");
    })
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // 1. Validasi
    let valid = true;
    fields.forEach((el) => {
      const ok = el.value.trim() !== "" && el.checkValidity();
      el.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      setStatus("Please fill in all fields with a valid email.", "error");
      form.querySelector(".is-invalid").focus();
      return;
    }

    // 2. Bot mengisi kolom tersembunyi -> abaikan diam-diam
    if (honeypot && honeypot.value) {
      form.reset();
      setStatus("Thank you! Your message has been sent.", "success");
      return;
    }

    const name = nameEl.value.trim(),
      email = emailEl.value.trim(),
      message = messageEl.value.trim();

    // 3a. Tanpa Formspree -> buka aplikasi email
    if (!FORMSPREE_ENDPOINT) {
      const subject = "Portfolio message from " + name;
      const body = message + "\n\n— " + name + " (" + email + ")";
      window.location.href =
        "mailto:" + MAIL_TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      setStatus("Opening your email app...", "info");
      return;
    }

    // 3b. Dengan Formspree -> kirim langsung
    submitBtn.disabled = true;
    setStatus("Sending...", "info");

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);

      form.reset();
      setStatus("Thank you! Your message has been sent.", "success");
    } catch (err) {
      console.error("Contact form:", err);
      setStatus("Message could not be sent. Please try again or email me directly.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
