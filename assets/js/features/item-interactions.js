// Delegación de eventos: selección múltiple, marquee, menús y DnD.
(() => {
  const { createElement, rectsIntersect } = App.utils;
  const bindings = new WeakMap(); // elemento -> { kind, item, parent }

  // Selección múltiple: ids de ítems seleccionados en el contenedor activo.
  const selected = new Map(); // id -> { kind, item, parent, el }

  const BLOCKS = ["desktop-item", "subfolder-pill", "link-card"];

  const register = (el, data) => {
    el.dataset.item = data.kind;
    el.dataset.itemId = data.item.id;
    bindings.set(el, data);
    if (App.clipboard.isCut(data.item.id)) {
      const block = BLOCKS.find((name) => el.classList.contains(name));
      if (block) el.classList.add(`${block}--cut`);
    }
    if (selected.has(data.item.id)) {
      const block = BLOCKS.find((name) => el.classList.contains(name));
      if (block) el.classList.add(`${block}--selected`);
      selected.set(data.item.id, { ...data, el });
    }
    return el;
  };

  const find = (target) => {
    const node = target instanceof Element ? target : target.parentElement;
    const el = node?.closest("[data-item]");
    return el ? { el, ...bindings.get(el) } : null;
  };

  const dropClass = (el) =>
    el.classList.contains("subfolder-pill") ? "subfolder-pill--drop-target" : "desktop-item--drop-target";

  const clearDropTargets = () => {
    document.querySelectorAll(".desktop-item--drop-target, .subfolder-pill--drop-target")
      .forEach((el) => el.classList.remove(dropClass(el)));
  };

  const clearSelection = () => {
    selected.clear();
    BLOCKS.forEach((block) => {
      document.querySelectorAll(`.${block}--selected`)
        .forEach((el) => el.classList.remove(`${block}--selected`));
    });
  };

  const applySelectedClass = (el, on) => {
    const block = BLOCKS.find((name) => el.classList.contains(name));
    if (!block) return;
    el.classList.toggle(`${block}--selected`, on);
  };

  const selectOne = (match, { additive = false } = {}) => {
    if (!additive) clearSelection();
    if (additive && selected.has(match.item.id)) {
      selected.delete(match.item.id);
      applySelectedClass(match.el, false);
      return;
    }
    selected.set(match.item.id, { kind: match.kind, item: match.item, parent: match.parent, el: match.el });
    applySelectedClass(match.el, true);
  };

  const selectMany = (matches) => {
    clearSelection();
    matches.forEach((match) => {
      selected.set(match.item.id, { kind: match.kind, item: match.item, parent: match.parent, el: match.el });
      applySelectedClass(match.el, true);
    });
  };

  const getSelection = () => [...selected.values()].map(({ kind, item, parent }) => ({ kind, item, parent, id: item.id }));

  const pasteOption = (folder) => (App.clipboard.canPasteInto(folder)
    ? [{ label: "Pegar", icon: "fa-regular fa-paste", tone: "paste", onClick: () => App.clipboard.paste(folder) }]
    : []);

  const sortOptions = (folder) => {
    const current = folder.sort || App.utils.defaultSort();
    const mark = (by, direction) =>
      current.by === by && current.direction === direction ? " ✓" : "";
    return [
      { type: "separator" },
      {
        label: `Nombre (A–Z)${mark("name", "asc")}`,
        icon: "fa-solid fa-arrow-down-a-z",
        tone: "sort",
        onClick: () => App.actions.setSort(folder, "name", "asc")
      },
      {
        label: `Nombre (Z–A)${mark("name", "desc")}`,
        icon: "fa-solid fa-arrow-up-z-a",
        tone: "sort",
        onClick: () => App.actions.setSort(folder, "name", "desc")
      },
      {
        label: `Fecha (antiguos)${mark("createdAt", "asc")}`,
        icon: "fa-solid fa-clock-rotate-left",
        tone: "sort",
        onClick: () => App.actions.setSort(folder, "createdAt", "asc")
      },
      {
        label: `Fecha (recientes)${mark("createdAt", "desc")}`,
        icon: "fa-solid fa-clock",
        tone: "sort",
        onClick: () => App.actions.setSort(folder, "createdAt", "desc")
      }
    ];
  };

  const itemMenu = (match) => {
    const selection = getSelection();
    const multi = selection.length > 1 && selection.some((s) => s.id === match.item.id);
    const targets = multi ? selection : [{ kind: match.kind, item: match.item, parent: match.parent, id: match.item.id }];

    if (multi) {
      return [
        {
          label: `Cortar (${targets.length})`,
          icon: "fa-solid fa-scissors",
          tone: "cut",
          onClick: () => App.clipboard.cut(targets)
        },
        {
          label: `Copiar (${targets.length})`,
          icon: "fa-regular fa-copy",
          tone: "copy",
          onClick: () => App.clipboard.copy(targets)
        },
        {
          label: `Eliminar (${targets.length})`,
          icon: "fa-solid fa-trash-can",
          tone: "delete",
          danger: true,
          onClick: () => {
            App.actions.deleteMany(targets);
            clearSelection();
          }
        }
      ];
    }

    const { kind, item, parent } = match;
    const isFolder = kind === "folder";
    const noun = isFolder ? "carpeta" : "acceso directo";
    const copyUrl = isFolder
      ? []
      : [{
          label: "Copiar URL",
          icon: "fa-solid fa-link",
          tone: "link",
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(item.url);
            } catch {
              prompt("Copia esta URL:", item.url);
            }
          }
        }];
    const editLink = isFolder
      ? []
      : [{
          label: "Editar enlace",
          icon: "fa-solid fa-pen",
          tone: "edit",
          onClick: () => App.dialogs.openEditLink(item)
        }];

    return [
      ...copyUrl,
      ...editLink,
      {
        label: "Cortar",
        icon: "fa-solid fa-scissors",
        tone: "cut",
        onClick: () => App.clipboard.cut([{ kind, id: item.id }])
      },
      {
        label: "Copiar",
        icon: "fa-regular fa-copy",
        tone: "copy",
        onClick: () => App.clipboard.copy([{ kind, id: item.id }])
      },
      ...(isFolder ? pasteOption(item) : []),
      {
        label: `Renombrar ${noun}`,
        icon: "fa-solid fa-pen-to-square",
        tone: "rename",
        onClick: () => App.dialogs.openName(isFolder ? "rename-folder" : "rename-link", item, parent)
      },
      {
        label: "Propiedades",
        icon: "fa-solid fa-circle-info",
        tone: "props",
        onClick: () => App.dialogs.openProps(kind, item, parent)
      },
      {
        label: `Eliminar ${noun}`,
        icon: "fa-solid fa-trash-can",
        tone: "delete",
        danger: true,
        onClick: () => {
          if (isFolder) App.actions.deleteFolder(item.id, parent);
          else App.actions.deleteLink(item.id, parent);
          clearSelection();
        }
      }
    ];
  };

  const folderMenu = (folder) => [
    ...pasteOption(folder),
    { label: "Agregar acceso directo", icon: "fa-solid fa-link", tone: "link", onClick: () => App.dialogs.openShortcut(folder) },
    { label: "Agregar carpeta", icon: "fa-solid fa-folder-plus", tone: "folder", onClick: () => App.dialogs.openName("add-folder", null, folder) },
    ...sortOptions(folder)
  ];

  const openItem = ({ el, kind, item }) => {
    if (kind !== "folder") return window.open(item.url, "_blank", "noopener,noreferrer");
    const win = el.closest(".window");
    if (win) App.windows.navigate(win, item);
    else App.windows.toggle(item);
  };

  // ——— Marquee (área de selección por arrastre) ———
  let marquee = null; // { root, box, startX, startY, folder }

  const ensureMarqueeBox = () => {
    let box = document.getElementById("selectionBox");
    if (!box) {
      box = createElement("div", "selection-box", { id: "selectionBox" });
      document.body.append(box);
    }
    return box;
  };

  const updateMarquee = (clientX, clientY) => {
    if (!marquee) return;
    const x1 = Math.min(marquee.startX, clientX);
    const y1 = Math.min(marquee.startY, clientY);
    const x2 = Math.max(marquee.startX, clientX);
    const y2 = Math.max(marquee.startY, clientY);
    const box = marquee.box;
    box.style.left = `${x1}px`;
    box.style.top = `${y1}px`;
    box.style.width = `${x2 - x1}px`;
    box.style.height = `${y2 - y1}px`;
    box.classList.add("selection-box--visible");
  };

  const finishMarquee = (clientX, clientY) => {
    if (!marquee) return;
    const x1 = Math.min(marquee.startX, clientX);
    const y1 = Math.min(marquee.startY, clientY);
    const x2 = Math.max(marquee.startX, clientX);
    const y2 = Math.max(marquee.startY, clientY);
    const area = { left: x1, top: y1, right: x2, bottom: y2 };
    const dragged = (x2 - x1) > 4 || (y2 - y1) > 4;

    marquee.box.classList.remove("selection-box--visible");
    marquee.box.style.width = "0";
    marquee.box.style.height = "0";

    if (dragged) {
      const scope = marquee.root;
      const matches = [...scope.querySelectorAll("[data-item]")]
        .map((el) => {
          const data = bindings.get(el);
          if (!data) return null;
          // Solo ítems del mismo contenedor visual (no ventanas al seleccionar escritorio).
          if (!scope.contains(el)) return null;
          const r = el.getBoundingClientRect();
          if (!rectsIntersect(area, r)) return null;
          return { el, ...data };
        })
        .filter(Boolean);
      selectMany(matches);
    } else {
      clearSelection();
    }

    marquee = null;
  };

  // getEmptyAreaFolder(event): carpeta del área vacía pulsada, o null.
  const delegate = (root, getEmptyAreaFolder) => {
    root.addEventListener("click", (e) => {
      if (e.defaultPrevented) return;
      const match = find(e.target);
      if (!match) {
        // Clic en vacío sin arrastre ya se limpia en pointerup del marquee.
        return;
      }
      e.preventDefault();
      selectOne(match, { additive: e.ctrlKey || e.metaKey });
      if (e.detail === 0) openItem(match);
    });

    root.addEventListener("dblclick", (e) => {
      const match = find(e.target);
      if (match) openItem(match);
    });

    root.addEventListener("auxclick", (e) => {
      if (e.button === 1 && find(e.target)) e.preventDefault();
    });

    root.addEventListener("contextmenu", (e) => {
      const match = find(e.target);
      const folder = match ? null : getEmptyAreaFolder(e);
      if (!match && !folder) return;
      e.preventDefault();
      e.stopPropagation();
      if (match && !selected.has(match.item.id)) selectOne(match);
      App.contextMenu.open(e.clientX, e.clientY, match ? itemMenu(match) : folderMenu(folder));
    });

    root.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      if (find(e.target)) return;
      // No iniciar marquee desde controles de ventana / título.
      if (e.target.closest(".window__titlebar, .window__nav, .window__control, .taskbar, .start-menu, .dialog, .context-menu")) return;
      const folder = getEmptyAreaFolder(e);
      if (!folder) return;
      e.preventDefault();
      marquee = {
        root,
        folder,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        box: ensureMarqueeBox()
      };
      updateMarquee(e.clientX, e.clientY);
      try { root.setPointerCapture(e.pointerId); } catch { /* no-op */ }
    });

    root.addEventListener("dragstart", (e) => {
      const match = find(e.target);
      if (!match) return;
      // Si el ítem arrastrado forma parte de la selección múltiple, mover todos.
      const selection = getSelection();
      const group = selection.length && selection.some((s) => s.id === match.item.id)
        ? selection
        : [{ kind: match.kind, item: match.item, parent: match.parent, id: match.item.id }];

      App.state.draggedLink = {
        items: group.map(({ kind, id, parent, item }) => ({ kind, id, parent, item })),
        // compat
        linkId: match.kind === "link" ? match.item.id : null,
        sourceFolder: match.parent
      };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", match.item.id);
    });

    root.addEventListener("dragend", () => {
      App.state.draggedLink = null;
      clearDropTargets();
    });

    root.addEventListener("dragover", (e) => {
      const match = find(e.target);
      const dragged = App.state.draggedLink;
      if (match?.kind !== "folder" || !dragged) return;
      const movingIds = new Set((dragged.items || []).map((i) => i.id));
      if (movingIds.has(match.item.id)) return;
      e.preventDefault();
      match.el.classList.add(dropClass(match.el));
    });

    root.addEventListener("dragleave", (e) => {
      const match = find(e.target);
      if (match?.kind === "folder") match.el.classList.remove(dropClass(match.el));
    });

    root.addEventListener("drop", (e) => {
      const match = find(e.target);
      if (match?.kind !== "folder") return;
      e.preventDefault();
      e.stopPropagation();
      match.el.classList.remove(dropClass(match.el));
      const dragged = App.state.draggedLink;
      if (!dragged) return;
      const entries = (dragged.items || []).map(({ kind, id, parent }) => ({ kind, id, parent }));
      if (entries.length) App.actions.moveMany(entries, match.item);
      else if (dragged.linkId) App.actions.moveLink(dragged.linkId, dragged.sourceFolder, match.item);
      App.state.draggedLink = null;
      clearSelection();
    });
  };

  // Listeners globales del marquee (Pointer Events: ratón, dedo y lápiz).
  window.addEventListener("pointermove", (e) => {
    if (!marquee || e.pointerId !== marquee.pointerId) return;
    updateMarquee(e.clientX, e.clientY);
  });

  window.addEventListener("pointerup", (e) => {
    if (!marquee || e.pointerId !== marquee.pointerId) return;
    const { root, pointerId } = marquee;
    try { root.releasePointerCapture(pointerId); } catch { /* no-op */ }
    finishMarquee(e.clientX, e.clientY);
  });

  window.addEventListener("pointercancel", (e) => {
    if (!marquee || e.pointerId !== marquee.pointerId) return;
    const { root, pointerId } = marquee;
    try { root.releasePointerCapture(pointerId); } catch { /* no-op */ }
    finishMarquee(e.clientX, e.clientY);
  });

  App.items = {
    register,
    delegate,
    clearSelection,
    getSelection,
    selectOne
  };
})();
