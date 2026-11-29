/* =========================================================
   Diariku — Logika Utama Aplikasi Web Diary
   ========================================================= */

(() => {
  const AUTH_SESSION_KEY = "diariku_auth_session_v1";
  const AUTH_USER = "nyx";
  const AUTH_PASS = "wahyu";

  const MOODS = [
    { id: "happy", emoji: "😊", label: "Senang" },
    { id: "calm", emoji: "🌿", label: "Tenang" },
    { id: "neutral", emoji: "😐", label: "Biasa" },
    { id: "sad", emoji: "🌧️", label: "Sedih" },
    { id: "tired", emoji: "😴", label: "Lelah" },
    { id: "excited", emoji: "🔥", label: "Semangat" },
  ];

  const WRITING_PROMPTS = [
    "Tiga hal kecil apa yang membuatmu bersyukur hari ini?",
    "Apa momen paling berkesan yang terjadi hari ini?",
    "Jika kamu bisa mengulang satu keputusan hari ini, apa yang ingin kamu ubah?",
    "Pelajaran baru apa yang kamu dapatkan minggu ini?",
    "Hal apa yang paling membuatmu cemas akhir-akhir ini, dan langkah kecil apa yang bisa meringankannya?",
    "Surat singkat untuk dirimu sendiri di masa depan: apa yang ingin kamu sampaikan?",
  ];

  const MONTH_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];

  // Font bawaan sistem dipilih agar editor tetap bekerja offline tanpa webfont eksternal.
  const EDITOR_FONTS = {
    georgia: "Georgia, 'Times New Roman', serif",
    palatino: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
    garamond: "Garamond, 'Times New Roman', serif",
    "book-antiqua": "'Book Antiqua', Palatino, serif",
    times: "'Times New Roman', Times, serif",
    courier: "'Courier New', Courier, monospace",
  };

  const state = {
    entries: DiaryStorage.loadEntries(),
    settings: DiaryStorage.loadSettings(),
    activeId: null,
    view: "home", // home | all | favorites | stats | memories
    searchQuery: "",
    dateFilter: null,
    tagFilter: null,
    sortBy: "newest",
    visibleEntryLimit: 80,
    calendarDate: new Date(),
  };

  let saveTimer = null;
  let particleController = null;
  let lastEditorRange = null;
  let selectedEditorImage = null;
  let draggedEditorImage = null;
  let lastRenderedEntryId = null;

  // ---------- Elemen DOM ----------
  const el = {
    appShell: document.getElementById("appShell"),
    loginScreen: document.getElementById("loginScreen"),
    loginCard: document.getElementById("loginCard"),
    loginEntryBtn: document.getElementById("loginEntryBtn"),
    closeLoginBtn: document.getElementById("closeLoginBtn"),
    loginThemeToggleBtn: document.getElementById("loginThemeToggleBtn"),
    loginThemeIcon: document.getElementById("loginThemeIcon"),
    loginThemeLabel: document.getElementById("loginThemeLabel"),
    particleCanvas: document.getElementById("particleCanvas"),
    loginForm: document.getElementById("loginForm"),
    loginUsername: document.getElementById("loginUsername"),
    loginPassword: document.getElementById("loginPassword"),
    togglePasswordBtn: document.getElementById("togglePasswordBtn"),
    loginError: document.getElementById("loginError"),
    logoutBtn: document.getElementById("logoutBtn"),
    sidebar: document.getElementById("sidebar"),
    dashboardView: document.getElementById("dashboardView"),
    collectionTitle: document.getElementById("collectionTitle"),
    collectionSubtitle: document.getElementById("collectionSubtitle"),
    collectionCount: document.getElementById("collectionCount"),
    entriesPane: document.querySelector(".entries-pane"),
    mainPane: document.querySelector(".main-pane"),
    dashboardSearchBtn: document.getElementById("dashboardSearchBtn"),
    dashboardThemeBtn: document.getElementById("dashboardThemeBtn"),
    dashboardThemeIcon: document.getElementById("dashboardThemeIcon"),
    dashboardSettingsBtn: document.getElementById("dashboardSettingsBtn"),
    dashboardSeeAllBtn: document.getElementById("dashboardSeeAllBtn"),
    dashboardLatestEntry: document.getElementById("dashboardLatestEntry"),
    dashboardLatestTitle: document.getElementById("dashboardLatestTitle"),
    dashboardLatestExcerpt: document.getElementById("dashboardLatestExcerpt"),
    dashboardLatestDate: document.getElementById("dashboardLatestDate"),
    dashboardLatestTag: document.getElementById("dashboardLatestTag"),
    dashboardPopularTags: document.getElementById("dashboardPopularTags"),
    dashboardTagHint: document.getElementById("dashboardTagHint"),
    dashboardEmptyHint: document.getElementById("dashboardEmptyHint"),
    dashboardNewEntryBtn: document.getElementById("dashboardNewEntryBtn"),
    openSidebarBtn: document.getElementById("openSidebarBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    newEntryBtn: document.getElementById("newEntryBtn"),
    emptyNewBtn: document.getElementById("emptyNewBtn"),
    navItems: document.querySelectorAll(".nav-item"),
    countAll: document.getElementById("countAll"),
    countFav: document.getElementById("countFav"),
    calendarMonthLabel: document.getElementById("calendarMonthLabel"),
    calendarGrid: document.getElementById("calendarGrid"),
    prevMonthBtn: document.getElementById("prevMonthBtn"),
    nextMonthBtn: document.getElementById("nextMonthBtn"),
    clearDateFilterBtn: document.getElementById("clearDateFilterBtn"),
    tagFilterList: document.getElementById("tagFilterList"),
    tagExplorerEmpty: document.getElementById("tagExplorerEmpty"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),
    themeLabel: document.getElementById("themeLabel"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    searchInput: document.getElementById("searchInput"),
    sortSelect: document.getElementById("sortSelect"),
    activeFilterBanner: document.getElementById("activeFilterBanner"),
    activeFilterText: document.getElementById("activeFilterText"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    entriesList: document.getElementById("entriesList"),
    editorView: document.getElementById("editorView"),
    emptyEditorState: document.getElementById("emptyEditorState"),
    editorContainer: document.getElementById("editorContainer"),
    entryDateInput: document.getElementById("entryDateInput"),
    saveStatus: document.getElementById("saveStatus"),
    promptBtn: document.getElementById("promptBtn"),
    promptBox: document.getElementById("promptBox"),
    promptText: document.getElementById("promptText"),
    usePromptBtn: document.getElementById("usePromptBtn"),
    pinEntryBtn: document.getElementById("pinEntryBtn"),
    favEntryBtn: document.getElementById("favEntryBtn"),
    exportMdBtn: document.getElementById("exportMdBtn"),
    deleteEntryBtn: document.getElementById("deleteEntryBtn"),
    entryTitleInput: document.getElementById("entryTitleInput"),
    entryTagsContainer: document.getElementById("entryTagsContainer"),
    tagInput: document.getElementById("tagInput"),
    entryBodyInput: document.getElementById("entryBodyInput"),
    wordCountLabel: document.getElementById("wordCountLabel"),
    readingTimeLabel: document.getElementById("readingTimeLabel"),
    statsView: document.getElementById("statsView"),
    memoriesView: document.getElementById("memoriesView"),
    constellationCanvas: document.getElementById("constellationCanvas"),
    constellationCount: document.getElementById("constellationCount"),
    constellationEmpty: document.getElementById("constellationEmpty"),
    capsuleForm: document.getElementById("capsuleForm"),
    capsuleTitle: document.getElementById("capsuleTitle"),
    capsuleMessage: document.getElementById("capsuleMessage"),
    capsuleDate: document.getElementById("capsuleDate"),
    capsuleList: document.getElementById("capsuleList"),
    blockFormatSelect: document.getElementById("blockFormatSelect"),
    insertChapterRuleBtn: document.getElementById("insertChapterRuleBtn"),
    insertImageBtn: document.getElementById("insertImageBtn"),
    editorImageInput: document.getElementById("editorImageInput"),
    editorFontSelect: document.getElementById("editorFontSelect"),
    listStyleSelect: document.getElementById("listStyleSelect"),
    imageEditTools: document.getElementById("imageEditTools"),
    imageSizeRange: document.getElementById("imageSizeRange"),
    imageSizeValue: document.getElementById("imageSizeValue"),
    imageAlignSelect: document.getElementById("imageAlignSelect"),
    imageWrapBtn: document.getElementById("imageWrapBtn"),
    removeEditorImageBtn: document.getElementById("removeEditorImageBtn"),
    backToEditorBtn: document.getElementById("backToEditorBtn"),
    statTotalEntries: document.getElementById("statTotalEntries"),
    statTotalWords: document.getElementById("statTotalWords"),
    statStreak: document.getElementById("statStreak"),
    statTopTag: document.getElementById("statTopTag"),
    tagOverview: document.getElementById("tagOverview"),
    focusModeBtn: document.getElementById("focusModeBtn"),
    openCommandPaletteBtn: document.getElementById("openCommandPaletteBtn"),
    commandPalette: document.getElementById("commandPalette"),
    closeCommandPaletteBtn: document.getElementById("closeCommandPaletteBtn"),
    commandSearch: document.getElementById("commandSearch"),
    commandItems: document.getElementById("commandItems"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    newPinInput: document.getElementById("newPinInput"),
    savePinBtn: document.getElementById("savePinBtn"),
    removePinBtn: document.getElementById("removePinBtn"),
    lockNowBtn: document.getElementById("lockNowBtn"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    importJsonInput: document.getElementById("importJsonInput"),
    lockScreen: document.getElementById("lockScreen"),
    unlockForm: document.getElementById("unlockForm"),
    unlockPinInput: document.getElementById("unlockPinInput"),
    unlockError: document.getElementById("unlockError"),
    toast: document.getElementById("toast"),
  };

  // ---------- Utilitas ----------
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.toast.classList.add("hidden"), 2600);
  }

  // Dipertahankan untuk ekspor Markdown catatan lama yang masih memiliki metadata mood.
  function getMoodObj(moodId) {
    return MOODS.find((mood) => mood.id === moodId) || null;
  }

  function countWords(text) {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function plainTextFromHTML(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return (doc.body.innerText || doc.body.textContent || "").replace(/\u00a0/g, " ").trim();
  }

  function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function legacyTextToHTML(value) {
    return escapeHTML(value).replace(/\r?\n/g, "<br>");
  }

  function fontKeyFromFace(face) {
    const value = String(face || "").toLowerCase();
    const firstFamily = value.split(",")[0].replace(/[\"']/g, "").trim();
    if (firstFamily.includes("palatino")) return "palatino";
    if (firstFamily.includes("book antiqua")) return "book-antiqua";
    if (firstFamily.includes("garamond")) return "garamond";
    if (firstFamily.includes("times new roman")) return "times";
    if (firstFamily.includes("courier")) return "courier";
    return "georgia";
  }

  function sanitizeEditorHTML(input) {
    const parsed = new DOMParser().parseFromString(String(input || ""), "text/html");

    // Chrome dapat membuat <font face> saat format font diterapkan ke teks terpilih.
    parsed.body.querySelectorAll("font").forEach((font) => {
      const span = parsed.createElement("span");
      span.setAttribute("data-font-family", fontKeyFromFace(font.getAttribute("face")));
      span.innerHTML = font.innerHTML;
      font.replaceWith(span);
    });

    const allowed = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "H2", "H3", "UL", "OL", "LI", "BLOCKQUOTE", "HR", "DIV", "SPAN", "IMG"]);
    const clean = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) return;
        if (child.nodeType !== Node.ELEMENT_NODE) { child.remove(); return; }
        const tag = child.tagName;
        if (!allowed.has(tag)) {
          clean(child);
          child.replaceWith(...child.childNodes);
          return;
        }

        const original = {};
        if (tag === "IMG") {
          original.src = child.getAttribute("src") || "";
          original.alt = child.getAttribute("alt") || "Gambar catatan";
          original.width = child.getAttribute("data-width") || "60";
          original.align = child.getAttribute("data-align") || "center";
          original.wrap = child.getAttribute("data-wrap") || "false";
        } else if (tag === "SPAN") {
          original.font = child.getAttribute("data-font-family") || "";
        }
        [...child.attributes].forEach((attr) => child.removeAttribute(attr.name));

        if (tag === "IMG") {
          if (!/^data:image\/(png|jpeg|webp);base64,/i.test(original.src)) { child.remove(); return; }
          const width = Math.max(20, Math.min(100, Number.parseInt(original.width, 10) || 60));
          const align = ["left", "center", "right"].includes(original.align) ? original.align : "center";
          const wrap = original.wrap === "true" && align !== "center";
          child.setAttribute("src", original.src);
          child.setAttribute("alt", original.alt.slice(0, 120));
          child.setAttribute("data-width", String(width));
          child.setAttribute("data-align", align);
          child.setAttribute("data-wrap", String(wrap));
          child.setAttribute("loading", "lazy");
          // Pemindahan gambar memakai Pointer Events agar mouse dan layar sentuh sama-sama didukung.
          child.setAttribute("draggable", "false");
          child.setAttribute("tabindex", "0");
          child.setAttribute("title", "Klik untuk mengatur gambar · seret untuk memindahkan");
          child.style.width = `${width}%`;
          child.style.maxWidth = "100%";
          child.style.height = "auto";
          if (wrap) {
            child.style.cssFloat = align;
            child.style.display = "inline-block";
            child.style.margin = align === "left" ? "8px 18px 12px 0" : "8px 0 12px 18px";
          } else {
            child.style.cssFloat = "none";
            child.style.display = "block";
            child.style.margin = "16px auto";
          }
        } else if (tag === "SPAN") {
          if (Object.prototype.hasOwnProperty.call(EDITOR_FONTS, original.font)) {
            child.setAttribute("data-font-family", original.font);
          }
          clean(child);
        } else {
          clean(child);
        }
      });
    };
    clean(parsed.body);
    return parsed.body.innerHTML;
  }

  function htmlToMarkdown(html) {
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
      if (node.nodeType !== Node.ELEMENT_NODE) return [...node.childNodes].map(walk).join("");
      const inner = [...node.childNodes].map(walk).join("");
      switch (node.tagName) {
        case "BR": return "\n";
        case "STRONG": case "B": return `**${inner}**`;
        case "EM": case "I": return `*${inner}*`;
        case "U": return `<u>${inner}</u>`;
        case "H2": return `\n## ${inner}\n\n`;
        case "H3": return `\n### ${inner}\n\n`;
        case "BLOCKQUOTE": return inner.split("\n").map((line) => `> ${line}`).join("\n") + "\n\n";
        case "LI": return `- ${inner}\n`;
        case "IMG": return `![${node.getAttribute("alt") || "Gambar"}](${node.getAttribute("src") || ""})`;
        case "SPAN": return inner;
        case "UL": case "OL": return inner + "\n";
        case "HR": return "\n---\n\n";
        case "P": case "DIV": return `${inner}\n\n`;
        default: return inner;
      }
    };
    return [...doc.body.childNodes].map(walk).join("").replace(/\n{3,}/g, "\n\n").trim();
  }

  function editorText() { return plainTextFromHTML(el.entryBodyInput?.innerHTML || ""); }

  function formatDateID(isoDate) {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-").map(Number);
    return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
  }

  function getActiveEntry() {
    return state.entries.find((e) => e.id === state.activeId) || null;
  }

  function persistEntries() {
    try {
      DiaryStorage.saveEntries(state.entries);
      if (el.saveStatus) el.saveStatus.textContent = "Tersimpan otomatis";
      return true;
    } catch (error) {
      console.error("Penyimpanan Diariku gagal:", error);
      if (el.saveStatus) el.saveStatus.textContent = "Penyimpanan penuh";
      showToast("Penyimpanan browser hampir penuh. Ekspor backup dan kurangi ukuran gambar.");
      return false;
    }
  }

  const ICON_SUN = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
  const ICON_MOON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  const ICON_EYE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
  const ICON_EYE_OFF = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

  function isAuthenticated() {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function showLoginScreen() {
    el.appShell.classList.add("hidden");
    el.lockScreen.classList.add("hidden");
    el.lockScreen.setAttribute("aria-hidden", "true");
    el.settingsModal.classList.add("hidden");
    el.loginScreen.classList.remove("hidden");
    el.loginScreen.setAttribute("aria-hidden", "false");
    el.loginCard.classList.add("hidden");
    el.loginCard.setAttribute("aria-hidden", "true");
    el.loginEntryBtn.classList.remove("hidden");
    el.loginPassword.value = "";
    el.loginPassword.type = "password";
    el.togglePasswordBtn.innerHTML = ICON_EYE;
    el.loginError.classList.add("hidden");
    particleController?.start();
  }

  function enterApp() {
    particleController?.stop();
    el.loginScreen.classList.add("hidden");
    el.loginScreen.setAttribute("aria-hidden", "true");
    el.appShell.classList.remove("hidden");
    switchView(state.view);
    renderAll();
    if (state.settings.pinHash) {
      lockApp();
    }
  }

  function logoutApp() {
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // abaikan jika sessionStorage dibatasi
    }
    showLoginScreen();
    showToast("Berhasil keluar");
  }

  function starIcon(filled) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
  }

  // ---------- Tema & Kunci PIN ----------
  function applyTheme(theme) {
    const normalized = theme === "paper" ? "light" : theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);
    const isDark = normalized === "dark";
    el.themeIcon.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    el.themeLabel.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    if (el.loginThemeIcon) el.loginThemeIcon.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    if (el.loginThemeLabel) el.loginThemeLabel.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    if (el.loginThemeToggleBtn) {
      el.loginThemeToggleBtn.setAttribute("aria-label", isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap");
      el.loginThemeToggleBtn.title = isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap";
    }
    state.settings.theme = normalized;
    DiaryStorage.saveSettings(state.settings);
  }

  function updatePinUI() {
    const hasPin = Boolean(state.settings.pinHash);
    el.removePinBtn.classList.toggle("hidden", !hasPin);
    el.lockNowBtn.classList.toggle("hidden", !hasPin);
  }

  function lockApp() {
    if (!state.settings.pinHash) return;
    el.unlockPinInput.value = "";
    el.unlockError.classList.add("hidden");
    el.lockScreen.classList.remove("hidden");
    el.lockScreen.setAttribute("aria-hidden", "false");
    el.unlockPinInput.focus();
  }

  // ---------- Filter & Pengurutan ----------
  function getFilteredEntries() {
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = state.entries.filter((entry) => {
      if (state.view === "favorites" && !entry.favorite) return false;
      if (state.dateFilter && entry.date !== state.dateFilter) return false;
      if (state.tagFilter && !(entry.tags || []).includes(state.tagFilter)) return false;

      if (q) {
        const hay = [
          entry.title || "",
          entry.body || "",
          ...(entry.tags || []).map((t) => "#" + t),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (state.sortBy === "oldest") return a.date.localeCompare(b.date);
      if (state.sortBy === "title") return (a.title || "").localeCompare(b.title || "");
      return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
    });

    return filtered;
  }

  // ---------- Render Sidebar & Kalender ----------
  function renderCounts() {
    el.countAll.textContent = state.entries.length;
    el.countFav.textContent = state.entries.filter((e) => e.favorite).length;
  }

  function renderTagExplorer() {
    if (!el.tagFilterList || !el.tagExplorerEmpty) return;
    el.tagFilterList.innerHTML = "";

    const counts = new Map();
    state.entries.forEach((entry) => {
      (entry.tags || []).forEach((tag) => {
        const cleanTag = String(tag).trim();
        if (cleanTag) counts.set(cleanTag, (counts.get(cleanTag) || 0) + 1);
      });
    });

    const popularTags = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
      .slice(0, 8);

    el.tagExplorerEmpty.classList.toggle("hidden", popularTags.length > 0);
    if (!popularTags.length) {
      el.tagExplorerEmpty.textContent = "Tambahkan #penanda pada catatan untuk mengelompokkan cerita.";
      return;
    }

    popularTags.forEach(([tag, count]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tag-explorer-chip" + (state.tagFilter === tag ? " active" : "");
      button.setAttribute("aria-pressed", state.tagFilter === tag ? "true" : "false");

      const name = document.createElement("span");
      name.textContent = "#" + tag;
      const total = document.createElement("small");
      total.textContent = String(count);
      button.append(name, total);

      button.addEventListener("click", () => {
        state.tagFilter = state.tagFilter === tag ? null : tag;
        state.view = "all";
        switchView("all");
        renderAll();
      });
      el.tagFilterList.appendChild(button);
    });
  }

  function renderCalendar() {
    const year = state.calendarDate.getFullYear();
    const month = state.calendarDate.getMonth();
    el.calendarMonthLabel.textContent = `${MONTH_NAMES[month]} ${year}`;

    const entryDates = new Set(state.entries.map((e) => e.date));
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = DiaryStorage.todayISO();

    el.calendarGrid.innerHTML = "";
    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement("span");
      el.calendarGrid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "calendar-day";
      btn.textContent = day;
      if (entryDates.has(iso)) btn.classList.add("has-entry");
      if (iso === today) btn.classList.add("today");
      if (iso === state.dateFilter) btn.classList.add("selected");

      btn.addEventListener("click", () => {
        state.dateFilter = state.dateFilter === iso ? null : iso;
        switchView("all");
        renderAll();
      });
      el.calendarGrid.appendChild(btn);
    }

    el.clearDateFilterBtn.classList.toggle("hidden", !state.dateFilter);
  }

  // ---------- Render Daftar Catatan ----------
  function renderFilterBanner() {
    const parts = [];
    if (state.dateFilter) parts.push(`Tanggal: ${formatDateID(state.dateFilter)}`);
    if (state.tagFilter) parts.push(`Tag: #${state.tagFilter}`);

    if (parts.length) {
      el.activeFilterText.textContent = parts.join(" · ");
      el.activeFilterBanner.classList.remove("hidden");
    } else {
      el.activeFilterBanner.classList.add("hidden");
    }
  }

  function renderEntriesList() {
    const items = getFilteredEntries();
    el.entriesList.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "muted-text";
      empty.style.textAlign = "center";
      empty.style.padding = "24px 12px";
      empty.textContent = "Belum ada catatan yang cocok.";
      el.entriesList.appendChild(empty);
      return;
    }

    items.slice(0, state.visibleEntryLimit).forEach((entry) => {
      const card = document.createElement("article");
      card.className = "entry-card" + (entry.id === state.activeId ? " active" : "");
      card.setAttribute("role", "listitem");

      const top = document.createElement("div");
      top.className = "entry-card-top";
      top.innerHTML = `
        <span>${formatDateID(entry.date)}</span>
        <span class="entry-card-markers">${entry.pinned ? "✦ " : ""}${entry.favorite ? "☆" : ""}</span>
      `;

      const title = document.createElement("h3");
      title.className = "entry-card-title";
      title.textContent = entry.title?.trim() || "Tanpa Judul";

      const preview = document.createElement("p");
      preview.className = "entry-card-preview";
      preview.textContent = entry.body?.trim() || "Belum ada isi catatan...";

      card.append(top, title, preview);

      if (entry.tags && entry.tags.length) {
        const tagsWrap = document.createElement("div");
        tagsWrap.className = "entry-card-tags";
        entry.tags.slice(0, 4).forEach((tag) => {
          const pill = document.createElement("span");
          pill.className = "tag-pill";
          pill.textContent = "#" + tag;
          pill.addEventListener("click", (ev) => {
            ev.stopPropagation();
            state.tagFilter = state.tagFilter === tag ? null : tag;
            renderAll();
          });
          tagsWrap.appendChild(pill);
        });
        card.appendChild(tagsWrap);
      }

      card.addEventListener("click", () => {
        state.activeId = entry.id;
        switchView(state.view === "stats" ? "all" : state.view);
        renderAll();
      });

      el.entriesList.appendChild(card);
    });
    if (items.length > state.visibleEntryLimit) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "btn btn-ghost btn-sm entries-load-more";
      more.textContent = `Tampilkan ${Math.min(80, items.length - state.visibleEntryLimit)} catatan lainnya`;
      more.addEventListener("click", () => { state.visibleEntryLimit += 80; renderEntriesList(); });
      el.entriesList.appendChild(more);
    }
  }

  // ---------- Render Editor ----------
  function renderEntryTags(entry) {
    el.entryTagsContainer.innerHTML = "";
    (entry.tags || []).forEach((tag) => {
      const span = document.createElement("span");
      span.className = "tag-removable";
      span.textContent = "#" + tag + " ";

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", `Hapus tag ${tag}`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        entry.tags = entry.tags.filter((t) => t !== tag);
        entry.updatedAt = new Date().toISOString();
        persistEntries();
        renderAll();
      });

      span.appendChild(removeBtn);
      el.entryTagsContainer.appendChild(span);
    });
  }

  function updateWordCounter(text) {
    const words = countWords(text);
    const chars = text.length;
    const minutes = words ? Math.max(1, Math.ceil(words / 200)) : 0;
    el.wordCountLabel.textContent = `${words} kata · ${chars} karakter`;
    el.readingTimeLabel.textContent = `~${minutes} menit baca`;
  }

  function renderEditor() {
    const entry = getActiveEntry();
    if (!entry) {
      el.emptyEditorState.classList.remove("hidden");
      el.editorContainer.classList.add("hidden");
      return;
    }

    el.emptyEditorState.classList.add("hidden");
    el.editorContainer.classList.remove("hidden");
    if (lastRenderedEntryId !== entry.id) {
      lastRenderedEntryId = entry.id;
      lastEditorRange = null;
      draggedEditorImage = null;
    }

    el.entryDateInput.value = entry.date || DiaryStorage.todayISO();
    el.entryTitleInput.value = entry.title || "";
    const nextHTML = entry.bodyHTML ? sanitizeEditorHTML(entry.bodyHTML) : legacyTextToHTML(entry.body || "");
    if (el.entryBodyInput.innerHTML !== nextHTML) el.entryBodyInput.innerHTML = nextHTML;
    const defaultFont = Object.prototype.hasOwnProperty.call(EDITOR_FONTS, entry.fontFamily) ? entry.fontFamily : "georgia";
    el.entryBodyInput.dataset.defaultFont = defaultFont;
    el.editorFontSelect.value = defaultFont;
    selectedEditorImage = null;
    el.imageEditTools?.classList.add("hidden");
    el.pinEntryBtn.classList.toggle("active", Boolean(entry.pinned));
    el.favEntryBtn.classList.toggle("active", Boolean(entry.favorite));
    el.favEntryBtn.innerHTML = starIcon(Boolean(entry.favorite));

    renderEntryTags(entry);
    updateWordCounter(entry.body || "");
  }

  // ---------- Statistik & Streak ----------
  function computeStreak() {
    const dates = Array.from(new Set(state.entries.map((e) => e.date))).sort().reverse();
    if (!dates.length) return 0;

    let streak = 0;
    let cursor = new Date(DiaryStorage.todayISO() + "T00:00:00");

    // Jika hari ini belum menulis, cek mulai kemarin
    if (!dates.includes(DiaryStorage.todayISO())) {
      cursor.setDate(cursor.getDate() - 1);
    }

    const dateSet = new Set(dates);
    while (true) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      if (!dateSet.has(iso)) break;
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderStats() {
    const totalEntries = state.entries.length;
    const totalWords = state.entries.reduce((sum, entry) => sum + countWords(entry.body || ""), 0);
    const tagCounts = new Map();

    state.entries.forEach((entry) => {
      (entry.tags || []).forEach((tag) => {
        const cleanTag = String(tag).trim();
        if (cleanTag) tagCounts.set(cleanTag, (tagCounts.get(cleanTag) || 0) + 1);
      });
    });

    const rankedTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"));
    const topTag = rankedTags[0]?.[0] ? `#${rankedTags[0][0]}` : "—";

    el.statTotalEntries.textContent = totalEntries;
    el.statTotalWords.textContent = totalWords.toLocaleString("id-ID");
    el.statStreak.textContent = `${computeStreak()} hari`;
    el.statTopTag.textContent = topTag;

    el.tagOverview.innerHTML = "";
    if (!rankedTags.length) {
      const empty = document.createElement("p");
      empty.className = "muted-text";
      empty.textContent = "Belum ada penanda. Tambahkan tag pada catatan untuk melihat topik yang sering muncul.";
      el.tagOverview.appendChild(empty);
      return;
    }

    const maxCount = rankedTags[0][1];
    rankedTags.slice(0, 7).forEach(([tag, count]) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "topic-row";
      row.setAttribute("aria-label", `Tampilkan catatan dengan tag ${tag}, ${count} catatan`);

      const label = document.createElement("span");
      label.className = "topic-row-label";
      label.textContent = "#" + tag;
      const track = document.createElement("span");
      track.className = "topic-track";
      const fill = document.createElement("span");
      fill.className = "topic-fill";
      fill.style.width = `${Math.max(8, (count / maxCount) * 100)}%`;
      track.appendChild(fill);
      const amount = document.createElement("small");
      amount.textContent = `${count} catatan`;
      row.append(label, track, amount);

      row.addEventListener("click", () => {
        state.tagFilter = tag;
        state.view = "all";
        switchView("all");
        renderAll();
      });
      el.tagOverview.appendChild(row);
    });
  }

  // ---------- Navigasi View & Aksi CRUD ----------
  function switchView(viewName) {
    state.view = viewName;
    el.navItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.view === viewName);
    });

    const isHome = viewName === "home";
    const isStats = viewName === "stats";
    const isMemories = viewName === "memories";
    const isFavorites = viewName === "favorites";
    if (isHome || isMemories) el.appShell.classList.remove("focus-mode");
    el.appShell.classList.toggle("dashboard-active", isHome);
    el.appShell.classList.toggle("content-view-active", !isHome);
    el.appShell.classList.toggle("stats-active", isStats || isMemories);
    el.dashboardView.classList.toggle("hidden", !isHome);
    el.entriesPane.classList.toggle("hidden", isHome || isStats || isMemories);
    el.mainPane.classList.toggle("hidden", isHome);
    el.editorView.classList.toggle("hidden", isStats || isMemories);
    el.statsView.classList.toggle("hidden", !isStats);
    el.memoriesView.classList.toggle("hidden", !isMemories);
    if (el.collectionTitle) {
      el.collectionTitle.textContent = isFavorites ? "Cerita Favorit" : "Semua Catatan";
      el.collectionSubtitle.textContent = isFavorites
        ? "Halaman-halaman yang ingin kamu simpan lebih dekat."
        : "Jelajahi kembali setiap kisah yang pernah kamu tulis.";
      const count = isFavorites ? state.entries.filter((entry) => entry.favorite).length : state.entries.length;
      el.collectionCount.textContent = `${count} ${count === 1 ? "cerita" : "cerita"}`;
    }
    if (isStats) renderStats();
    if (isHome) renderDashboard();
    if (isMemories) renderMemories();
  }

  function renderDashboard() {
    if (!el.dashboardView) return;
    const entries = [...state.entries].sort((a, b) => {
      const da = new Date(a.updatedAt || a.createdAt || a.date || 0).getTime();
      const db = new Date(b.updatedAt || b.createdAt || b.date || 0).getTime();
      return db - da;
    });
    const latest = entries[0];
    if (latest) {
      el.dashboardLatestTitle.textContent = latest.title?.trim() || "Catatan tanpa judul";
      const plainBody = String(latest.body || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      el.dashboardLatestExcerpt.textContent = plainBody.slice(0, 150) || "Catatan ini masih menunggu untuk diisi dengan ceritamu.";
      el.dashboardLatestDate.textContent = `✧ ${formatDateID(latest.date) || "Tanggal tidak tersedia"}`;
      const firstTag = Array.isArray(latest.tags) ? latest.tags[0] : "";
      el.dashboardLatestTag.textContent = firstTag ? `#${firstTag}` : (latest.favorite ? "Favorit" : "Kenangan");
      el.dashboardLatestEntry.classList.remove("is-empty");
      el.dashboardEmptyHint.classList.add("hidden");
    } else {
      el.dashboardLatestTitle.textContent = "Belum ada cerita";
      el.dashboardLatestExcerpt.textContent = "Mulailah menulis sesuatu yang ingin kamu simpan. Setiap cerita punya tempat untuk pulang.";
      el.dashboardLatestDate.textContent = "✧ Hari ini";
      el.dashboardLatestTag.textContent = "Catatan pertama";
      el.dashboardLatestEntry.classList.add("is-empty");
      el.dashboardEmptyHint.classList.remove("hidden");
    }

    const counts = new Map();
    state.entries.forEach((entry) => (entry.tags || []).forEach((tag) => {
      const key = String(tag).trim();
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    }));
    const popular = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    el.dashboardPopularTags.innerHTML = "";
    if (popular.length) {
      popular.forEach(([tag, count]) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "dashboard-tag";
        chip.textContent = tag;
        chip.title = `${count} catatan`;
        chip.addEventListener("click", () => {
          state.tagFilter = tag;
          state.view = "all";
          switchView("all");
          renderAll();
        });
        el.dashboardPopularTags.appendChild(chip);
      });
      el.dashboardTagHint.textContent = "Pilih penanda untuk menjelajahi cerita terkait.";
    } else {
      ["Refleksi", "Mimpi", "Kehidupan"].forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "dashboard-tag dashboard-tag-sample";
        chip.textContent = tag;
        el.dashboardPopularTags.appendChild(chip);
      });
      el.dashboardTagHint.textContent = "Tag yang kamu tambahkan pada catatan akan muncul di sini.";
    }
    el.dashboardThemeIcon.textContent = state.settings.theme === "dark" ? "☼" : "☾";
  }

  function createEntry() {
    const newEntry = {
      id: DiaryStorage.generateId(),
      date: state.dateFilter || DiaryStorage.todayISO(),
      title: "",
      body: "",
      bodyHTML: "",
      fontFamily: "georgia",
      mood: null,
      tags: [],
      favorite: state.view === "favorites",
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.entries.unshift(newEntry);
    state.activeId = newEntry.id;
    persistEntries();
    switchView("all");
    renderAll();
    el.entryTitleInput.focus();
  }

  function scheduleSave(updater) {
    const entry = getActiveEntry();
    if (!entry) return;
    updater(entry);
    entry.updatedAt = new Date().toISOString();
    el.saveStatus.textContent = "Menyimpan...";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistEntries();
      renderCounts();
      renderCalendar();
      renderEntriesList();
    }, 300);
  }

  function deleteActiveEntry() {
    const entry = getActiveEntry();
    if (!entry) return;
    const title = entry.title?.trim() || "catatan ini";
    if (!confirm(`Yakin ingin menghapus "${title}"?`)) return;

    state.entries = state.entries.filter((e) => e.id !== entry.id);
    state.activeId = state.entries[0]?.id || null;
    persistEntries();
    renderAll();
    showToast("Catatan dihapus");
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function renderAll() {
    if (!state.activeId && state.entries.length) {
      state.activeId = state.entries[0].id;
    }
    renderCounts();
    renderTagExplorer();
    renderCalendar();
    renderFilterBanner();
    renderEntriesList();
    renderEditor();
    if (state.view === "all" || state.view === "favorites") {
      const visibleCount = getFilteredEntries().length;
      if (el.collectionCount) el.collectionCount.textContent = `${visibleCount} cerita`;
    }
    if (state.view === "stats") renderStats();
    if (state.view === "home") renderDashboard();
    if (state.view === "memories") renderMemories();
  }

  // ---------- Aksi Cepat & Mode Fokus ----------
  function setFocusMode(enabled) {
    const isActive = Boolean(enabled);
    el.appShell.classList.toggle("focus-mode", isActive);
    el.focusModeBtn?.classList.toggle("active", isActive);
    el.focusModeBtn?.setAttribute("aria-pressed", isActive ? "true" : "false");
    el.focusModeBtn?.setAttribute("aria-label", isActive ? "Keluar dari mode fokus" : "Aktifkan mode fokus");
    el.focusModeBtn.title = isActive ? "Keluar dari mode fokus (Ctrl/Cmd + Shift + F)" : "Mode fokus (Ctrl/Cmd + Shift + F)";
    if (isActive) showToast("Mode fokus aktif");
    else showToast("Mode fokus ditutup");
  }

  function openCommandPalette() {
    el.commandPalette.classList.remove("hidden");
    el.commandPalette.setAttribute("aria-hidden", "false");
    el.commandSearch.value = "";
    filterCommandItems("");
    window.setTimeout(() => el.commandSearch.focus(), 40);
  }

  function closeCommandPalette() {
    el.commandPalette.classList.add("hidden");
    el.commandPalette.setAttribute("aria-hidden", "true");
    el.openCommandPaletteBtn?.focus();
  }

  function filterCommandItems(query) {
    const term = String(query || "").trim().toLowerCase();
    el.commandItems.querySelectorAll(".command-item").forEach((item) => {
      const haystack = `${item.dataset.label || ""} ${item.textContent || ""}`.toLowerCase();
      item.classList.toggle("hidden", Boolean(term) && !haystack.includes(term));
    });
  }

  function runCommand(command) {
    closeCommandPalette();
    switch (command) {
      case "new":
        createEntry();
        break;
      case "focus":
        setFocusMode(!el.appShell.classList.contains("focus-mode"));
        break;
      case "theme":
        applyTheme(state.settings.theme === "dark" ? "light" : "dark");
        showToast(state.settings.theme === "dark" ? "Tema malam diaktifkan" : "Tema kertas diaktifkan");
        break;
      case "favorites":
        switchView("favorites");
        renderAll();
        break;
      case "stats":
        switchView("stats");
        renderStats();
        break;
      case "memories":
        switchView("memories");
        renderMemories();
        break;
      case "search":
        switchView("all");
        el.searchInput.focus();
        el.searchInput.select();
        break;
      case "settings":
        updatePinUI();
        el.settingsModal.classList.remove("hidden");
        break;
      default:
        break;
    }
  }

  function rememberEditorSelection() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (el.entryBodyInput.contains(range.startContainer) && el.entryBodyInput.contains(range.endContainer)) {
      lastEditorRange = range.cloneRange();
    }
  }

  function restoreEditorSelection() {
    if (!lastEditorRange || !el.entryBodyInput.contains(lastEditorRange.startContainer) || !el.entryBodyInput.contains(lastEditorRange.endContainer)) return false;
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(lastEditorRange);
    el.entryBodyInput.focus();
    return true;
  }

  function syncEditorContent() {
    const currentImages = [...el.entryBodyInput.querySelectorAll("img")];
    const selectedImageIndex = selectedEditorImage ? currentImages.indexOf(selectedEditorImage) : -1;
    const safeHTML = sanitizeEditorHTML(el.entryBodyInput.innerHTML);
    if (safeHTML !== el.entryBodyInput.innerHTML) {
      el.entryBodyInput.innerHTML = safeHTML;
      if (selectedImageIndex >= 0) setSelectedEditorImage(el.entryBodyInput.querySelectorAll("img")[selectedImageIndex] || null);
      else if (selectedEditorImage) setSelectedEditorImage(null);
    }
    const plain = editorText();
    updateWordCounter(plain);
    scheduleSave((entry) => {
      entry.bodyHTML = safeHTML;
      entry.body = plain;
    });
  }

  function setSelectedEditorImage(image) {
    selectedEditorImage = image && el.entryBodyInput.contains(image) ? image : null;
    if (!selectedEditorImage) {
      el.imageEditTools?.classList.add("hidden");
      return;
    }
    el.imageEditTools?.classList.remove("hidden");
    el.imageSizeRange.value = selectedEditorImage.dataset.width || "60";
    el.imageSizeValue.value = `${el.imageSizeRange.value}%`;
    el.imageAlignSelect.value = selectedEditorImage.dataset.align || "center";
    const wrap = selectedEditorImage.dataset.wrap === "true";
    el.imageWrapBtn.textContent = wrap ? "Teks di samping: aktif" : "Teks di samping: mati";
    el.imageWrapBtn.title = selectedEditorImage.dataset.align === "center" ? "Pilih posisi Kiri atau Kanan untuk mengalirkan teks di samping gambar" : "Izinkan teks mengalir di samping gambar";
    el.imageWrapBtn.setAttribute("aria-pressed", String(wrap));
  }

  function updateSelectedImageSettings() {
    if (!selectedEditorImage || !el.entryBodyInput.contains(selectedEditorImage)) return;
    const images = [...el.entryBodyInput.querySelectorAll("img")];
    const imageIndex = images.indexOf(selectedEditorImage);
    if (imageIndex < 0) return;
    selectedEditorImage.dataset.width = String(Number(el.imageSizeRange.value));
    selectedEditorImage.dataset.align = el.imageAlignSelect.value;
    selectedEditorImage.dataset.wrap = String(el.imageWrapBtn.getAttribute("aria-pressed") === "true");
    syncEditorContent();
    selectedEditorImage = el.entryBodyInput.querySelectorAll("img")[imageIndex] || null;
    if (selectedEditorImage) setSelectedEditorImage(selectedEditorImage);
  }

  function insertImageAtEditorCaret(dataURL) {
    const editor = el.entryBodyInput;
    let range = null;
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editor.contains(selection.getRangeAt(0).startContainer)) {
      range = selection.getRangeAt(0).cloneRange();
    } else if (lastEditorRange && editor.contains(lastEditorRange.startContainer)) {
      range = lastEditorRange.cloneRange();
    }
    if (!range) {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }
    // Jika pengguna sedang menyorot teks, sisipkan setelah sorotan, jangan menghapus tulisan.
    if (!range.collapsed) range.collapse(false);
    else range.collapse(true);
    const image = document.createElement("img");
    image.src = dataURL;
    image.alt = "Gambar catatan";
    image.dataset.width = "60";
    image.dataset.align = "center";
    image.dataset.wrap = "false";
    image.draggable = true;
    image.tabIndex = 0;
    range.insertNode(image);
    const after = document.createRange();
    after.setStartAfter(image);
    after.collapse(true);
    selection.removeAllRanges();
    selection.addRange(after);
    lastEditorRange = after.cloneRange();
    editor.focus();
    syncEditorContent();
    const imgs = editor.querySelectorAll("img");
    setSelectedEditorImage(imgs[imgs.length - 1] || null);
  }

  function wrapSelectedTextWithFont(range, fontKey) {
    const walker = document.createTreeWalker(el.entryBodyInput, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      try { if (range.intersectsNode(node)) nodes.push(node); } catch (_) { /* node may have been detached */ }
    }
    const wrappers = [];
    for (let i = nodes.length - 1; i >= 0; i--) {
      const textNode = nodes[i];
      let start = textNode === range.startContainer ? range.startOffset : 0;
      let end = textNode === range.endContainer ? range.endOffset : textNode.length;
      start = Math.max(0, Math.min(start, textNode.length));
      end = Math.max(start, Math.min(end, textNode.length));
      if (end <= start || !textNode.parentNode) continue;
      if (end < textNode.length) textNode.splitText(end);
      const selectedNode = start > 0 ? textNode.splitText(start) : textNode;
      const span = document.createElement("span");
      span.dataset.fontFamily = fontKey;
      selectedNode.parentNode.insertBefore(span, selectedNode);
      span.appendChild(selectedNode);
      wrappers.unshift(span);
    }
    return wrappers;
  }

  function applyEditorFont(fontKey) {
    if (!Object.prototype.hasOwnProperty.call(EDITOR_FONTS, fontKey)) return;
    restoreEditorSelection();
    const selection = window.getSelection();
    const hasTextSelection = selection && selection.rangeCount && !selection.isCollapsed &&
      el.entryBodyInput.contains(selection.getRangeAt(0).startContainer) &&
      el.entryBodyInput.contains(selection.getRangeAt(0).endContainer);
    if (hasTextSelection) {
      // Bungkus node teks yang disorot secara langsung agar format stabil dan tidak bergantung pada execCommand.
      const range = selection.getRangeAt(0).cloneRange();
      const wrappers = wrapSelectedTextWithFont(range, fontKey);
      syncEditorContent();
      el.entryBodyInput.focus();
      const caret = document.createRange();
      const lastWrapper = wrappers[wrappers.length - 1];
      if (lastWrapper && el.entryBodyInput.contains(lastWrapper)) caret.setStartAfter(lastWrapper);
      else { caret.selectNodeContents(el.entryBodyInput); caret.collapse(false); }
      caret.collapse(true);
      selection.removeAllRanges(); selection.addRange(caret);
      lastEditorRange = caret.cloneRange();
    } else {
      // Tanpa sorotan, pilihan menjadi font dasar seluruh area tulisan pada catatan ini.
      el.entryBodyInput.dataset.defaultFont = fontKey;
      scheduleSave((entry) => { entry.fontFamily = fontKey; });
    }
    el.editorFontSelect.value = fontKey;
  }

  function getCaretRangeAtPoint(x, y) {
    if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y);
    if (document.caretPositionFromPoint) {
      const position = document.caretPositionFromPoint(x, y);
      if (position) {
        const range = document.createRange();
        range.setStart(position.offsetNode, position.offset);
        range.collapse(true);
        return range;
      }
    }
    return null;
  }

  function compressImageForDiary(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
          const maxSide = 1100;
          const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d", { alpha: false });
          context.fillStyle = "#ffffff"; context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          let quality = 0.62, output = canvas.toDataURL("image/webp", quality);
          while (output.length > 300000 && quality > 0.38) { quality -= 0.06; output = canvas.toDataURL("image/webp", quality); }
          if (output.length > 380000) reject(new Error("Image remains too large")); else resolve(output);
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderMemories() {
    drawConstellation();
    renderCapsules();
  }

  function drawConstellation() {
    const canvas = el.constellationCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width || 720), height = Math.max(250, rect.height || 360);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height);
    const entries = [...state.entries].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
    const stars = [];
    const rand = (seed) => { let x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };
    // Static deterministic stars: no animation loop, so the constellation costs almost nothing.
    for (let i=0;i<Math.min(90, Math.max(30, entries.length*3));i++) {
      const x=rand(i+2)*width, y=rand(i+83)*height;
      ctx.fillStyle = "rgba(199,190,230,.25)"; ctx.beginPath(); ctx.arc(x,y,0.7+rand(i+121)*1.1,0,Math.PI*2); ctx.fill();
    }
    entries.forEach((entry,index)=>{
      const angle = index * 2.399963;
      const ring = 0.16 + 0.33 * Math.sqrt((index+1)/Math.max(1,entries.length));
      const x = width/2 + Math.cos(angle)*width*ring;
      const y = height/2 + Math.sin(angle)*height*ring*0.66;
      const star = {x,y,entry}; stars.push(star);
      if (index>0) {
        const prev=stars[index-1]; ctx.strokeStyle="rgba(202,177,227,.19)"; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(prev.x,prev.y); ctx.lineTo(x,y); ctx.stroke();
      }
      const glow=ctx.createRadialGradient(x,y,1,x,y,13); glow.addColorStop(0,"rgba(255,226,180,.75)"); glow.addColorStop(1,"rgba(171,142,255,0)");
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(x,y,13,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=entry.favorite?"#ffe0aa":"#d9c9ff"; ctx.beginPath(); ctx.arc(x,y,entry.favorite?4.1:3,0,Math.PI*2); ctx.fill();
    });
    canvas._stars=stars;
    el.constellationCount.textContent=`${entries.length} bintang`;
    el.constellationEmpty.classList.toggle("hidden", entries.length>0);
  }

  function renderCapsules() {
    if (!el.capsuleList) return;
    const capsules = Array.isArray(state.settings.timeCapsules) ? state.settings.timeCapsules : [];
    el.capsuleList.innerHTML = "";
    if (!capsules.length) { const empty=document.createElement("p"); empty.className="capsule-empty"; empty.textContent="Belum ada surat yang disegel. Surat pertamamu bisa dimulai di atas."; el.capsuleList.appendChild(empty); return; }
    capsules.forEach((capsule)=>{
      const card=document.createElement("article"); card.className="capsule-card";
      const heading=document.createElement("div"); heading.className="capsule-card-heading";
      const title=document.createElement("h4"); title.textContent=capsule.title;
      const date=document.createElement("span"); date.textContent=`Dibuka ${formatDateID(capsule.unlockDate)}`;
      heading.append(title,date); card.appendChild(heading);
      const ready=capsule.unlockDate<=DiaryStorage.todayISO();
      const status=document.createElement("p"); status.className="capsule-status"; status.textContent=ready?"✦ Waktunya tiba — surat dapat dibuka":"✧ Masih tersegel"; card.appendChild(status);
      if (ready) {
        const reveal=document.createElement("button"); reveal.type="button"; reveal.className="btn btn-ghost btn-sm"; reveal.textContent=capsule.opened?"Tampilkan surat":"Buka surat";
        const content=document.createElement("p"); content.className="capsule-message hidden"; content.textContent=capsule.message;
        reveal.addEventListener("click",()=>{ content.classList.toggle("hidden"); capsule.opened=true; DiaryStorage.saveSettings(state.settings); reveal.textContent=content.classList.contains("hidden")?"Tampilkan surat":"Tutup surat"; });
        card.append(reveal,content);
      }
      el.capsuleList.appendChild(card);
    });
  }

  // ---------- Event Listeners ----------
  function bindEvents() {
    el.loginEntryBtn.addEventListener("click", () => {
      el.loginEntryBtn.classList.add("hidden");
      el.loginCard.classList.remove("hidden");
      el.loginCard.setAttribute("aria-hidden", "false");
      window.setTimeout(() => el.loginUsername.focus(), 120);
    });

    el.closeLoginBtn.addEventListener("click", () => {
      el.loginCard.classList.add("hidden");
      el.loginCard.setAttribute("aria-hidden", "true");
      el.loginEntryBtn.classList.remove("hidden");
      el.loginError.classList.add("hidden");
      el.loginPassword.value = "";
      el.loginEntryBtn.focus();
    });

    el.loginThemeToggleBtn.addEventListener("click", () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
    });

    el.focusModeBtn.addEventListener("click", () => {
      setFocusMode(!el.appShell.classList.contains("focus-mode"));
    });

    el.openCommandPaletteBtn.addEventListener("click", openCommandPalette);
    el.closeCommandPaletteBtn.addEventListener("click", closeCommandPalette);
    el.commandPalette.addEventListener("click", (event) => {
      if (event.target === el.commandPalette) closeCommandPalette();
    });
    el.commandSearch.addEventListener("input", (event) => filterCommandItems(event.target.value));
    el.commandItems.addEventListener("click", (event) => {
      const item = event.target.closest("[data-command]");
      if (item) runCommand(item.dataset.command);
    });

    el.loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = el.loginUsername.value.trim();
      const password = el.loginPassword.value;
      if (username === AUTH_USER && password === AUTH_PASS) {
        try {
          sessionStorage.setItem(AUTH_SESSION_KEY, "1");
        } catch {
          // abaikan jika sessionStorage dibatasi
        }
        el.loginError.classList.add("hidden");
        enterApp();
        showToast(`Selamat datang, ${AUTH_USER}`);
      } else {
        el.loginError.classList.remove("hidden");
        el.loginCard.classList.remove("shake");
        void el.loginCard.offsetWidth;
        el.loginCard.classList.add("shake");
        el.loginPassword.value = "";
        el.loginPassword.focus();
      }
    });

    el.togglePasswordBtn.addEventListener("click", () => {
      const show = el.loginPassword.type === "password";
      el.loginPassword.type = show ? "text" : "password";
      el.togglePasswordBtn.innerHTML = show ? ICON_EYE_OFF : ICON_EYE;
      el.togglePasswordBtn.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
    });

    el.logoutBtn.addEventListener("click", logoutApp);

    el.openSidebarBtn.addEventListener("click", () => el.sidebar.classList.add("open"));
    el.closeSidebarBtn.addEventListener("click", () => el.sidebar.classList.remove("open"));

    el.dashboardSearchBtn.addEventListener("click", openCommandPalette);
    el.dashboardSearchBtn.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openCommandPalette(); }
    });
    el.dashboardThemeBtn.addEventListener("click", () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
      renderDashboard();
    });
    el.dashboardSettingsBtn.addEventListener("click", () => {
      updatePinUI();
      el.settingsModal.classList.remove("hidden");
    });
    el.dashboardSeeAllBtn.addEventListener("click", () => {
      state.searchQuery = ""; state.tagFilter = null; state.dateFilter = null;
      el.searchInput.value = ""; switchView("all"); renderAll();
    });
    el.dashboardLatestEntry.addEventListener("click", () => {
      const latest = [...state.entries].sort((a, b) => new Date(b.updatedAt || b.createdAt || b.date || 0) - new Date(a.updatedAt || a.createdAt || a.date || 0))[0];
      if (!latest) { createEntry(); return; }
      state.activeId = latest.id; switchView("all"); renderAll();
    });
    el.dashboardNewEntryBtn.addEventListener("click", createEntry);
    el.dashboardView.querySelectorAll("[data-dashboard-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.dashboardAction;
        if (action === "command") openCommandPalette();
        if (action === "focus") { switchView("all"); setFocusMode(true); }
        if (action === "search") { switchView("all"); el.searchInput.focus(); }
        if (action === "theme") { applyTheme(state.settings.theme === "dark" ? "light" : "dark"); renderDashboard(); }
        if (action === "favorites") { switchView("favorites"); renderEntriesList(); }
      });
    });

    el.newEntryBtn.addEventListener("click", createEntry);
    el.emptyNewBtn.addEventListener("click", createEntry);

    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchView(btn.dataset.view);
        renderEntriesList();
        el.sidebar.classList.remove("open");
      });
    });

    el.backToEditorBtn.addEventListener("click", () => switchView("all"));

    el.prevMonthBtn.addEventListener("click", () => {
      state.calendarDate.setMonth(state.calendarDate.getMonth() - 1);
      renderCalendar();
    });

    el.nextMonthBtn.addEventListener("click", () => {
      state.calendarDate.setMonth(state.calendarDate.getMonth() + 1);
      renderCalendar();
    });

    el.clearDateFilterBtn.addEventListener("click", () => {
      state.dateFilter = null;
      renderAll();
    });

    el.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderEntriesList();
    });

    el.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderEntriesList();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.dateFilter = null;
      state.tagFilter = null;
      state.searchQuery = "";
      el.searchInput.value = "";
      renderAll();
    });

    el.entryDateInput.addEventListener("change", (e) => {
      scheduleSave((entry) => {
        entry.date = e.target.value || DiaryStorage.todayISO();
      });
    });

    el.entryTitleInput.addEventListener("input", (e) => {
      scheduleSave((entry) => {
        entry.title = e.target.value;
      });
    });

    el.entryBodyInput.addEventListener("input", () => {
      syncEditorContent();
      rememberEditorSelection();
    });
    document.addEventListener("selectionchange", rememberEditorSelection);

    document.querySelectorAll("[data-editor-command]").forEach((button) => {
      button.addEventListener("mousedown", (event) => event.preventDefault());
      button.addEventListener("click", () => {
        el.entryBodyInput.focus();
        const command = button.dataset.editorCommand;
        if (command === "formatBlock") document.execCommand("formatBlock", false, button.dataset.format || "blockquote");
        else document.execCommand(command, false, null);
        el.entryBodyInput.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    el.blockFormatSelect.addEventListener("change", () => {
      el.entryBodyInput.focus();
      document.execCommand("formatBlock", false, `<${el.blockFormatSelect.value.toLowerCase()}>`);
      el.entryBodyInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    el.listStyleSelect.addEventListener("change", () => {
      const command = el.listStyleSelect.value;
      if (!command) return;
      restoreEditorSelection();
      el.entryBodyInput.focus();
      document.execCommand(command, false, null);
      el.entryBodyInput.dispatchEvent(new Event("input", { bubbles: true }));
      el.listStyleSelect.value = "";
    });
    el.insertChapterRuleBtn.addEventListener("click", () => {
      el.entryBodyInput.focus();
      document.execCommand("insertHTML", false, "<hr><p><br></p>");
      el.entryBodyInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    el.editorFontSelect.addEventListener("mousedown", rememberEditorSelection);
    el.editorFontSelect.addEventListener("change", (event) => applyEditorFont(event.target.value));

    el.insertImageBtn.addEventListener("mousedown", rememberEditorSelection);
    el.insertImageBtn.addEventListener("click", () => el.editorImageInput.click());
    el.editorImageInput.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file || !file.type.startsWith("image/")) return;
      if (file.size > 8 * 1024 * 1024) { showToast("Pilih gambar maksimal 8 MB sebelum kompresi."); return; }
      try {
        const dataURL = await compressImageForDiary(file);
        const currentImages = el.entryBodyInput.querySelectorAll("img").length;
        if (currentImages >= 2) { showToast("Maksimal 2 gambar per catatan agar penyimpanan tetap ringan."); return; }
        insertImageAtEditorCaret(dataURL);
        showToast("Gambar ditambahkan. Pilih gambar untuk mengatur ukuran dan posisinya.");
      } catch (error) { console.error(error); showToast("Gambar tidak dapat diproses."); }
    });

    el.entryBodyInput.addEventListener("click", (event) => {
      const image = event.target.closest("img");
      if (image && el.entryBodyInput.contains(image)) setSelectedEditorImage(image);
      else if (!event.target.closest("#imageEditTools")) setSelectedEditorImage(null);
    });

    el.imageSizeRange.addEventListener("input", () => {
      el.imageSizeValue.value = `${el.imageSizeRange.value}%`;
    });
    el.imageSizeRange.addEventListener("change", updateSelectedImageSettings);
    el.imageAlignSelect.addEventListener("change", updateSelectedImageSettings);
    el.imageWrapBtn.addEventListener("click", () => {
      const isWrapped = el.imageWrapBtn.getAttribute("aria-pressed") === "true";
      // Aktifkan aliran teks dengan posisi kiri sebagai pilihan awal yang paling jelas.
      if (!isWrapped && el.imageAlignSelect.value === "center") el.imageAlignSelect.value = "left";
      el.imageWrapBtn.setAttribute("aria-pressed", String(!isWrapped));
      el.imageWrapBtn.textContent = !isWrapped ? "Teks di samping: aktif" : "Teks di samping: mati";
      updateSelectedImageSettings();
    });
    el.removeEditorImageBtn.addEventListener("click", () => {
      if (!selectedEditorImage || !el.entryBodyInput.contains(selectedEditorImage)) return;
      const parent = selectedEditorImage.parentElement;
      selectedEditorImage.remove();
      if (parent && parent.tagName === "P" && !parent.textContent.trim() && !parent.querySelector("img")) parent.remove();
      setSelectedEditorImage(null);
      syncEditorContent();
      showToast("Gambar dihapus dari catatan");
    });

    // Pointer-based image move: mendukung mouse, stylus, dan sentuhan pada HP.
    let imagePointerDrag = null;

    el.entryBodyInput.addEventListener("pointerdown", (event) => {
      const image = event.target.closest?.("img");
      if (!image || !el.entryBodyInput.contains(image) || event.button > 0) return;
      setSelectedEditorImage(image);
      imagePointerDrag = {
        image,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        preview: null,
      };
      try { image.setPointerCapture(event.pointerId); } catch (_) { /* capture tidak tersedia di semua browser */ }
      event.preventDefault();
    });

    document.addEventListener("pointermove", (event) => {
      if (!imagePointerDrag || event.pointerId !== imagePointerDrag.pointerId) return;
      const drag = imagePointerDrag;
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (!drag.dragging && distance < 7) return;

      if (!drag.dragging) {
        drag.dragging = true;
        drag.preview = drag.image.cloneNode(true);
        drag.preview.removeAttribute("id");
        drag.preview.classList.add("image-drag-preview");
        drag.preview.style.position = "fixed";
        drag.preview.style.zIndex = "99999";
        drag.preview.style.pointerEvents = "none";
        drag.preview.style.width = `${Math.min(220, drag.image.getBoundingClientRect().width)}px`;
        drag.preview.style.maxHeight = "150px";
        drag.preview.style.objectFit = "contain";
        drag.preview.style.opacity = ".88";
        document.body.appendChild(drag.preview);
        drag.image.classList.add("is-being-dragged");
      }
      if (drag.preview) {
        drag.preview.style.left = `${event.clientX + 12}px`;
        drag.preview.style.top = `${event.clientY + 12}px`;
      }
      event.preventDefault();
    }, { passive: false });

    function finishImagePointerDrag(event, shouldMove) {
      if (!imagePointerDrag || event.pointerId !== imagePointerDrag.pointerId) return;
      const drag = imagePointerDrag;
      imagePointerDrag = null;
      drag.preview?.remove();
      drag.image.classList.remove("is-being-dragged");
      try { if (drag.image.hasPointerCapture(event.pointerId)) drag.image.releasePointerCapture(event.pointerId); } catch (_) { /* no-op */ }

      if (!shouldMove || !drag.dragging) return;
      let range = getCaretRangeAtPoint(event.clientX, event.clientY);
      if (!range || !el.entryBodyInput.contains(range.startContainer)) {
        showToast("Lepaskan gambar di dalam area tulisan");
        return;
      }
      const targetNode = range.startContainer.nodeType === Node.ELEMENT_NODE
        ? range.startContainer
        : range.startContainer.parentElement;
      const targetImage = targetNode?.closest?.("img");
      if (targetImage === drag.image) {
        range = document.createRange();
        range.setStartAfter(drag.image);
      } else if (range.startContainer.nodeType === Node.ELEMENT_NODE && range.startContainer.tagName === "IMG") {
        range.setStartAfter(range.startContainer);
      }
      range.collapse(true);
      range.insertNode(drag.image);
      const after = document.createRange();
      after.setStartAfter(drag.image);
      after.collapse(true);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(after);
      lastEditorRange = after.cloneRange();
      setSelectedEditorImage(drag.image);
      syncEditorContent();
      showToast("Posisi gambar diperbarui");
    }

    document.addEventListener("pointerup", (event) => finishImagePointerDrag(event, true));
    document.addEventListener("pointercancel", (event) => finishImagePointerDrag(event, false));
    // Mencegah drag gambar native browser; Pointer Events di atas mengurus desktop dan mobile.
    el.entryBodyInput.addEventListener("dragstart", (event) => {
      if (event.target.closest?.("img")) event.preventDefault();
    });

    el.tagInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const raw = el.tagInput.value.trim().replace(/^#/, "").toLowerCase();
      if (!raw) return;
      const entry = getActiveEntry();
      if (!entry) return;
      entry.tags = entry.tags || [];
      if (!entry.tags.includes(raw)) {
        entry.tags.push(raw);
        entry.updatedAt = new Date().toISOString();
        persistEntries();
        renderAll();
      }
      el.tagInput.value = "";
    });

    el.pinEntryBtn.addEventListener("click", () => {
      const entry = getActiveEntry();
      if (!entry) return;
      entry.pinned = !entry.pinned;
      persistEntries();
      renderAll();
      showToast(entry.pinned ? "Catatan disematkan" : "Semat dilepas");
    });

    el.favEntryBtn.addEventListener("click", () => {
      const entry = getActiveEntry();
      if (!entry) return;
      entry.favorite = !entry.favorite;
      persistEntries();
      renderAll();
    });

    el.deleteEntryBtn.addEventListener("click", deleteActiveEntry);

    el.promptBtn.addEventListener("click", () => {
      const pick = WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)];
      el.promptText.textContent = pick;
      el.promptBox.classList.toggle("hidden", false);
    });

    el.usePromptBtn.addEventListener("click", () => {
      const entry = getActiveEntry();
      if (!entry) return;
      el.entryBodyInput.focus();
      document.execCommand("insertText", false, `${entry.body?.trim() ? "\n\n" : ""}💭 ${el.promptText.textContent}\n`);
      el.entryBodyInput.dispatchEvent(new Event("input", { bubbles: true }));
      el.promptBox.classList.add("hidden");
    });

    el.exportMdBtn.addEventListener("click", () => {
      const entry = getActiveEntry();
      if (!entry) return;
      const mood = getMoodObj(entry.mood);
      const md = [
        `# ${entry.title || "Tanpa Judul"}`,
        `Tanggal: ${entry.date}${mood ? ` | Mood: ${mood.emoji} ${mood.label}` : ""}`,
        entry.tags?.length ? `Tag: ${entry.tags.map((t) => "#" + t).join(" ")}` : "",
        "",
        entry.bodyHTML ? htmlToMarkdown(entry.bodyHTML) : (entry.body || ""),
      ]
        .filter(Boolean)
        .join("\n");
      downloadFile(`diary-${entry.date}.md`, md, "text/markdown;charset=utf-8");
      showToast("Catatan diunduh (.md)");
    });

    el.themeToggleBtn.addEventListener("click", () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
    });

    // Pengaturan & Backup
    el.openSettingsBtn.addEventListener("click", () => {
      updatePinUI();
      el.settingsModal.classList.remove("hidden");
    });

    el.closeSettingsBtn.addEventListener("click", () => {
      el.settingsModal.classList.add("hidden");
    });

    el.settingsModal.addEventListener("click", (e) => {
      if (e.target === el.settingsModal) {
        el.settingsModal.classList.add("hidden");
      }
    });

    document.addEventListener("keydown", (e) => {
      const modifier = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (e.key === "Escape") {
        el.settingsModal.classList.add("hidden");
        el.sidebar.classList.remove("open");
        if (!el.commandPalette.classList.contains("hidden")) closeCommandPalette();
      }

      if (modifier && key === "k") {
        e.preventDefault();
        if (el.commandPalette.classList.contains("hidden")) openCommandPalette();
        else closeCommandPalette();
      }

      if (modifier && e.shiftKey && key === "f") {
        e.preventDefault();
        setFocusMode(!el.appShell.classList.contains("focus-mode"));
      }

      if (e.altKey && key === "n" && !modifier) {
        e.preventDefault();
        if (el.commandPalette.classList.contains("hidden")) createEntry();
      }

      if (key === "/" && !modifier && !e.altKey &&
          !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        el.searchInput.focus();
      }
    });

    el.savePinBtn.addEventListener("click", async () => {
      const pin = el.newPinInput.value.trim();
      if (pin.length < 4) {
        showToast("PIN minimal 4 karakter");
        return;
      }
      state.settings.pinHash = await DiaryStorage.hashPin(pin);
      DiaryStorage.saveSettings(state.settings);
      el.newPinInput.value = "";
      updatePinUI();
      showToast("PIN privasi aktif");
    });

    el.removePinBtn.addEventListener("click", () => {
      state.settings.pinHash = null;
      DiaryStorage.saveSettings(state.settings);
      updatePinUI();
      showToast("PIN dihapus");
    });

    el.lockNowBtn.addEventListener("click", () => {
      el.settingsModal.classList.add("hidden");
      lockApp();
    });

    el.unlockForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const attempt = await DiaryStorage.hashPin(el.unlockPinInput.value.trim());
      if (attempt === state.settings.pinHash) {
        el.lockScreen.classList.add("hidden");
        el.lockScreen.setAttribute("aria-hidden", "true");
        el.unlockError.classList.add("hidden");
      } else {
        el.unlockError.classList.remove("hidden");
      }
    });

    el.exportJsonBtn.addEventListener("click", () => {
      const payload = JSON.stringify({ entries: state.entries, settings: state.settings, exportedAt: new Date().toISOString() }, null, 2);
      downloadFile(`diariku-backup-${DiaryStorage.todayISO()}.json`, payload, "application/json");
      showToast("Backup JSON berhasil diunduh");
    });

    el.importJsonInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!Array.isArray(data.entries)) throw new Error("Format tidak valid");
          state.entries = data.entries;
          if (data.settings && typeof data.settings === "object") {
            state.settings = { ...state.settings, ...data.settings };
            DiaryStorage.saveSettings(state.settings);
          }
          state.activeId = state.entries[0]?.id || null;
          persistEntries();
          renderAll();
          showToast("Backup berhasil dipulihkan");
        } catch {
          showToast("Gagal membaca file backup JSON");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    el.capsuleDate.min = DiaryStorage.todayISO();
    el.capsuleForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const title = el.capsuleTitle.value.trim();
      const message = el.capsuleMessage.value.trim();
      const unlockDate = el.capsuleDate.value;
      if (!title || !message || !unlockDate) return;
      if (unlockDate <= DiaryStorage.todayISO()) { showToast("Pilih tanggal setelah hari ini."); return; }
      state.settings.timeCapsules = Array.isArray(state.settings.timeCapsules) ? state.settings.timeCapsules : [];
      state.settings.timeCapsules.unshift({ id: DiaryStorage.generateId(), title, message, unlockDate, createdAt: new Date().toISOString(), opened: false });
      DiaryStorage.saveSettings(state.settings);
      el.capsuleForm.reset();
      el.capsuleDate.min = DiaryStorage.todayISO();
      renderCapsules();
      showToast("Surat masa depan berhasil disegel");
    });
    el.constellationCanvas.addEventListener("click", (event) => {
      const rect = el.constellationCanvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      const hit = (el.constellationCanvas._stars || []).map((star) => ({ star, d: Math.hypot(star.x-x, star.y-y) })).sort((a,b)=>a.d-b.d)[0];
      if (hit && hit.d < 22) {
        state.activeId = hit.star.entry.id;
        state.searchQuery = ""; el.searchInput.value = "";
        switchView("all"); renderAll();
      }
    });
  }

  // ---------- Animasi partikel logo bulan sabit ----------
  function initParticleLogo() {
    const canvas = el.particleCanvas;
    if (!canvas) return { start() {}, stop() {} };

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return { start() {}, stop() {} };

    const image = new Image();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 1;
    let height = 1;
    let dpr = 1;
    let particles = [];
    let ambientDust = [];
    let rafId = 0;
    let lastFrame = 0;
    let phase = "assemble";
    let phaseTime = 0;
    let anchor = { x: 0.5, y: 0.43 };
    let logoWidth = 150;
    let logoHeight = 220;
    let stopped = false;
    let ready = false;

    // Titik-titik aman agar logo tidak menutupi tombol di sisi bawah layar.
    const anchorChoices = [
      [0.19, 0.34], [0.50, 0.30], [0.81, 0.35],
      [0.29, 0.57], [0.71, 0.57], [0.50, 0.47],
      [0.40, 0.39], [0.62, 0.40],
    ];

    function chooseAnchor() {
      let available = anchorChoices.filter(([x, y]) =>
        Math.abs(x - anchor.x) > 0.18 || Math.abs(y - anchor.y) > 0.13
      );
      if (!available.length) available = anchorChoices;
      const [x, y] = available[Math.floor(Math.random() * available.length)];
      anchor = { x, y };
      updateTargets();
    }

    function updateTargets() {
      const isSmall = width < 700;
      // Kembalikan ukuran yang lebih besar agar detail bulan sabit terbaca jelas.
      logoHeight = Math.min(height * (isSmall ? 0.39 : 0.47), isSmall ? 260 : 365);
      logoHeight = Math.max(logoHeight, isSmall ? 150 : 165);
      logoWidth = logoHeight * (610 / 895);
      const halfW = logoWidth / 2 + 8;
      const halfH = logoHeight / 2 + 8;
      const cx = Math.max(halfW, Math.min(width - halfW, width * anchor.x));
      const cy = Math.max(halfH, Math.min(height - halfH, height * anchor.y));
      particles.forEach((p) => {
        p.tx = cx + (p.u - 0.5) * logoWidth;
        p.ty = cy + (p.v - 0.5) * logoHeight;
      });
    }

    function createAmbientDust() {
      const count = width < 700 ? 85 : 155;
      ambientDust = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        radius: 0.45 + Math.random() * 1.1,
        alpha: 0.12 + Math.random() * 0.24,
        hue: Math.random() > 0.5 ? 245 : 272,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function sampleMask(sourceCanvas) {
      const sampleCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
      const sampleW = sourceCanvas.width;
      const sampleH = sourceCanvas.height;
      const pixels = sampleCtx.getImageData(0, 0, sampleW, sampleH).data;
      const candidates = [];

      // Ambil warna dari gambar logo asli. Ambang alpha mengurangi kabut
      // transparan di tepi sehingga partikel membentuk garis logo yang tegas.
      for (let y = 1; y < sampleH - 1; y += 1) {
        for (let x = 1; x < sampleW - 1; x += 1) {
          const index = (y * sampleW + x) * 4;
          const alpha = pixels[index + 3];
          if (alpha <= 42 || Math.random() < 0.18) continue;

          const rawR = pixels[index];
          const rawG = pixels[index + 1];
          const rawB = pixels[index + 2];
          const mix = (value, target, amount) => Math.round(value * (1 - amount) + target * amount);
          candidates.push({
            u: x / sampleW,
            v: y / sampleH,
            color: `rgb(${rawR}, ${rawG}, ${rawB})`,
            // Tema terang sedikit menggelapkan warna perak agar tetap terlihat,
            // tetapi tidak mengubah karakter biru-ungu dari logo aslinya.
            lightColor: `rgb(${mix(rawR, 74, 0.30)}, ${mix(rawG, 66, 0.30)}, ${mix(rawB, 150, 0.24)})`,
            alpha: alpha / 255,
          });
        }
      }

      const maxPoints = width < 700 ? 680 : 1120;
      if (candidates.length > maxPoints) {
        for (let i = candidates.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }
      }
      return candidates.slice(0, maxPoints);
    }

    // Fallback siluet jika file gambar tidak ditemukan: bulan sabit + obelisk.
    function createFallbackMask() {
      const offscreen = document.createElement("canvas");
      offscreen.width = 92;
      offscreen.height = 135;
      const c = offscreen.getContext("2d", { willReadFrequently: true });
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(43, 67, 39, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      c.arc(61, 62, 35, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.moveTo(46, 2); c.lineTo(51, 26); c.lineTo(56, 36);
      c.lineTo(51, 43); c.lineTo(51, 91); c.lineTo(56, 112);
      c.lineTo(46, 132); c.lineTo(40, 112); c.lineTo(45, 91);
      c.lineTo(45, 43); c.lineTo(36, 36); c.lineTo(41, 26); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(46, 31); c.lineTo(53, 38); c.lineTo(46, 45); c.lineTo(39, 38); c.closePath();
      c.fill();
      return sampleMask(offscreen);
    }

    function seedParticles(points) {
      particles = points.map((point) => ({
        ...point,
        x: Math.random() * width,
        y: Math.random() * height,
        tx: width / 2,
        ty: height / 2,
        dx: Math.random() * width,
        dy: Math.random() * height,
        radius: 0.85 + Math.random() * 1.35,
        speed: 0.85 + Math.random() * 0.85,
        twinkle: Math.random() * Math.PI * 2,
      }));
      // Siklus pertama juga dimulai pada lokasi acak, bukan selalu di tengah.
      anchor = { x: 0.5, y: 0.43 };
      chooseAnchor();
      ready = particles.length > 0;
      phase = "assemble";
      phaseTime = 0;
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth || 1);
      height = Math.max(1, rect.height || window.innerHeight || 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createAmbientDust();
      updateTargets();
      if (reducedMotion.matches && ready) drawFrame(0, true);
    }

    function drawAmbient(dt, staticFrame) {
      for (const dust of ambientDust) {
        if (!staticFrame) {
          dust.x += dust.vx * dt;
          dust.y += dust.vy * dt;
          if (dust.x < -3) dust.x = width + 3;
          if (dust.x > width + 3) dust.x = -3;
          if (dust.y < -3) dust.y = height + 3;
          if (dust.y > height + 3) dust.y = -3;
        }
        const shimmer = 0.72 + Math.sin(dust.phase + phaseTime * 1.4) * 0.28;
        const isLightTheme = document.documentElement.getAttribute("data-theme") === "light";
        ctx.globalAlpha = dust.alpha * shimmer;
        ctx.fillStyle = isLightTheme ? `hsl(${dust.hue} 62% 48%)` : `hsl(${dust.hue} 90% 76%)`;
        ctx.beginPath();
        ctx.arc(dust.x, dust.y, dust.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawFrame(delta, staticFrame = false) {
      ctx.clearRect(0, 0, width, height);
      const dt = Math.min(delta, 0.04);
      if (!staticFrame) phaseTime += dt;

      if (ready && !staticFrame) {
        if (phase === "assemble" && phaseTime > 3.65) {
          phase = "hold";
          phaseTime = 0;
        } else if (phase === "hold" && phaseTime > 1.85) {
          phase = "disperse";
          phaseTime = 0;
          particles.forEach((p) => {
            p.dx = Math.random() * width;
            p.dy = Math.random() * height;
          });
        } else if (phase === "disperse" && phaseTime > 2.55) {
          phase = "assemble";
          phaseTime = 0;
          chooseAnchor();
        }
      }

      drawAmbient(dt, staticFrame);

      const isLightTheme = document.documentElement.getAttribute("data-theme") === "light";
      for (const p of particles) {
        const particleColor = isLightTheme ? p.lightColor : p.color;
        if (staticFrame) {
          p.x = p.tx;
          p.y = p.ty;
        } else if (phase === "assemble") {
          const follow = 1 - Math.exp(-dt * 1.85 * p.speed);
          p.x += (p.tx - p.x) * follow;
          p.y += (p.ty - p.y) * follow;
        } else if (phase === "hold") {
          const follow = Math.min(0.13, dt * 1.8);
          p.x += (p.tx - p.x) * follow;
          p.y += (p.ty - p.y) * follow;
        } else {
          const scatter = 1 - Math.exp(-dt * 1.25 * p.speed);
          p.x += (p.dx - p.x) * scatter;
          p.y += (p.dy - p.y) * scatter;
        }

        // Gambar satu butiran tajam tanpa halo besar agar kontur emblem tetap rapi.
        const pulse = 0.70 + Math.sin(p.twinkle + (staticFrame ? 0 : phaseTime * 2.2)) * 0.16;
        ctx.globalAlpha = Math.max(0.12, p.alpha * pulse);
        ctx.fillStyle = particleColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function animate(timestamp) {
      rafId = 0;
      if (stopped || document.hidden || el.loginScreen.classList.contains("hidden")) return;
      const delta = lastFrame ? (timestamp - lastFrame) / 1000 : 0.016;
      lastFrame = timestamp;
      drawFrame(delta);
      if (!reducedMotion.matches) rafId = window.requestAnimationFrame(animate);
    }

    function start() {
      stopped = false;
      if (reducedMotion.matches) {
        drawFrame(0, true);
        return;
      }
      if (!rafId && !document.hidden) {
        lastFrame = 0;
        rafId = window.requestAnimationFrame(animate);
      }
    }

    function stop() {
      stopped = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    resizeCanvas();
    createAmbientDust();
    start(); // Debu ambient tampil meskipun gambar logo sedang dimuat.

    image.onload = () => {
      try {
        const sampleCanvas = document.createElement("canvas");
        // Resolusi sampling lebih tinggi menjaga detail ornamen dan tepi emblem.
        sampleCanvas.width = 122;
        sampleCanvas.height = 179;
        const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
        sampleCtx.clearRect(0, 0, sampleCanvas.width, sampleCanvas.height);
        sampleCtx.drawImage(image, 0, 0, sampleCanvas.width, sampleCanvas.height);
        seedParticles(sampleMask(sampleCanvas));
        if (reducedMotion.matches) drawFrame(0, true);
      } catch (error) {
        console.warn("Logo particle sampling failed; using generated crescent mask.", error);
        seedParticles(createFallbackMask());
      }
    };
    image.onerror = () => {
      console.warn("crescent-emblem.png not found; using generated crescent mask.");
      seedParticles(createFallbackMask());
    };
    image.src = new URL("assets/crescent-emblem.png", document.baseURI).href;

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("resize", () => { if (state.view === "memories") drawConstellation(); }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (!el.loginScreen.classList.contains("hidden")) start();
    });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) {
        stop();
        if (ready) drawFrame(0, true);
      } else start();
    });

    return { start, stop };
  }

  // ---------- Inisialisasi ----------
  function init() {
    particleController = initParticleLogo();
    applyTheme(state.settings.theme);
    updatePinUI();
    bindEvents();
    if (isAuthenticated()) {
      enterApp();
    } else {
      showLoginScreen();
    }
  }

  init();
})();
