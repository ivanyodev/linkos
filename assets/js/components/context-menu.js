(() => {
  const { byId, createElement } = App.utils;
  let menu;
  let currentItems = [];

  const close = () => menu.classList.remove("context-menu--open");

  const open = (x, y, items) => {
    currentItems = items;
    menu.replaceChildren(...items.map((item, index) => {
      if (item.type === "separator") {
        return createElement("div", "context-menu__separator", { role: "separator" });
      }
      const modifier = item.danger ? " context-menu__button--danger" : "";
      const btn = createElement("button", `context-menu__button${modifier}`, {
        type: "button"
      });
      const tone = item.tone || "default";
      btn.innerHTML = `<i class="${item.icon} context-menu__icon context-menu__icon--${tone}" aria-hidden="true"></i><span>${item.label}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        close();
        item.onClick?.();
      });
      btn.dataset.index = index;
      return btn;
    }));

    menu.classList.add("context-menu--open");
    const pad = 8;
    const { width, height } = menu.getBoundingClientRect();
    const left = Math.min(x, window.innerWidth - width - pad);
    const top = Math.min(y, window.innerHeight - height - pad);
    menu.style.left = `${Math.max(pad, left)}px`;
    menu.style.top = `${Math.max(pad, top)}px`;
  };

  const init = () => {
    menu = byId("contextMenu");
  };

  App.contextMenu = { init, open, close };
})();
