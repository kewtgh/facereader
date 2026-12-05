(() => {
  const header = document.querySelector(".masthead");
  if (!header) return;

  const menu = header.querySelector(".fr-menu-toggle");
  const nav = document.getElementById("site-nav");
  const mobile = matchMedia("(max-width: 760px)");

  function setMenu(open) {
    header.classList.toggle("fr-menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
  }

  menu.addEventListener("click", () => setMenu(!header.classList.contains("fr-menu-open")));
  mobile.addEventListener("change", () => setMenu(false));
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
  header.addEventListener("click", event => {
    if (mobile.matches && event.target.closest("[data-fr-ui-lang-option]")) {
      setMenu(false);
      menu.focus();
    }
  });
  header.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !header.classList.contains("fr-menu-open")) return;
    setMenu(false);
    menu.focus();
  });

  const dialog = document.getElementById("site-search");
  if (!dialog) return;
  const searchToggle = header.querySelector(".search__toggle");
  const closeSearch = dialog.querySelector("[data-fr-close-search]");
  let opener;

  function openSearch(trigger) {
    if (dialog.open) return;
    opener = trigger;
    dialog.showModal();
    dialog.classList.add("is--visible");
    dialog.setAttribute("aria-hidden", "false");
    searchToggle.setAttribute("aria-expanded", "true");
    document.dispatchEvent(new CustomEvent("facereader:search-open"));
    dialog.querySelector("input[type=search]")?.focus();
  }

  searchToggle.addEventListener("click", () => openSearch(searchToggle));
  document.querySelectorAll("[data-fr-open-search]").forEach(trigger => { trigger.hidden = false; });
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-fr-open-search]");
    if (trigger) openSearch(trigger);
  });
  closeSearch.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dialog.classList.remove("is--visible");
    dialog.setAttribute("aria-hidden", "true");
    searchToggle.setAttribute("aria-expanded", "false");
    if (opener?.isConnected) opener.focus();
  });
})();
