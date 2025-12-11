(() => {
  const STORAGE_KEYS = {
    engine: "nt_engine",
    shortcuts: "nt_shortcuts",
    background: "nt_background"
  };

  const engines = {
    bing: { label: "Bing", url: "https://www.bing.com/search?q=" },
    google: { label: "Google", url: "https://www.google.com/search?q=" },
    baidu: { label: "百度", url: "https://www.baidu.com/s?wd=" }
  };
  const defaultGradient =
    "radial-gradient(circle at 20% 20%, rgba(107, 138, 253, 0.25), transparent 35%)," +
    "radial-gradient(circle at 80% 0%, rgba(160, 107, 255, 0.22), transparent 30%)," +
    "radial-gradient(circle at 50% 90%, rgba(59, 201, 219, 0.2), transparent 40%)";

  const bgInput = document.getElementById("bgInput");
  const resetBg = document.getElementById("resetBg");
  const importInput = document.getElementById("importInput");
  const exportBtn = document.getElementById("exportBtn");
  const backgroundOverlay = document.getElementById("background-overlay");
  const engineSelect = document.getElementById("engineSelect");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");
  const shortcutGrid = document.getElementById("shortcutGrid");
  const addShortcutBtn = document.getElementById("addShortcut");

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (e) {
      console.warn("readStorage failed", e);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("writeStorage failed", e);
    }
  }

  function ensureProtocol(url) {
    if (!/^https?:\/\//i.test(url)) {
      return `https://${url}`;
    }
    return url;
  }

  function exportData() {
    const payload = {
      engine: readStorage(STORAGE_KEYS.engine, "bing"),
      shortcuts: readStorage(STORAGE_KEYS.shortcuts, []),
      background: readStorage(STORAGE_KEYS.background, null),
      version: 1
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const a = document.createElement("a");
    a.download = `newtab-settings-${stamp}.json`;
    a.href = URL.createObjectURL(blob);
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importData(json) {
    if (!json || typeof json !== "object") return;
    const { engine, shortcuts, background } = json;
    if (engine && engines[engine]) writeStorage(STORAGE_KEYS.engine, engine);
    if (Array.isArray(shortcuts)) writeStorage(STORAGE_KEYS.shortcuts, shortcuts);
    if (typeof background === "string" || background === null) {
      writeStorage(STORAGE_KEYS.background, background);
    }
    renderBackground();
    renderShortcuts();
    if (engine && engines[engine]) {
      engineSelect.value = engine;
    }
  }

  function renderBackground() {
    const stored = readStorage(STORAGE_KEYS.background, null);
    const hasImage = Boolean(stored);
    backgroundOverlay.classList.toggle("has-image", hasImage);
    if (hasImage) {
      backgroundOverlay.style.backgroundImage = `url(${stored}), ${defaultGradient}`;
      backgroundOverlay.style.backgroundSize = "cover, cover";
    } else {
      backgroundOverlay.style.backgroundImage = defaultGradient;
      backgroundOverlay.style.backgroundSize = "cover";
    }
    backgroundOverlay.style.filter = "blur(0px)";
  }

  function renderShortcuts() {
    const shortcuts = readStorage(STORAGE_KEYS.shortcuts, []);
    shortcutGrid.innerHTML = "";

    if (!shortcuts.length) {
      const placeholder = document.createElement("div");
      placeholder.className = "shortcut";
      placeholder.style.opacity = 0.9;
      placeholder.innerHTML = `
        <div class="icon" aria-hidden="true">＋</div>
        <div class="label">添加常用站点</div>
      `;
      placeholder.addEventListener("click", () => addShortcutBtn.click());
      shortcutGrid.appendChild(placeholder);
      return;
    }

    shortcuts.forEach((item, index) => {
      const card = document.createElement("a");
      card.className = "shortcut";
      card.href = item.url;
      card.target = "_self";
      card.rel = "noopener";

      const icon = document.createElement("div");
      icon.className = "icon";
      const favicon = document.createElement("img");
      const domain = (() => {
        try {
          return new URL(item.url).hostname;
        } catch {
          return item.url;
        }
      })();
      favicon.src = `https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(domain)}`;
      favicon.alt = "";
      icon.appendChild(favicon);

      const label = document.createElement("div");
      label.className = "label";
      label.textContent = item.title || domain;

      const removeBtn = document.createElement("button");
      removeBtn.className = "remove-btn";
      removeBtn.type = "button";
      removeBtn.textContent = "×";
      removeBtn.title = "移除";
      removeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = readStorage(STORAGE_KEYS.shortcuts, []);
        next.splice(index, 1);
        writeStorage(STORAGE_KEYS.shortcuts, next);
        renderShortcuts();
      });

      card.appendChild(removeBtn);
      card.appendChild(icon);
      card.appendChild(label);
      shortcutGrid.appendChild(card);
    });
  }

  function addShortcut() {
    const title = (prompt("名称：") || "").trim();
    if (!title) return;
    const urlInput = (prompt("网址：") || "").trim();
    if (!urlInput) return;
    const url = ensureProtocol(urlInput);

    const shortcuts = readStorage(STORAGE_KEYS.shortcuts, []);
    shortcuts.push({ title, url });
    writeStorage(STORAGE_KEYS.shortcuts, shortcuts);
    renderShortcuts();
  }

  function handleBgChange(evt) {
    const file = evt.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      writeStorage(STORAGE_KEYS.background, reader.result);
      renderBackground();
    };
    reader.readAsDataURL(file);
  }

  function resetBackground() {
    localStorage.removeItem(STORAGE_KEYS.background);
    renderBackground();
    bgInput.value = "";
  }

  function handleImport(evt) {
    const file = evt.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        importData(data);
        alert("导入成功");
      } catch (e) {
        alert("导入失败：文件格式不正确");
        console.warn("import failed", e);
      } finally {
        importInput.value = "";
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function handleExport() {
    exportData();
  }

  function initEngine() {
    const stored = readStorage(STORAGE_KEYS.engine, "bing");
    if (engines[stored]) engineSelect.value = stored;
    engineSelect.addEventListener("change", () => {
      writeStorage(STORAGE_KEYS.engine, engineSelect.value);
    });
  }

  function initSearch() {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (!query) return;
      const engine = engines[engineSelect.value] || engines.bing;
      const target = /^\w+:\/\//.test(query) ? ensureProtocol(query) : `${engine.url}${encodeURIComponent(query)}`;
      location.href = target;
    });
  }

  function init() {
    renderBackground();
    renderShortcuts();
    initEngine();
    initSearch();

    bgInput.addEventListener("change", handleBgChange);
    resetBg.addEventListener("click", resetBackground);
    addShortcutBtn.addEventListener("click", addShortcut);
    importInput.addEventListener("change", handleImport);
    exportBtn.addEventListener("click", handleExport);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

