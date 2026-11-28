/* ==========================================================
   MAIN JS
   1. Menu show / hide
   2. Skills accordion
   3. Scroll: active link, header shadow, scroll-up button
   4. Dark / light theme
   5. Scroll reveal
   7. Love toggle
   8. Jam lokal Jakarta di footer
   (Projects -> projects.js, Parallax -> parallax.js, Form -> contact.js)
   ========================================================== */

/* ---------- 1. MENU SHOW / HIDE ---------- */
const navMenu = document.getElementById("nav-menu"),
  navToggle = document.getElementById("nav-toggle"),
  navClose = document.getElementById("nav-close");

if (navToggle) {
  navToggle.addEventListener("click", () => {
    navMenu.classList.add("show-menu");
    navToggle.classList.add("is-hidden");
  });
}

if (navClose) {
  navClose.addEventListener("click", () => {
    navMenu.classList.remove("show-menu");
    navToggle.classList.remove("is-hidden");
  });
}

// Tutup menu mobile saat link diklik
function linkAction() {
  navMenu.classList.remove("show-menu");
  navToggle.classList.remove("is-hidden");
}
document.querySelectorAll(".nav__link").forEach((n) => n.addEventListener("click", linkAction));

/* ---------- 2. SKILLS ACCORDION ---------- */
const skillsContent = document.getElementsByClassName("skills__content"),
  skillsHeader = document.querySelectorAll(".skills__header");

function toggleSkills() {
  const itemClass = this.parentNode.className;

  for (let i = 0; i < skillsContent.length; i++) {
    skillsContent[i].className = "skills__content skills__close";
  }
  if (itemClass === "skills__content skills__close") {
    this.parentNode.className = "skills__content skills__open";
  }
  setSkillHeights();
}

// Set tinggi persis agar animasi buka/tutup halus
function setSkillHeights() {
  document.querySelectorAll(".skills__content").forEach((content) => {
    const isOpen = content.classList.contains("skills__open");
    content.querySelectorAll(".skills__box").forEach((box) => {
      box.style.maxHeight = isOpen ? box.scrollHeight + "px" : "0px";
    });
  });
}

setSkillHeights();
window.addEventListener("resize", () => {
  document.querySelectorAll(".skills__open .skills__box").forEach((box) => {
    box.style.maxHeight = box.scrollHeight + "px";
  });
});

skillsHeader.forEach((el) => el.addEventListener("click", toggleSkills));

/* ---------- 3. SCROLL ---------- */
const sections = document.querySelectorAll("section[id]");

// Active link sesuai section yang terlihat
function scrollActive() {
  const scrollY = window.pageYOffset;
  // Desktop: navbar di atas -> offset = tinggi navbar; mobile: navbar di bawah
  const header = document.getElementById("header");
  const offset = header.getBoundingClientRect().top < 10 ? header.offsetHeight + 20 : 50;

  sections.forEach((current) => {
    const sectionHeight = current.offsetHeight;
    const sectionTop = current.offsetTop - offset;
    const sectionId = current.getAttribute("id");
    const link = document.querySelector(".nav__menu a[href*=" + sectionId + "]");
    if (!link) return;

    // Mentok di bawah halaman -> section terakhir yang aktif
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const isLast = current === sections[sections.length - 1];
    const inView = scrollY > sectionTop && scrollY <= sectionTop + sectionHeight;

    if (atBottom ? isLast : inView) {
      link.classList.add("active-link");
    } else {
      link.classList.remove("active-link");
    }
  });
}
window.addEventListener("scroll", scrollActive);

// Shadow header saat scroll > 80px
function scrollHeader() {
  const nav = document.getElementById("header");
  if (window.scrollY >= 80) nav.classList.add("scroll-header");
  else nav.classList.remove("scroll-header");
}
window.addEventListener("scroll", scrollHeader);

// Tampilkan tombol scroll-up saat scroll > 560px
function scrollUp() {
  const scrollUpBtn = document.getElementById("scroll-up");
  if (window.scrollY >= 560) scrollUpBtn.classList.add("show-scroll");
  else scrollUpBtn.classList.remove("show-scroll");
}
window.addEventListener("scroll", scrollUp);

// Klik tombol scroll-up -> kembali ke Home dengan smooth (tanpa reload / ubah URL)
document.getElementById("scroll-up").addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- 4. DARK / LIGHT THEME ---------- */
// Kelas dark-theme dipasang di <html>. Pilihan tersimpan sudah diterapkan
// oleh script kecil di <head> (agar tidak berkedip); di sini hanya tombolnya.
const root = document.documentElement;
const themeButton = document.getElementById("theme-button");
const themeIcon = themeButton.querySelector("i");
const darkTheme = "dark-theme";

// Dark mode -> ikon matahari, light mode -> ikon bulan
function syncThemeIcon() {
  const dark = root.classList.contains(darkTheme);
  themeIcon.classList.toggle("uil-sun", dark);
  themeIcon.classList.toggle("uil-moon", !dark);
  themeButton.setAttribute("aria-pressed", dark);
}
syncThemeIcon();

themeButton.addEventListener("click", () => {
  const dark = root.classList.toggle(darkTheme);
  syncThemeIcon();
  try { localStorage.setItem("selected-theme", dark ? "dark" : "light"); } catch (e) {}
});

/* ---------- 5. SCROLL REVEAL ---------- */
const sr = ScrollReveal({
  origin: "left",
  distance: "60px",
  duration: 2500,
  delay: 400,
  // reset: true /* ulangi animasi */
});

sr.reveal(`.section__title, .section__subtitle, .contact__title`, { origin: "top" });
sr.reveal(`.home__social`);
sr.reveal(`.home__data`, { delay: 1100, interval: 100 });
sr.reveal(`.home__img`, { delay: 1100, interval: 100, origin: "right" });
sr.reveal(`.about__data`, { origin: "left" });
sr.reveal(`.about__info`, { origin: "right" });
sr.reveal(`.projects__container`, { origin: "top" });
sr.reveal(`.contact__panel`, { origin: "top" });
// Skills muncul lebih cepat
sr.reveal(`#skills .section__title, #skills .section__subtitle, .skills__content`, {
  origin: "top",
  distance: "30px",
  duration: 700,
  delay: 0,
  interval: 60,
});
sr.reveal(`.footer__top, .footer__bottom`, { interval: 100, origin: "bottom", distance: "30px" });

/* ---------- 7. LOVE TOGGLE ---------- */
// Hati SVG: garis <-> terisi penuh (gaya di components.css)
const loveButton = document.getElementById("love-button");
if (loveButton) {
  loveButton.addEventListener("click", () => {
    const liked = loveButton.classList.toggle("liked");
    loveButton.setAttribute("aria-pressed", liked);
  });
}

/* ---------- 8. JAM LOKAL JAKARTA DI FOOTER ---------- */
// Tahun copyright sengaja tetap 2022 (tahun portfolio dibuat).
const footerTime = document.getElementById("footer-time");
if (footerTime) {
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" });
  const tick = () => (footerTime.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 15000);
}
