(function () {
  "use strict";

  var POSTERS = window.POSTERS || [];
  var byId = {};
  POSTERS.forEach(function (p) { byId[p.id] = p; });

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function venue(p) { return [p.event, p.location].filter(Boolean).join(" · "); }
  function monthYear(d) {
    var dt = new Date(d + "T00:00:00");
    return isNaN(dt) ? d : dt.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  /* ---------- card ---------- */
  function thumb(p, cls) {
    if (p.thumbnail) {
      return '<img class="' + cls + '" src="' + esc(p.thumbnail) + '" alt="First page of ' + esc(p.title) + '" loading="lazy">';
    }
    return '<div class="' + cls + ' placeholder">' + esc(p.type) + "</div>";
  }
  function card(p) {
    return '<button class="card" type="button" data-type="' + esc(p.type) + '" data-id="' + esc(p.id) + '">' +
      '<div class="thumb-wrap">' + thumb(p, "thumb") + "</div>" +
      '<div class="body">' +
        '<div class="meta"><span class="pill">' + esc(p.type) + "</span><b>" + esc(p.year) + "</b></div>" +
        "<h3>" + esc(p.title) + "</h3>" +
        '<div class="venue">' + esc(p.event || p.institution) + "</div>" +
        '<div class="tags">' + (p.topics || []).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
      "</div></button>";
  }

  /* ---------- BibTeX ---------- */
  function bibtex(p) {
    var first = (p.authors || "author").split(",")[0].trim().split(" ").pop().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
    var word = (p.title || "").split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");
    var lines = [
      "@misc{" + first + p.year + word + ",",
      "  title        = {" + p.title + "},",
      "  author       = {" + (p.authors || "").replace(/, /g, " and ") + "},",
      "  year         = {" + p.year + "},",
      "  howpublished = {" + [p.type, p.event, p.institution].filter(Boolean).join(", ") + "},"
    ];
    if (p.doi) lines.push("  doi          = {" + p.doi + "},");
    lines.push("  url          = {" + location.origin + p.url + "}");
    lines.push("}");
    return lines.join("\n");
  }
  function cite(id) {
    var p = byId[id];
    if (!p) return;
    var text = bibtex(p);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { toast("BibTeX copied to clipboard"); },
        function () { window.prompt("Copy the BibTeX entry:", text); });
    } else {
      window.prompt("Copy the BibTeX entry:", text);
    }
  }

  /* ---------- modal ---------- */
  var overlay = document.getElementById("overlay");
  var lastFocus = null;

  function detailHTML(p) {
    var facts = [
      ["Event", p.event], ["Institution", p.institution], ["Advisor", p.advisor],
      ["Location", p.location], ["Date", monthYear(p.date)], ["Topics", (p.topics || []).join(", ")]
    ].filter(function (f) { return f[1]; })
     .map(function (f) { return "<dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("");
    var btns = "";
    if (p.pdf) {
      btns += '<a class="btn primary" href="' + esc(p.pdf) + '" download>⤓ Download PDF</a>';
      btns += '<a class="btn" href="' + esc(p.pdf) + '" target="_blank" rel="noopener">⛶ View full screen</a>';
    }
    if (p.doi) btns += '<a class="btn" href="https://doi.org/' + esc(p.doi) + '">DOI</a>';
    btns += '<button class="btn" type="button" data-cite="' + esc(p.id) + '">Cite (BibTeX)</button>';
    if (p.code) btns += '<a class="btn" href="' + esc(p.code) + '">Code</a>';
    btns += '<a class="btn" href="' + esc(p.url) + '">Poster page →</a>';

    return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-title" data-type="' + esc(p.type) + '">' +
      '<button class="x" type="button" aria-label="Close">✕</button>' +
      '<div class="detail">' +
        '<div class="detail-left">' + (p.thumbnail ? '<a href="' + esc(p.pdf || p.url) + '" target="_blank" rel="noopener"><img class="detail-img" src="' + esc(p.thumbnail) + '" alt="First page of ' + esc(p.title) + '"></a>' : "") + "</div>" +
        '<div class="detail-right">' +
          '<span class="kicker">' + esc(p.type) + " · " + esc(p.year) + "</span>" +
          '<h2 id="m-title">' + esc(p.title) + "</h2>" +
          (p.authors ? '<p class="who">' + esc(p.authors) + "</p>" : "") +
          '<dl class="facts">' + facts + "</dl>" +
          (p.abstract ? '<h4>Abstract</h4><p class="abs">' + esc(p.abstract) + "</p>" : "") +
          '<div class="actions">' + btns + "</div>" +
        "</div>" +
      "</div></div>";
  }
  function openPoster(id, push) {
    var p = byId[id];
    if (!p || !overlay) return;
    lastFocus = document.activeElement;
    overlay.innerHTML = detailHTML(p);
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    overlay.querySelector(".x").focus();
    if (push !== false && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  }
  function closePoster(push) {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    overlay.innerHTML = "";
    document.body.style.overflow = "";
    if (push !== false && location.hash) history.pushState(null, "", location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  if (overlay) {
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target.closest(".x")) closePoster();
    });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePoster(); });
  window.addEventListener("popstate", function () {
    var id = location.hash.slice(1);
    if (id && byId[id]) openPoster(id, false); else closePoster(false);
  });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-cite]");
    if (c) { cite(c.getAttribute("data-cite")); return; }
    var k = e.target.closest(".card[data-id]");
    if (k) openPoster(k.getAttribute("data-id"));
  });

  /* ---------- home: latest ---------- */
  var latest = document.getElementById("latest");
  if (latest) {
    var n = parseInt(latest.getAttribute("data-limit"), 10) || 4;
    var items = POSTERS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, n);
    latest.innerHTML = items.length ? items.map(card).join("") : '<p class="empty">Coming soon.</p>';
  }

  /* ---------- posters page ---------- */
  var grid = document.getElementById("grid");
  if (grid) {
    var saved = parseInt(localStorage.getItem("cols"), 10);
    var state = { q: "", f: "All", sort: "new", cols: [3, 4, 5].indexOf(saved) >= 0 ? saved : 4 };

    var render = function () {
      var q = state.q.toLowerCase();
      var list = POSTERS.filter(function (p) {
        if (state.f !== "All" && p.type !== state.f) return false;
        if (!q) return true;
        return [p.title, p.event, p.institution, p.location, p.authors, (p.topics || []).join(" "), p.abstract]
          .join(" ").toLowerCase().indexOf(q) >= 0;
      });
      list.sort(function (a, b) {
        if (state.sort === "az") return a.title.localeCompare(b.title);
        if (state.sort === "old") return a.date.localeCompare(b.date);
        return b.date.localeCompare(a.date);
      });
      grid.innerHTML = list.map(card).join("");
      grid.style.setProperty("--cols", state.cols);
      document.getElementById("count").textContent = list.length + (list.length === 1 ? " item" : " items");
      document.getElementById("empty").hidden = list.length > 0;
      document.querySelectorAll("#cols button").forEach(function (b) {
        b.classList.toggle("on", +b.getAttribute("data-c") === state.cols);
      });
    };

    document.getElementById("q").addEventListener("input", function (e) { state.q = e.target.value; render(); });
    document.getElementById("sort").addEventListener("change", function (e) { state.sort = e.target.value; render(); });
    document.querySelectorAll("#filter button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.f = b.getAttribute("data-f");
        document.querySelectorAll("#filter button").forEach(function (x) { x.classList.toggle("on", x === b); });
        render();
      });
    });
    document.querySelectorAll("#cols button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.cols = +b.getAttribute("data-c");
        localStorage.setItem("cols", state.cols);
        render();
      });
    });
    render();
    var h = location.hash.slice(1);
    if (h && byId[h]) openPoster(h, false);
  }

  /* ---------- contact icons: tooltips + email assembled here, not in the HTML ---------- */
  document.querySelectorAll(".ico-btn").forEach(function (a) {
    var name = a.getAttribute("data-name") || "";
    var shown;
    if (a.hasAttribute("data-u")) {
      shown = a.getAttribute("data-u") + "@" + a.getAttribute("data-d");
      a.href = "mailto:" + shown;
    } else {
      shown = a.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    }
    a.setAttribute("data-tip", name + " · " + shown);
    a.setAttribute("aria-label", name + ": " + shown);
    a.title = "";
  });

  /* ---------- theme toggle ---------- */
  var tt = document.getElementById("theme-toggle");
  if (tt) {
    tt.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }
})();
