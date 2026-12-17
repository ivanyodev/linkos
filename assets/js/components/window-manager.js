(() => {
  const {
    byId,
    createElement,
    escapeHtml,
    formatDate,
    getFaviconUrl,
    sortedFolders,
    sortedLinks
  } = App.utils;
  const openWindows = new Set(); // { el, folder, history, ... }
  let layer;
  let zCounter = 30;
  let drag = null; // { el, record, startX, startY, origX, origY, origW, origH, fromSnap }
  let snapPreview = null;

  const EDGE = 12;
  const MARGIN = 8;
  const TASKBAR_H = () => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--taskbar-h");
    return parseInt(raw, 10) || 44;
  };

  // Mantiene la ventana dentro del área visible (escritorio menos barra de tareas).
  const fitInViewport = (el) => {
    if (!el || el.classList.contains("window--maximized")) return;
    const tb = TASKBAR_H();
    const maxW = Math.max(160, window.innerWidth - MARGIN * 2);
    const maxH = Math.max(120, window.innerHeight - tb - MARGIN * 2);
    const rect = el.getBoundingClientRect();
    const w = Math.min(rect.width || maxW, maxW);
    const h = Math.min(rect.height || maxH, maxH);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    const left = Math.max(MARGIN, Math.min(rect.left, window.innerWidth - w - MARGIN));
    const top = Math.max(MARGIN, Math.min(rect.top, window.innerHeight - tb - h - MARGIN));
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  };

  const findRecord = (el) => [...openWindows].find((record) => record.el === el);
  const isTop = (record) => Number(record.el.style.zIndex || 0) === zCounter && !record.minimized;

  const focus = (el) => {
    zCounter += 1;
    el.style.zIndex = zCounter;
    App.taskbar.sync();
  };

  const setMinimized = (record, minimized) => {
    record.minimized = minimized;
    record.el.classList.toggle("window--minimized", minimized);
  };

  const titleOf = (folder) => (folder === App.state.tree ? "Escritorio" : folder.name);
  const pathTo = (folder) => App.bookmarks.findPath(App.state.tree, folder);

  const createFolderCard = (sub, parent) => {
    const createdAt = formatDate(sub.createdAt);
    const card = createElement("button", "subfolder-pill", {
      type: "button",
      draggable: "true",
      title: `${sub.name}\n${createdAt}`
    });
    card.innerHTML = `
      <i class="fa-solid fa-folder subfolder-pill__icon" aria-hidden="true"></i>
      <span class="link-card__text">
        <span class="link-card__title">${escapeHtml(sub.name)}</span>
        <span class="link-card__url">${escapeHtml(createdAt)}</span>
      </span>
    `;
    return App.items.register(card, { kind: "folder", item: sub, parent });
  };

  const createCard = (link, folder) => {
    const a = createElement("a", "link-card", {
      href: link.url,
      target: "_blank",
      rel: "noopener noreferrer",
      draggable: true,
      title: `${link.title}\n${link.url}`
    });
    a.innerHTML = `
      <img class="link-card__icon" src="${escapeHtml(getFaviconUrl(link.url))}" alt="" loading="lazy" />
      <i class="fa-solid fa-link link-card__fallback link-card__fallback--hidden" aria-hidden="true"></i>
      <div class="link-card__text">
        <div class="link-card__title">${escapeHtml(link.title)}</div>
        <div class="link-card__url">${escapeHtml(link.url)}</div>
      </div>
    `;
    return App.items.register(a, { kind: "link", item: link, parent: folder });
  };

  const statusLabel = (folder) => {
    const n = (folder.folders?.length || 0) + (folder.links?.length || 0);
    return n === 1 ? "1 elemento" : `${n} elementos`;
  };

  const renderBody = (record) => {
    const { contentEl, statusEl, folder } = record;
    contentEl.replaceChildren();

    const folders = sortedFolders(folder);
    const links = sortedLinks(folder);

    if (folders.length) {
      const grid = createElement("div", "window__subfolders");
      grid.append(...folders.map((sub) => createFolderCard(sub, folder)));
      contentEl.append(grid);
    }

    const grid = createElement("div", "window__links");
    grid.append(...links.map((link) => createCard(link, folder)));
    contentEl.append(grid);

    if (statusEl) statusEl.textContent = statusLabel(folder);
  };

  const render = (record) => {
    const { el, folder, history } = record;
    record.titleEl.textContent = titleOf(folder);
    el.setAttribute("aria-label", titleOf(folder));
    el.querySelector(".window__back").disabled = !history.length;

    const path = pathTo(folder);
    const crumbs = el.querySelector(".window__breadcrumb");
    crumbs.replaceChildren(...path.map((step, index) => {
      const item = createElement("li", "window__crumb-item");
      const button = createElement("button", "window__crumb", { type: "button", textContent: titleOf(step) });
      button.dataset.action = "crumb";
      button.dataset.index = index;
      if (step === folder) button.setAttribute("aria-current", "page");
      item.append(button);
      return item;
    }));
    crumbs.scrollLeft = crumbs.scrollWidth;

    renderBody(record);
  };

  const show = (record, folder) => {
    record.folder = folder;
    render(record);
    record.contentEl.scrollTop = 0;
    App.taskbar.sync();
  };

  const navigate = (el, folder) => {
    const record = findRecord(el);
    if (!record || record.folder === folder) return;
    record.history.push(record.folder);
    show(record, folder);
  };

  const back = (record) => {
    const previous = record.history.pop();
    if (previous) show(record, previous);
  };

  const create = (folder) => {
    const tb = TASKBAR_H();
    const availW = Math.max(160, window.innerWidth - MARGIN * 2);
    const availH = Math.max(120, window.innerHeight - tb - MARGIN * 2);
    const cascade = window.innerWidth < 600 ? 12 : 26;
    const offset = (openWindows.size % 6) * cascade;
    const el = createElement("div", "window");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", folder.name);
    // Tamaño y posición iniciales acotados al viewport (evita desborde en móvil).
    const w = Math.min(760, availW);
    const h = Math.min(500, availH);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.left = `${Math.max(MARGIN, Math.min(110 + offset, window.innerWidth - w - MARGIN))}px`;
    el.style.top = `${Math.max(MARGIN, Math.min(64 + offset, window.innerHeight - tb - h - MARGIN))}px`;
    el.innerHTML = `
      <header class="window__titlebar">
        <div class="window__title"><i class="fa-solid fa-folder-open window__title-icon" aria-hidden="true"></i><span class="window__title-text">${escapeHtml(folder.name)}</span></div>
        <div class="window__controls">
          <button type="button" class="window__control" data-action="min" title="Minimizar" aria-label="Minimizar">—</button>
          <button type="button" class="window__control" data-action="max" title="Maximizar" aria-label="Maximizar">□</button>
          <button type="button" class="window__control window__control--close" data-action="close" title="Cerrar" aria-label="Cerrar">×</button>
        </div>
      </header>
      <nav class="window__nav" aria-label="Navegación">
        <button type="button" class="window__back" data-action="back" title="Atrás" aria-label="Atrás"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button>
        <ol class="window__breadcrumb"></ol>
      </nav>
      <div class="window__pane">
        <div class="window__content"></div>
        <footer class="window__statusbar" aria-live="polite">
          <span class="window__status-count">0 elementos</span>
        </footer>
      </div>
    `;

    const record = {
      el,
      folder,
      history: [],
      contentEl: el.querySelector(".window__content"),
      statusEl: el.querySelector(".window__status-count"),
      titleEl: el.querySelector(".window__title-text"),
      minimized: false,
      maximized: false,
      snapped: null,
      restore: null
    };
    openWindows.add(record);
    layer.append(el);
    render(record);
    fitInViewport(el);
    focus(el);
  };

  const toggle = (folder) => {
    const record = [...openWindows].find((r) => r.folder === folder);
    if (!record) return create(folder);
    if (record.minimized) setMinimized(record, false);
    focus(record.el);
  };

  const remove = (record) => {
    record.el.remove();
    openWindows.delete(record);
  };

  const close = (record) => {
    remove(record);
    App.taskbar.sync();
  };

  const closeAll = () => {
    openWindows.forEach(remove);
    App.taskbar.sync();
  };

  const refresh = () => {
    openWindows.forEach((record) => {
      record.history = record.history.filter(pathTo);
      if (pathTo(record.folder)) render(record);
      else remove(record);
    });
  };

  // ——— Snap helpers ———
  const ensureSnapPreview = () => {
    if (!snapPreview) {
      snapPreview = createElement("div", "snap-preview", { id: "snapPreview" });
      document.body.append(snapPreview);
    }
    return snapPreview;
  };

  const hideSnapPreview = () => {
    if (snapPreview) snapPreview.classList.remove("snap-preview--visible");
  };

  const detectZone = (clientX, clientY) => {
    const w = window.innerWidth;
    const h = window.innerHeight - TASKBAR_H();
    const nearLeft = clientX <= EDGE;
    const nearRight = clientX >= w - EDGE;
    const nearTop = clientY <= EDGE;

    if (nearTop && nearLeft) return "top-left";
    if (nearTop && nearRight) return "top-right";
    if (nearTop) return "max";
    if (nearLeft) return "left";
    if (nearRight) return "right";
    return null;
  };

  const zoneRect = (zone) => {
    const w = window.innerWidth;
    const h = window.innerHeight - TASKBAR_H();
    const halfW = Math.floor(w / 2);
    const halfH = Math.floor(h / 2);
    switch (zone) {
      case "left": return { left: 0, top: 0, width: halfW, height: h };
      case "right": return { left: halfW, top: 0, width: w - halfW, height: h };
      case "max": return { left: 0, top: 0, width: w, height: h };
      case "top-left": return { left: 0, top: 0, width: halfW, height: halfH };
      case "top-right": return { left: halfW, top: 0, width: w - halfW, height: halfH };
      default: return null;
    }
  };

  const showSnapPreview = (zone) => {
    const rect = zoneRect(zone);
    if (!rect) return hideSnapPreview();
    const box = ensureSnapPreview();
    box.style.left = `${rect.left}px`;
    box.style.top = `${rect.top}px`;
    box.style.width = `${rect.width}px`;
    box.style.height = `${rect.height}px`;
    box.classList.add("snap-preview--visible");
  };

  const saveRestore = (record) => {
    if (record.restore) return;
    const { el } = record;
    const r = el.getBoundingClientRect();
    record.restore = {
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`
    };
  };

  const applySnap = (record, zone) => {
    const rect = zoneRect(zone);
    if (!rect) return;
    saveRestore(record);
    const { el } = record;
    el.classList.remove("window--maximized");
    record.maximized = zone === "max";
    if (zone === "max") el.classList.add("window--maximized");
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
    record.snapped = zone;
  };

  const unsnap = (record) => {
    if (!record.snapped && !record.maximized) return;
    const { el, restore } = record;
    el.classList.remove("window--maximized");
    record.maximized = false;
    record.snapped = null;
    if (restore) {
      el.style.left = restore.left;
      el.style.top = restore.top;
      el.style.width = restore.width;
      el.style.height = restore.height;
    }
    record.restore = null;
  };

  const onPointerDown = (e) => {
    // Un solo puntero primario (ratón / dedo / lápiz); evita gestos multitáctiles.
    if (!e.isPrimary || e.button !== 0) return;
    const el = e.target.closest(".window");
    if (!el) return;
    focus(el);
    if (!e.target.closest(".window__titlebar") || e.target.closest(".window__control")) return;
    const record = findRecord(el);
    if (!record) return;

    e.preventDefault();

    // Si está maximizada o acoplada, al empezar a arrastrar se restaura el tamaño previo.
    const fromSnap = Boolean(record.snapped || record.maximized);
    if (fromSnap) {
      const restore = record.restore;
      unsnap(record);
      // Centrar la ventana bajo el puntero al desacoplar.
      if (restore) {
        const width = parseFloat(restore.width) || 480;
        const height = parseFloat(restore.height) || 320;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.left = `${Math.max(0, e.clientX - width / 2)}px`;
        el.style.top = `${Math.max(0, e.clientY - 14)}px`;
        fitInViewport(el);
      }
    }

    const { left, top, width, height } = el.getBoundingClientRect();
    drag = {
      el,
      record,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: left,
      origY: top,
      origW: width,
      origH: height,
      fromSnap
    };
    el.classList.add("window--dragging");
    try { el.setPointerCapture(e.pointerId); } catch { /* no-op */ }
  };

  const onPointerMove = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { el, startX, startY, origX, origY } = drag;
    // Mantener al menos parte de la barra de título visible dentro del escritorio.
    const minVisible = Math.min(120, Math.max(48, el.offsetWidth * 0.35));
    const maxX = window.innerWidth - minVisible;
    const maxY = window.innerHeight - TASKBAR_H() - 28;
    el.style.left = `${Math.max(-el.offsetWidth + minVisible, Math.min(maxX, origX + e.clientX - startX))}px`;
    el.style.top = `${Math.max(0, Math.min(maxY, origY + e.clientY - startY))}px`;

    const zone = detectZone(e.clientX, e.clientY);
    if (zone) showSnapPreview(zone);
    else hideSnapPreview();
    drag.pendingZone = zone;
  };

  const onPointerUp = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { el, record, pendingZone, pointerId } = drag;
    el.classList.remove("window--dragging");
    try { el.releasePointerCapture(pointerId); } catch { /* no-op */ }
    hideSnapPreview();
    if (pendingZone) applySnap(record, pendingZone);
    drag = null;
  };

  const onControlClick = (e) => {
    const button = e.target.closest("[data-action]");
    if (!button) return;
    const record = findRecord(button.closest(".window"));
    if (!record) return;
    const { action } = button.dataset;

    if (action === "min") {
      setMinimized(record, true);
      App.taskbar.sync();
    } else if (action === "max") {
      if (record.maximized || record.snapped === "max") {
        unsnap(record);
        fitInViewport(record.el);
      } else {
        applySnap(record, "max");
      }
      focus(record.el);
    } else if (action === "close") {
      close(record);
    } else if (action === "back") {
      back(record);
    } else if (action === "crumb") {
      navigate(record.el, pathTo(record.folder)[Number(button.dataset.index)]);
    }
  };

  const onViewportResize = () => {
    openWindows.forEach((record) => {
      if (record.minimized) return;
      if (record.snapped || record.maximized) {
        applySnap(record, record.snapped || "max");
        return;
      }
      fitInViewport(record.el);
    });
  };

  const init = () => {
    layer = byId("windowsLayer");
    layer.addEventListener("pointerdown", onPointerDown);
    layer.addEventListener("click", onControlClick);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", onViewportResize);

    App.items.delegate(layer, (e) => {
      const content = e.target.closest(".window__content");
      return content ? findRecord(content.closest(".window"))?.folder : null;
    });
  };

  App.windows = {
    init, toggle, navigate, closeAll, refresh, focus, isTop, setMinimized, titleOf,
    list: () => [...openWindows]
  };
})();
