// Ventana de Configuración: genera un grupo de radios por cada campo del esquema.
(() => {
  const { byId, createElement } = App.utils;
  let dialog;

  const close = () => dialog.classList.remove("dialog--open");

  const createOption = (key, value, label, selected) => {
    const row = createElement("label", "settings__option");
    const radio = createElement("input", "settings__radio", {
      type: "radio", name: key, value, checked: value === selected
    });
    row.append(radio, createElement("span", "", { textContent: label }));
    return row;
  };

  const createSelect = (key, field, selected) => {
    const row = createElement("label", "settings__option");
    const select = createElement("select", "settings__select", { name: key });
    select.append(...Object.entries(field.options).map(([value, option]) =>
      createElement("option", "", { value, textContent: option.label })));
    select.value = selected;
    row.append(createElement("span", "", { textContent: field.label }), select);
    return row;
  };

  const createSwitch = (key, field, selected) => {
    const row = createElement("label", "settings__option");
    const input = createElement("input", "settings__switch", {
      type: "checkbox", name: key, checked: selected === "true"
    });
    input.setAttribute("role", "switch");
    row.append(input, createElement("span", "", { textContent: field.label }));
    return row;
  };

  // Muestras de color predefinidas más el selector libre.
  const createSwatches = (key, field, selected) => {
    const list = createElement("div", "settings__swatches");
    list.append(...Object.entries(field.options).map(([value, option]) => {
      const row = createElement("label", "settings__swatch", { title: option.label });
      const radio = createElement("input", "visually-hidden", {
        type: "radio", name: key, value, checked: value === selected
      });
      const chip = createElement("span", "settings__chip");
      chip.style.background = option.color ?? "linear-gradient(135deg, #2f8fdc 50%, #f4b400 50%)";
      row.append(radio, chip, createElement("span", "visually-hidden", { textContent: option.label }));
      return row;
    }));

    const isCustom = !field.options[selected];
    const custom = createElement("label", "settings__option");
    const picker = createElement("input", "settings__picker", {
      type: "color", value: isCustom ? selected : field.options[selected].color ?? "#2f8fdc"
    });
    picker.dataset.field = key;
    picker.classList.toggle("settings__picker--selected", isCustom);
    custom.append(picker, createElement("span", "", { textContent: "Color personalizado" }));
    return [createElement("span", "", { textContent: field.label }), list, custom];
  };

  const controls = {
    select: (key, field, selected) => [createSelect(key, field, selected)],
    switch: (key, field, selected) => [createSwitch(key, field, selected)],
    swatches: createSwatches,
    radio: (key, field, selected) => Object.entries(field.options).map(([value, option]) =>
      createOption(key, value, option.label, selected))
  };

  const render = () => {
    const settings = App.theme.getSettings();
    byId("settingsFields").replaceChildren(
      ...Object.entries(App.themeProfiles.SCHEMA).map(([key, field]) => {
        const group = createElement("fieldset", "settings__group");
        group.append(
          createElement("legend", "settings__legend", { textContent: field.group ?? field.label }),
          ...controls[field.control ?? "radio"](key, field, settings[key])
        );
        return group;
      })
    );
  };

  const open = () => {
    render();
    dialog.classList.add("dialog--open");
    dialog.querySelector("input:checked").focus();
  };

  const init = () => {
    dialog = byId("settingsDialog");
    byId("menuSettingsBtn").addEventListener("click", () => {
      App.startMenu.close();
      open();
    });
    const fields = byId("settingsFields");

    // El selector libre aplica el color mientras se elige, sin repintar la ventana.
    const onPick = ({ target }) => {
      App.theme.set(target.dataset.field, target.value);
      target.classList.add("settings__picker--selected");
      fields.querySelectorAll(`input[name="${target.dataset.field}"]`)
        .forEach((radio) => { radio.checked = false; });
    };

    fields.addEventListener("input", (e) => {
      if (e.target.type === "color") onPick(e);
    });
    fields.addEventListener("change", (e) => {
      const { target } = e;
      if (target.type === "color") return onPick(e);
      App.theme.set(target.name, target.type === "checkbox" ? String(target.checked) : target.value);
      if (target.type === "radio") {
        fields.querySelector(".settings__picker")?.classList.remove("settings__picker--selected");
      }
    });
    dialog.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) close();
    });
  };

  App.settings = { init, close };
})();
