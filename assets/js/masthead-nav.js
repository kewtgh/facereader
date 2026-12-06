(() => {
  const header = document.querySelector(".masthead");
  if (!header) return;

  const menu = header.querySelector(".fr-menu-toggle");
  const nav = document.getElementById("site-nav");
  const mobile = matchMedia("(max-width: 680px)");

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
  const viewport = window.visualViewport;
  const root = document.documentElement;
  let opener;
  let scrollPosition;
  let backdropPointer;

  function fitSearch() {
    if (viewport?.scale === 1) {
      dialog.style.setProperty("--fr-search-height", `${viewport.height}px`);
      dialog.style.setProperty("--fr-search-top", `${viewport.offsetTop}px`);
    } else {
      dialog.style.removeProperty("--fr-search-height");
      dialog.style.removeProperty("--fr-search-top");
    }
  }

  function openSearch(trigger) {
    if (dialog.open) return;
    opener = trigger;
    scrollPosition = { top: window.scrollY, left: window.scrollX, behavior: "instant" };
    root.classList.toggle("fr-search-gutter", window.innerWidth > root.clientWidth);
    root.classList.add("fr-search-open");
    fitSearch();
    viewport?.addEventListener("resize", fitSearch);
    viewport?.addEventListener("scroll", fitSearch);
    dialog.showModal();
    dialog.classList.add("is--visible");
    dialog.setAttribute("aria-hidden", "false");
    searchToggle.setAttribute("aria-expanded", "true");
    document.dispatchEvent(new CustomEvent("facereader:search-open"));
    (dialog.querySelector("input[type=search]") || closeSearch).focus({ preventScroll: true });
    window.scrollTo(scrollPosition);
  }

  searchToggle.addEventListener("click", () => openSearch(searchToggle));
  document.querySelectorAll("[data-fr-open-search]").forEach(trigger => { trigger.hidden = false; });
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-fr-open-search]");
    if (trigger) openSearch(trigger);
  });
  closeSearch.addEventListener("click", () => dialog.close());
  function isBackdrop(event) {
    if (event.target !== dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right || event.clientY < bounds.top || event.clientY >= bounds.bottom;
  }
  dialog.addEventListener("pointerdown", event => {
    backdropPointer = event.isPrimary && event.button === 0 && isBackdrop(event) ? event.pointerId : undefined;
  });
  dialog.addEventListener("pointerup", event => {
    if (event.pointerId === backdropPointer && isBackdrop(event)) dialog.close();
    backdropPointer = undefined;
  });
  dialog.addEventListener("pointercancel", () => { backdropPointer = undefined; });
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.isComposing) {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    viewport?.removeEventListener("resize", fitSearch);
    viewport?.removeEventListener("scroll", fitSearch);
    root.classList.remove("fr-search-open", "fr-search-gutter");
    backdropPointer = undefined;
    dialog.classList.remove("is--visible");
    dialog.setAttribute("aria-hidden", "true");
    searchToggle.setAttribute("aria-expanded", "false");
    if (scrollPosition) window.scrollTo(scrollPosition);
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
})();
