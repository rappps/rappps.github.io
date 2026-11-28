/* ==========================================================
   PROJECTS
   Data dibaca dari assets/data/projects.json, lalu dirender ke:
   - dropdown filter client (#project-filter, opsional — boleh dihapus dari HTML)
   - list project (#project-list): dikelompokkan per client (judul grup menempel),
     list + detail (desktop) / accordion (mobile)
   Termasuk: pencarian, filter client, prev/next, peran otomatis,
   gallery dinamis, dan lightbox gambar.
   Butuh: i18n.js (I18N_ID), language.js (i18nRegister)
   ========================================================== */

const PROJECTS_URL = "assets/data/projects.json";

const projectFilter = document.getElementById("project-filter"),
  projectSearch = document.getElementById("project-search"),
  projectList = document.getElementById("project-list"),
  desktopQuery = window.matchMedia("(min-width: 1023px)");

let projectItems = [];
let projectGroups = [];

/* Peran otomatis: proyek terkait data warehouse / ETL → "Software and Data Engineer",
   selain itu "Software Engineer". Bisa ditimpa dengan field "role" di projects.json. */
const DATA_ENGINEER_RE = /data\s*warehouse|\bdwh\b|\betl\b|data\s*pipeline|talend|pentaho|\bssis\b|\bssas\b|rundeck/i;

function projectRole(p) {
  if (p.role) return p.role;
  const text = [p.title, p.description, ...(p.tags || []), ...(p.responsibilities || [])].join(" ");
  return DATA_ENGINEER_RE.test(text) ? "Software and Data Engineer" : "Software Engineer";
}

function isOngoing(p) {
  return /present/i.test(p.period || "");
}

/* ---------- HELPER: buat elemen (pakai textContent agar aman dari HTML injection) ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  return el("i", "uil " + name);
}

/* ---------- RENDER: dropdown filter ---------- */
function renderFilter(data) {
  if (!projectFilter) return; // dropdown client opsional
  // Hitung jumlah project per client, urutkan terbanyak dulu (seri = urutan muncul)
  const counts = {};
  data.projects.forEach((p) => (counts[p.client] = (counts[p.client] || 0) + 1));
  const codes = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);

  const total = data.projects.length;
  const allLabel = "All (" + total + ")";
  // Terjemahan dinamis untuk label "All (n)"
  if (typeof I18N_ID !== "undefined") I18N_ID[allLabel] = "Semua (" + total + ")";

  projectFilter.innerHTML = "";
  projectFilter.appendChild(Object.assign(el("option", "", allLabel), { value: "all" }));
  codes.forEach((code) => {
    const client = data.clients[code] || {};
    const label = (client.short || client.name || code) + " (" + counts[code] + ")";
    projectFilter.appendChild(Object.assign(el("option", "", label), { value: code }));
  });
}

/* ---------- RENDER: judul grup client ---------- */
function renderGroup(code, client) {
  const li = el("li", "project__group");
  li.dataset.client = code;
  li.setAttribute("aria-hidden", "true");
  li.append(el("span", "project__group-name", client.short || client.name || code), el("span", "project__group-count"));
  return li;
}

/* ---------- RENDER: satu item project ---------- */
function infoBox(label, value, iconName) {
  const box = el("div", "project__info-box");
  const lbl = el("span", "project__info-label");
  lbl.append(icon(iconName), " ", el("span", "", label));
  box.append(lbl, el("span", "project__info-value", value));
  return box;
}

function renderProject(p, clients) {
  const client = clients[p.client] || {};
  const clientName = client.name || p.client;
  const ongoing = isOngoing(p);
  const li = el("li", "project__item");
  li.dataset.client = p.client;
  // Teks pencarian EN + ID (judul terjemahan dari i18n.js bila ada)
  const idTitle = typeof I18N_ID !== "undefined" ? I18N_ID[p.title] : "";
  li.dataset.search = [p.title, idTitle, p.client, clientName, client.short, p.location, ...(p.tags || [])]
    .join(" ")
    .toLowerCase();

  // Header baris (judul, periode)
  const head = el("button", "project__head");
  head.type = "button";
  head.setAttribute("aria-expanded", "false");
  const headText = el("span", "project__head-text");
  const sub = el("span", "project__sub");
  if (ongoing) sub.append(el("span", "project__live", "Ongoing"));
  sub.append(el("span", "", p.period));
  headText.append(el("span", "project__name", p.title), sub);
  head.append(headText, icon("uil-angle-right-b project__arrow"));

  // Detail
  const body = el("div", "project__body");

  // Header warna tema: inisial client, judul, client + lokasi, badge Ongoing
  const hero = el("div", "project__hero");
  const initials = el("span", "project__initials", (p.client || "").toUpperCase().slice(0, 4));
  initials.setAttribute("aria-hidden", "true");
  initials.dataset.noI18n = "";
  const heroText = el("div", "project__hero-text");
  heroText.append(el("h3", "project__title", p.title), el("span", "project__client", clientName));
  hero.append(initials, heroText);
  if (ongoing) hero.append(el("span", "project__badge", "Ongoing"));

  // Kotak info: periode, lokasi, peran
  const info = el("div", "project__info");
  info.append(
    infoBox("Period", p.period, "uil-calendar-alt"),
    infoBox("Location", p.location, "uil-map-marker-alt"),
    infoBox("Role", projectRole(p), "uil-user")
  );

  const tags = el("div", "project__tags");
  (p.tags || []).forEach((t) => tags.appendChild(el("span", "project__tag", t)));

  const resp = el("ul", "project__resp");
  (p.responsibilities || []).forEach((r) => {
    const item = el("li");
    item.append(icon("uil-check-circle"), el("span", "", r));
    resp.appendChild(item);
  });

  const gallery = el("div", "project__gallery");
  (p.images || []).forEach((src, i) => {
    const img = el("img", "project__img");
    img.alt = p.images.length > 1 ? p.title + " (" + (i + 1) + ")" : p.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => markMissing(img));
    img.addEventListener("click", () => openLightbox(img));
    img.src = src;
    gallery.appendChild(img);
  });
  const empty = el("span", "project__img-empty");
  empty.append(icon("uil-image"), " ", el("span", "", "No image yet"));
  gallery.appendChild(empty);
  if (!p.images || !p.images.length) gallery.classList.add("is-empty");

  // Navigasi Prev / Next (desktop)
  const nav = el("div", "project__nav");
  const prev = el("button", "project__nav-btn");
  prev.type = "button";
  prev.setAttribute("aria-label", "Previous project");
  prev.append(icon("uil-arrow-left"), el("span", "", "Prev"));
  const next = el("button", "project__nav-btn");
  next.type = "button";
  next.setAttribute("aria-label", "Next project");
  next.append(el("span", "", "Next"), icon("uil-arrow-right"));
  const pos = el("span", "project__pos");
  pos.dataset.noI18n = "";
  nav.append(prev, pos, next);
  prev.addEventListener("click", () => stepProject(li, -1));
  next.addEventListener("click", () => stepProject(li, 1));

  const content = el("div", "project__content");
  content.append(
    info,
    el("p", "project__desc", p.description),
    el("h4", "project__resp-title", "Key responsibilities"),
    resp,
    tags,
    gallery,
    nav
  );
  body.append(hero, content);

  li.append(head, body);

  head.addEventListener("click", () => {
    // Mobile: klik item yang sedang terbuka = tutup (accordion)
    // Desktop: selalu ada satu project yang tampil di panel detail
    if (li.classList.contains("is-active") && !desktopQuery.matches) setActiveProject(null);
    else setActiveProject(li);
  });

  layoutGallery(gallery);
  return li;
}

/* ---------- STATE: project aktif ---------- */
function visibleItems() {
  return projectItems.filter((it) => !it.hidden);
}

function updatePositions() {
  const vis = visibleItems();
  vis.forEach((it, i) => {
    it.querySelector(".project__pos").textContent = i + 1 + " / " + vis.length;
  });
}

function setActiveProject(item) {
  projectItems.forEach((it) => {
    const active = it === item;
    it.classList.toggle("is-active", active);
    it.querySelector(".project__head").setAttribute("aria-expanded", active);
  });
  if (item) {
    const body = item.querySelector(".project__body");
    body.scrollTop = 0;
  }
}

function stepProject(item, dir) {
  const vis = visibleItems();
  if (!vis.length) return;
  const i = vis.indexOf(item);
  const target = vis[(i + dir + vis.length) % vis.length];
  setActiveProject(target);
  // Item aktif digulir ke dalam area list (tanpa menggeser halaman)
  const lr = projectList.getBoundingClientRect();
  const hr = target.querySelector(".project__head").getBoundingClientRect();
  projectList.scrollTop += hr.top - lr.top - lr.height / 2 + hr.height / 2;
}

/* ---------- FILTER: client + pencarian ---------- */
function applyFilter() {
  const filter = projectFilter ? projectFilter.value : "all";
  const words = (projectSearch ? projectSearch.value : "").toLowerCase().trim().split(/\s+/).filter(Boolean);

  projectItems.forEach((item) => {
    const byClient = filter === "all" || item.dataset.client === filter;
    const bySearch = words.every((w) => item.dataset.search.includes(w));
    item.hidden = !(byClient && bySearch);
  });

  // Judul grup: sembunyikan jika kosong, perbarui jumlah
  projectGroups.forEach((g) => {
    const n = projectItems.filter((it) => !it.hidden && it.dataset.client === g.dataset.client).length;
    g.hidden = n === 0;
    g.querySelector(".project__group-count").textContent = n;
  });

  const vis = visibleItems();
  const empty = projectList.querySelector(".projects__empty");
  if (empty) empty.hidden = vis.length > 0;
  updatePositions();

  const active = projectList.querySelector(".project__item.is-active");
  if (!active || active.hidden) {
    projectList.scrollTop = 0;
    setActiveProject(desktopQuery.matches || words.length ? vis[0] || null : null);
  }
}

if (projectFilter) projectFilter.addEventListener("change", applyFilter);
if (projectSearch) projectSearch.addEventListener("input", applyFilter);

// Pindah dari mobile ke desktop tanpa project aktif -> buka yang pertama terlihat
desktopQuery.addEventListener("change", (e) => {
  if (e.matches && !projectList.querySelector(".project__item.is-active")) {
    setActiveProject(projectItems.find((it) => !it.hidden) || null);
  }
});

/* ---------- GALLERY ---------- */
// Gambar yang gagal dimuat disembunyikan; jika semua gagal, tampilkan placeholder
function markMissing(img) {
  img.classList.add("is-missing");
  const gallery = img.closest(".project__gallery");
  if (!gallery) return;
  if (!gallery.querySelector(".project__img:not(.is-missing)")) gallery.classList.add("is-empty");
  layoutGallery(gallery);
}

/* Baris seimbang, maksimal 3 gambar per baris
   1 -> 1 | 2 -> 2 | 3 -> 3 | 4 -> 2+2 | 5 -> 3+2 | 6 -> 3+3 | 7 -> 3+2+2 ...
   Grid punya 6 kolom: 1 gambar/baris = span 6, 2 = span 3, 3 = span 2 */
function layoutGallery(gallery) {
  const imgs = [...gallery.querySelectorAll(".project__img:not(.is-missing)")];
  const n = imgs.length;
  if (!n) return;

  const rows = Math.ceil(n / 3);
  const base = Math.floor(n / rows);
  const extra = n % rows;

  let i = 0;
  for (let r = 0; r < rows; r++) {
    const perRow = base + (r < extra ? 1 : 0);
    for (let k = 0; k < perRow; k++, i++) imgs[i].style.setProperty("--span", 6 / perRow);
  }
}

/* ---------- LIGHTBOX ---------- */
const lightbox = el("div", "lightbox");
lightbox.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close">&times;</button><img class="lightbox__img" alt="" />';
document.body.appendChild(lightbox);
const lightboxImg = lightbox.querySelector(".lightbox__img");

function openLightbox(img) {
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightbox.classList.add("show");
}

function closeLightbox() {
  lightbox.classList.remove("show");
  lightboxImg.src = "";
}

lightbox.addEventListener("click", closeLightbox);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox.classList.contains("show")) closeLightbox();
});

/* ---------- LOAD DATA ---------- */
async function loadProjects() {
  try {
    const res = await fetch(PROJECTS_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    renderFilter(data);
    projectList.innerHTML = "";
    projectItems = [];
    projectGroups = [];

    // Kelompokkan per client (urutan sesuai kemunculan pertama di JSON)
    const order = [];
    const byClient = {};
    data.projects.forEach((p) => {
      if (!byClient[p.client]) {
        byClient[p.client] = [];
        order.push(p.client);
      }
      byClient[p.client].push(p);
    });
    order.forEach((code) => {
      const group = renderGroup(code, data.clients[code] || {});
      projectGroups.push(group);
      projectList.appendChild(group);
      byClient[code].forEach((p) => {
        const item = renderProject(p, data.clients);
        projectItems.push(item);
        projectList.appendChild(item);
      });
    });

    const empty = el("li", "projects__empty", "No projects match your search.");
    empty.hidden = true;
    projectList.appendChild(empty);

    applyFilter();
    setActiveProject(projectItems[0] || null);

    // Beri tahu effects.js (angka pencapaian di Home)
    document.dispatchEvent(
      new CustomEvent("projects:loaded", {
        detail: { projects: data.projects.length, clients: new Set(data.projects.map((x) => x.client)).size },
      })
    );

    // Daftarkan teks baru ke sistem terjemahan EN/ID
    if (typeof i18nRegister === "function") {
      if (projectFilter) i18nRegister(projectFilter);
      i18nRegister(projectList);
    }
  } catch (err) {
    console.error("Gagal memuat " + PROJECTS_URL, err);
    projectList.innerHTML = "";
    projectList.appendChild(el("li", "projects__error", "Projects could not be loaded."));
  }
}

loadProjects();
