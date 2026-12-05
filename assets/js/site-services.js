(function () {
  var copy = {
    zh: { commentsLoading: "正在加载 Disqus 评论…", commentsFailed: "评论未能加载。可以重试；第三方服务可能被浏览器或网络阻止。", commentsRetry: "重试加载评论" },
    en: { commentsLoading: "Loading Disqus comments…", commentsFailed: "Comments could not load. Retry; your browser or network may block this service.", commentsRetry: "Retry loading comments" }
  };
  function update() {
    document.querySelectorAll("[data-fr-disqus]").forEach(function (root) {
      var state = root.dataset.frCommentState;
      var messages = copy[root.lang.slice(0, 2) === "en" ? "en" : "zh"];
      var statusKey = state === "loading" ? "commentsLoading" : state === "failed" ? "commentsFailed" : "";
      root.querySelector("[data-fr-comment-status]").textContent = messages[statusKey] || "";
      if (state === "failed") root.querySelector("button").textContent = messages.commentsRetry;
    });
  }
  function loadAnalytics() {
    var meta = document.querySelector('meta[name="facereader-analytics-id"]');
    if (!meta || !meta.content || navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    function withoutParameters(value) {
      if (!value) return "";
      try { var url = new URL(value, location.href); return url.origin + url.pathname; }
      catch (error) { return ""; }
    }
    window.gtag("js", new Date());
    window.gtag("config", meta.content, { anonymize_ip: true, page_location: withoutParameters(location.href), page_referrer: withoutParameters(document.referrer) });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(meta.content);
    if (document.readyState === "complete") document.head.appendChild(script);
    else window.addEventListener("load", function () { document.head.appendChild(script); }, { once: true });
  }
  function loadComments(root) {
    if (["loading", "loaded"].indexOf(root.dataset.frCommentState) >= 0 || !/^[a-z0-9-]+$/i.test(root.dataset.frDisqus)) return;
    var button = root.querySelector("button");
    button.disabled = true;
    root.dataset.frCommentState = "loading";
    update();
    window.disqus_config = function () {
      this.page.url = root.dataset.frCommentUrl;
      this.page.identifier = root.dataset.frCommentId;
      this.page.title = root.dataset.frCommentTitle;
    };
    var script = document.createElement("script");
    var thread = document.getElementById("disqus_thread");
    var settled = false;
    var timer = setTimeout(fail, 15000);
    var observer = new MutationObserver(function () {
      if (settled || !thread.querySelector("iframe")) return;
      settled = true;
      clearTimeout(timer);
      observer.disconnect();
      root.dataset.frCommentState = "loaded";
      button.hidden = true;
      update();
    });
    observer.observe(thread, { childList: true, subtree: true });
    function fail() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      observer.disconnect();
      script.remove();
      root.dataset.frCommentState = "failed";
      button.disabled = false;
      update();
    }
    script.src = "https://" + root.dataset.frDisqus + ".disqus.com/embed.js";
    script.async = true;
    script.onerror = fail;
    document.head.appendChild(script);
  }
  function init() {
    document.querySelectorAll("[data-fr-disqus]").forEach(function (root) {
      root.querySelector("button").hidden = false;
      root.querySelector("button").addEventListener("click", function () { loadComments(root); });
    });
    update();
    loadAnalytics();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
