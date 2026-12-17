(() => {
  const { byId, createElement, escapeHtml } = App.utils;
  let menu;
  let orb;
  let fileInput;
  let searchInput;
  let searchClear;
  let actionsEl;
  let resultsEl;

  const setOpen = (open) => {
    menu.classList.toggle("start-menu--open", open);
    orb.setAttribute("aria-expanded", String(open));
    if (open) {
      searchInput.focus();
    } else {
      clearSearch();
    }
  };

  const close = () => setOpen(false);

  const clearSearch = () => {
    if (!searchInput) return;
    searchInput.value = "";
    searchClear.hidden = true;
    actionsEl.hidden = false;
    resultsEl.hidden = true;
    resultsEl.replaceChildren();
  };

  const exportFileName = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = [
      now.getFullYear(),
      pad(now.getMonth() + 1),
      pad(now.getDate())
    ].join("-") + "_" + [
      pad(now.getHours()),
      pad(now.getMinutes()),
      pad(now.getSeconds())
    ].join("-");
    return `export_${stamp}_${now.getTime()}.json`;
  };

  const exportJson = () => {
    const data = JSON.stringify(App.bookmarks.serialize(App.state.tree), null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    createElement("a", "", { href: url, download: exportFileName() }).click();
    URL.revokeObjectURL(url);
  };

  const importJson = async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      App.clipboard.clear();
      App.items.clearSelection?.();
      App.windows.closeAll();
      App.state.tree = App.bookmarks.ensureMeta(App.bookmarks.parse(parsed));
      if (parsed.theme && typeof parsed.theme === "object") {
        App.theme.applySettings(parsed.theme);
      }
      byId("menuFileBadge").textContent = file.name;
      App.ui.refresh();
    } catch {
      alert("El archivo seleccionado no es un JSON válido.");
    }
    fileInput.value = "";
  };

  const matchQuery = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const hits = [];
    const walk = (folder, pathParts) => {
      const here = [...pathParts, folder === App.state.tree ? "Escritorio" : folder.name];
      for (const sub of folder.folders) {
        if ((sub.name ?? "").toLowerCase().includes(q)) {
          hits.push({ kind: "folder", item: sub, parent: folder, path: here.join(" / ") });
        }
        walk(sub, here);
      }
      for (const link of folder.links) {
        const title = (link.title ?? "").toLowerCase();
        const url = (link.url ?? "").toLowerCase();
        const description = (link.description ?? "").toLowerCase();
        if (title.includes(q) || description.includes(q) || url.includes(q)) {
          hits.push({ kind: "link", item: link, parent: folder, path: here.join(" / ") });
        }
      }
    };
    walk(App.state.tree, []);
    return hits;
  };

  const openHit = (hit) => {
    close();
    if (hit.kind === "folder") {
      App.windows.toggle(hit.item);
      return;
    }
    window.open(hit.item.url, "_blank", "noopener,noreferrer");
  };

  const renderResults = () => {
    const query = searchInput.value;
    const hasQuery = query.trim().length > 0;
    searchClear.hidden = !hasQuery;

    if (!hasQuery) {
      actionsEl.hidden = false;
      resultsEl.hidden = true;
      resultsEl.replaceChildren();
      return;
    }

    actionsEl.hidden = true;
    resultsEl.hidden = false;
    const hits = matchQuery(query);

    if (!hits.length) {
      resultsEl.replaceChildren(
        createElement("div", "start-menu__empty", { textContent: "No hay resultados" })
      );
      return;
    }

    resultsEl.replaceChildren(...hits.map((hit) => {
      const btn = createElement("button", "start-menu__result", { type: "button" });
      const isFolder = hit.kind === "folder";
      const title = isFolder ? hit.item.name : hit.item.title;
      const meta = isFolder ? hit.path : (hit.item.url || hit.path);
      const icon = isFolder ? "fa-solid fa-folder" : "fa-solid fa-link";
      btn.innerHTML = `
        <i class="${icon} start-menu__result-icon" aria-hidden="true"></i>
        <span class="start-menu__result-text">
          <span class="start-menu__result-title">${escapeHtml(title)}</span>
          <span class="start-menu__result-meta">${escapeHtml(meta)}</span>
        </span>
      `;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openHit(hit);
      });
      return btn;
    }));
  };

  const init = () => {
    menu = byId("startMenu");
    orb = byId("startOrbBtn");
    fileInput = byId("jsonFileInput");
    searchInput = byId("startSearchInput");
    searchClear = byId("startSearchClear");
    actionsEl = byId("startMenuActions");
    resultsEl = byId("startMenuResults");

    orb.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!menu.classList.contains("start-menu--open"));
    });
    byId("menuImportBtn").addEventListener("click", () => {
      close();
      fileInput.click();
    });
    byId("menuExportBtn").addEventListener("click", () => {
      close();
      exportJson();
    });
    fileInput.addEventListener("change", importJson);

    searchInput.addEventListener("input", renderResults);
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (searchInput.value) {
          clearSearch();
        } else {
          close();
        }
      } else if (e.key === "Enter") {
        const first = resultsEl.querySelector(".start-menu__result");
        if (first) first.click();
      }
    });
    searchClear.addEventListener("click", (e) => {
      e.stopPropagation();
      clearSearch();
      searchInput.focus();
    });

  };

  App.startMenu = { init, close };
})();
