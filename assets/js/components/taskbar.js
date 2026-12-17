(() => {
  const { byId, createElement, escapeHtml } = App.utils;
  const bindings = new WeakMap(); // botón -> { record, wasTop }
  let bar;

  const sync = () => {
    bar.replaceChildren(...App.windows.list().map((record) => {
      const wasTop = App.windows.isTop(record);
      const modifier = wasTop ? " taskbar__task--active" : "";
      const btn = createElement("button", `taskbar__task${modifier}`, { type: "button" });
      btn.setAttribute("aria-pressed", String(wasTop));
      btn.innerHTML = `<i class="fa-solid fa-folder-open taskbar__task-icon" aria-hidden="true"></i><span>${escapeHtml(App.windows.titleOf(record.folder))}</span>`;
      bindings.set(btn, { record, wasTop });
      return btn;
    }));
  };

  const onClick = (e) => {
    const btn = e.target.closest(".taskbar__task");
    if (!btn) return;
    const { record, wasTop } = bindings.get(btn);

    if (record.minimized) {
      App.windows.setMinimized(record, false);
      App.windows.focus(record.el);
    } else if (wasTop) {
      App.windows.setMinimized(record, true);
    } else {
      App.windows.focus(record.el);
    }
    sync();
  };

  const updateClock = () => {
    const now = new Date();
    const { locale } = App.config;
    const time = now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const date = now.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
    byId("trayClock").innerHTML = `${time}<br />${date}`;
  };

  const init = () => {
    bar = byId("taskbarWindows");
    bar.addEventListener("click", onClick);
    updateClock();
    setInterval(updateClock, 1000);
  };

  App.taskbar = { init, sync };
})();
