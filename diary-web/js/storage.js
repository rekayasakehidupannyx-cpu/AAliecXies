/* =========================================================
   Diariku — Layer Penyimpanan Lokal (LocalStorage & Backup)
   Siap diganti dengan API backend di masa depan.
   ========================================================= */

const DiaryStorage = (() => {
  const ENTRIES_KEY = "diariku_entries_v1";
  const SETTINGS_KEY = "diariku_settings_v1";

  const DEFAULT_SETTINGS = {
    theme: "dark",
    themeVersion: 2,
    pinHash: null,
    timeCapsules: [],
  };

  function generateId() {
    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return "entry_" + Date.now() + "_" + Math.random().toString(16).slice(2);
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function seedSampleEntry() {
    return [
      {
        id: generateId(),
        date: todayISO(),
        title: "Selamat Datang di Diariku",
        body:
          "Ini adalah halaman pertamamu. Kamu bisa mengabadikan kejadian, gagasan, dan hal-hal kecil yang ingin kamu ingat. " +
          "Tambahkan #penanda untuk mengelompokkan cerita, sematkan catatan penting, atau kunci diary dengan PIN.\n\n" +
          "Selamat menulis!",
        mood: "calm",
        tags: ["awal", "refleksi"],
        favorite: true,
        pinned: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(ENTRIES_KEY);
      if (!raw) {
        const seeded = seedSampleEntry();
        saveEntries(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      // Migrasi satu kali ke tema gelap dominan gelap & putih
      if ((parsed.themeVersion || 1) < 2) {
        const migrated = { ...DEFAULT_SETTINGS, ...parsed, theme: "dark", themeVersion: 2 };
        saveSettings(migrated);
        return migrated;
      }
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  async function hashPin(pin) {
    const data = new TextEncoder().encode("diariku:" + pin);
    if (window.crypto && crypto.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Fallback sederhana jika dijalankan di konteks non-secure
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      hash = (hash << 5) - hash + data[i];
      hash |= 0;
    }
    return String(hash);
  }

  return {
    generateId,
    todayISO,
    loadEntries,
    saveEntries,
    loadSettings,
    saveSettings,
    hashPin,
  };
})();
