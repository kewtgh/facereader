const { validPath } = await import("./site-paths.mjs" + new URL(import.meta.url).search);
const archive = document.querySelector("[data-fr-archive]");
const toolbar = document.querySelector("[data-fr-archive-tools]");
const field = toolbar.querySelector("input");
const buttons = [...toolbar.querySelectorAll("[data-topic]")];
const labels = new Map(buttons.map(button => [button.dataset.topic, button.dataset]));
const results = document.getElementById("archive-results");
const rows = results.querySelector("[data-fr-archive-rows]");
const status = results.querySelector("[role=status]");
const retry = results.querySelector("[data-fr-archive-retry]");
const pager = results.querySelector(".fr-filter-pages");
const pageButtons = [...pager.querySelectorAll("[data-fr-page]")];
const template = document.getElementById("archive-result-template");
const perPage = Number(archive.dataset.perPage);
const index = new URL(archive.dataset.indexUrl, location.href);
index.search = new URL(import.meta.url).search;

let catalog;
let generation = 0;
let currentPage = 1;

function loadCatalog() {
  catalog ??= fetch(index, { signal: AbortSignal.timeout(15000) }).then(async response => {
    if (!response.ok) throw new Error("Archive index unavailable");
    const data = await response.json();
    const posts = Object.values(data).flatMap(category => category.posts);
    if (!posts.length || !posts.every(post => post && validPath(post.url) &&
      ["zh", "en"].includes(post.language) && Number.isInteger(post.position) &&
      typeof post.title === "string" && typeof post.excerpt === "string" &&
      typeof post.date === "string" && /^\d{4}-\d\d-\d\d$/.test(post.date) &&
      Array.isArray(post.pillars) && Array.isArray(post.tags) && typeof post.searchable === "boolean")) {
      throw new Error("Invalid archive index");
    }
    return [...new Map(posts.map(post => [post.url, post])).values()].sort((a, b) => a.position - b.position);
  }).catch(error => {
    catalog = null;
    throw error;
  });
  return catalog;
}

function renderCard(post, language) {
  const row = template.content.firstElementChild.cloneNode(true);
  row.lang = language;
  const title = row.querySelector("h3 a");
  title.href = post.url;
  title.textContent = post.title;
  const pillar = row.querySelector(".fr-posts-card__pillar");
  pillar.textContent = labels.get(post.pillars[0])?.[language === "en" ? "frI18nEn" : "frI18nZh"] || "";
  pillar.hidden = !pillar.textContent;
  const excerpt = row.querySelector(".fr-posts-card__excerpt");
  excerpt.textContent = post.excerpt;
  excerpt.hidden = !post.excerpt;
  const reading = row.querySelector(".fr-posts-card__meta");
  reading.hidden = !post.read_minutes;
  if (!reading.hidden) reading.textContent = post.read_minutes + (language === "en" ? " min read" : " 分钟阅读");
  const date = row.querySelector("time");
  date.dateTime = date.textContent = post.date;
  if (validPath(post.cover) || (typeof post.cover === "string" && post.cover.startsWith("https://"))) {
    const link = document.createElement("a");
    link.href = post.url;
    link.className = "fr-posts-card__image";
    link.tabIndex = -1;
    link.setAttribute("aria-hidden", "true");
    const image = document.createElement("img");
    image.src = post.cover;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    link.append(image);
    row.prepend(link);
    row.classList.add("fr-posts-card--image");
  }
  return row;
}

function readState() {
  const params = new URLSearchParams(location.search);
  const topic = params.get("topic");
  return {
    topic: labels.has(topic) ? topic : "",
    query: (params.get("q") || "").trim().slice(0, field.maxLength),
    page: Math.max(1, Number.parseInt(params.get("p"), 10) || 1),
  };
}

function writeState({ topic, query, page }, replace = false) {
  const url = new URL(location.href);
  for (const [key, value] of [["topic", topic], ["q", query], ["p", page > 1 ? page : ""]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history[replace ? "replaceState" : "pushState"](null, "", url);
}

async function render() {
  const token = ++generation;
  const { topic, query, page } = readState();
  const filtered = Boolean(topic || query);
  const language = document.documentElement.dataset.frUiLang || "zh";
  const english = language === "en";
  toolbar.querySelectorAll("[data-topic]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.topic === topic)));
  archive.classList.toggle("fr-archive-filtered", filtered);
  results.hidden = !filtered;
  if (!filtered) return;
  results.setAttribute("aria-busy", "true");
  status.textContent = english ? "Loading the archive…" : "正在加载文章归档…";
  rows.replaceChildren();
  retry.hidden = pager.hidden = true;

  try {
    const posts = await loadCatalog();
    if (token !== generation) return;
    const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches = posts.filter(post => post.language === language && (!topic || post.pillars.includes(topic)) &&
      (!terms.length || (post.searchable && terms.every(term =>
        [post.title, post.excerpt, ...post.tags].join(" ").toLocaleLowerCase().includes(term)))));
    const pages = Math.ceil(matches.length / perPage);
    currentPage = Math.min(Math.max(1, pages), page);
    const start = (currentPage - 1) * perPage;
    rows.replaceChildren(...matches.slice(start, start + perPage).map(post => renderCard(post, language)));
    status.textContent = matches.length
      ? (english ? matches.length + " matching articles" : "找到 " + matches.length + " 篇文章")
      : (english ? "No matching articles." : "没有符合条件的文章。");
    pager.hidden = pages < 2;
    pager.querySelector("[data-fr-page-number]").textContent = currentPage + " / " + pages;
    pageButtons[0].disabled = currentPage <= 1;
    pageButtons[1].disabled = currentPage >= pages;
  } catch {
    if (token !== generation) return;
    status.textContent = english ? "Could not load the archive filter. Try again." : "归档筛选加载失败，请重试。";
    retry.hidden = false;
  } finally {
    if (token === generation) results.setAttribute("aria-busy", "false");
  }
}

function syncLocation() {
  field.value = readState().query;
  render();
}

function applyQuery(replace) {
  writeState({ ...readState(), query: field.value.trim(), page: 1 }, replace);
  render();
}

buttons.forEach(button => button.addEventListener("click", () => {
  writeState({ ...readState(), topic: button.dataset.topic, page: 1 });
  render();
}));
toolbar.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  applyQuery(false);
});
field.addEventListener("input", () => applyQuery(true));
pageButtons.forEach(button => button.addEventListener("click", async () => {
  writeState({ ...readState(), page: currentPage + Number(button.dataset.frPage) });
  await render();
  status.focus();
}));
retry.addEventListener("click", render);
window.addEventListener("popstate", syncLocation);
document.addEventListener("facereader:ui-language", render);
toolbar.hidden = false;
syncLocation();
