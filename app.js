/* Chinese Histories — companion site.
   The Twenty-Four Histories and related records, in the original Chinese
   with labeled English translations. Built in short sections through the
   year from free sources (ctext.org); each section is proofread before
   it goes on the site; nothing is left out.
   Data: data/chinese-histories/sections.json is the list of finished
   sections in full text. New sections slot in by appending to that file.
   Routing is by hash: #/ (home), #/history/<slug>, #/section/<id>,
   #/search/<q>, #/about. */
(function () {
  "use strict";

  // BUILD_V is replaced with the deploy timestamp by deploy-site.py, so
  // every deploy gives the data files a fresh URL and browsers cannot keep
  // serving the previous deploy's cached JSON.
  var BUILD_V = "20261205104128";
  function bust(u) { return u + "?v=" + BUILD_V; }

  var main = document.getElementById("main");
  var searchBox = document.getElementById("search-box");
  var searchForm = document.getElementById("search-form");
  var suggestionsBox = document.getElementById("suggestions");

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // The Twenty-Four Histories, in the canonical order, with the chief
  // compiler and the year each was compiled. Verified against the
  // Twenty-Four Histories table (en.wikipedia.org/wiki/Twenty-Four_Histories
  // and chinahistorytimeline.com/en/history-books).
  var HISTORIES = [
    { slug: "shiji", n: 1, en: "Records of the Grand Historian", zh: "史記", who: "Sima Qian", when: "c. 91 BC" },
    { slug: "hanshu", n: 2, en: "Book of Han", zh: "漢書", who: "Ban Gu", when: "AD 82" },
    { slug: "houhanshu", n: 3, en: "Book of the Later Han", zh: "後漢書", who: "Fan Ye", when: "445" },
    { slug: "sanguozhi", n: 4, en: "Records of the Three Kingdoms", zh: "三國志", who: "Chen Shou", when: "289" },
    { slug: "jinshu", n: 5, en: "Book of Jin", zh: "晉書", who: "Fang Xuanling", when: "648" },
    { slug: "songshu", n: 6, en: "Book of Song", zh: "宋書", who: "Shen Yue", when: "488" },
    { slug: "nanqishu", n: 7, en: "Book of Southern Qi", zh: "南齊書", who: "Xiao Zixian", when: "537" },
    { slug: "liangshu", n: 8, en: "Book of Liang", zh: "梁書", who: "Yao Silian", when: "636" },
    { slug: "chenshu", n: 9, en: "Book of Chen", zh: "陳書", who: "Yao Silian", when: "636" },
    { slug: "weishu", n: 10, en: "Book of Wei", zh: "魏書", who: "Wei Shou", when: "554" },
    { slug: "bei-qishu", n: 11, en: "Book of Northern Qi", zh: "北齊書", who: "Li Baiyao", when: "636" },
    { slug: "zhoushu", n: 12, en: "Book of Zhou", zh: "周書", who: "Linghu Defen", when: "636" },
    { slug: "suishu", n: 13, en: "Book of Sui", zh: "隋書", who: "Wei Zheng", when: "636" },
    { slug: "nanshi", n: 14, en: "History of the Southern Dynasties", zh: "南史", who: "Li Yanshou", when: "659" },
    { slug: "beishi", n: 15, en: "History of the Northern Dynasties", zh: "北史", who: "Li Yanshou", when: "659" },
    { slug: "jiutangshu", n: 16, en: "Old Book of Tang", zh: "舊唐書", who: "Liu Xu", when: "945" },
    { slug: "xintangshu", n: 17, en: "New Book of Tang", zh: "新唐書", who: "Ouyang Xiu", when: "1060" },
    { slug: "jiuwudaishi", n: 18, en: "Old History of the Five Dynasties", zh: "舊五代史", who: "Xue Juzheng", when: "974" },
    { slug: "xinwudaishi", n: 19, en: "New History of the Five Dynasties", zh: "新五代史", who: "Ouyang Xiu", when: "1053" },
    { slug: "songshi", n: 20, en: "History of Song", zh: "宋史", who: "Toqto'a", when: "1345" },
    { slug: "liaoshi", n: 21, en: "History of Liao", zh: "遼史", who: "Toqto'a", when: "1343" },
    { slug: "jinshi", n: 22, en: "History of Jin", zh: "金史", who: "Toqto'a", when: "1345" },
    { slug: "yuanshi", n: 23, en: "History of Yuan", zh: "元史", who: "Song Lian", when: "1370" },
    { slug: "mingshi", n: 24, en: "History of Ming", zh: "明史", who: "Zhang Tingyu", when: "1739" }
  ];

  function historyFor(slug) {
    for (var i = 0; i < HISTORIES.length; i++) {
      if (HISTORIES[i].slug === slug) return HISTORIES[i];
    }
    return null;
  }

  var sectionsCache = null;
  var sectionsPromise = null;

  function loadSections() {
    if (!sectionsPromise) {
      sectionsPromise = fetch(bust("data/chinese-histories/sections.json"))
        .then(function (r) {
          if (!r.ok) throw new Error("sections.json failed: " + r.status);
          return r.json();
        })
        .then(function (data) {
          sectionsCache = data.sections || [];
          return sectionsCache;
        });
    }
    return sectionsPromise;
  }

  // Sections store the history's page slug (e.g. "mingshi").
  function historySlugOf(section) {
    return section.history;
  }

  function hideSuggestions() {
    suggestionsBox.hidden = true;
    suggestionsBox.innerHTML = "";
  }

  function showSuggestions(q, sections) {
    var needle = q.trim().toLowerCase();
    if (needle.length < 2) { hideSuggestions(); return; }
    var out = [];
    sections.forEach(function (s) {
      var hay = (s.title + " " + s.chapter + " " + s.historyTitle).toLowerCase();
      if (hay.indexOf(needle) >= 0 && out.indexOf(s) < 0) out.push(s);
    });
    if (!out.length) { hideSuggestions(); return; }
    suggestionsBox.innerHTML = out.slice(0, 8).map(function (s) {
      return '<a href="#/section/' + encodeURIComponent(s.id) + '">' + esc(s.title) + "</a>";
    }).join("");
    suggestionsBox.hidden = false;
  }

  function historyStatusHtml(h, sections) {
    var mine = sections.filter(function (s) { return historySlugOf(s) === h.slug; });
    if (mine.length) {
      return '<span class="count">' + mine.length + (mine.length === 1 ? " section" : " sections") + " so far</span>";
    }
    return '<span class="coming">Coming — not started yet</span>';
  }

  function renderHome() {
    main.innerHTML = '<p class="loading">Loading Chinese Histories&hellip;</p>';
    loadSections().then(function (sections) {
      var html = '<section class="home"><h2>Chinese Histories</h2>' +
        "<p>The Chinese histories — the Twenty-Four Histories and related records — " +
        "in the original Chinese, with a labeled English translation beside them. " +
        "The work is done in short sections through the year, from free sources " +
        "(the Chinese Text Project, ctext.org), and each section is proofread before " +
        "it goes on the site. Nothing is left out.</p>" +
        "<p>" + sections.length + (sections.length === 1 ? " section" : " sections") +
        " finished so far, in the History of Ming. The rest of the histories are " +
        "listed below; each one opens as its sections are built.</p>" +
        '<ol class="histlist">' +
        HISTORIES.map(function (h) {
          return "<li><span class=\"num\">" + h.n + ".</span> " +
            '<a href="#/history/' + h.slug + '">' + esc(h.en) + '</a> ' +
            '<span class="zh">' + esc(h.zh) + "</span> — " + esc(h.who) + ", " + esc(h.when) +
            " — " + historyStatusHtml(h, sections) + "</li>";
        }).join("") +
        "</ol>" +
        '<p><a href="https://llkwildcatt.github.io/webster-1828-dictionary/">&larr; Webster\'s 1828 Dictionary (main site)</a></p>' +
        "</section>";
      main.innerHTML = html;
      document.title = "Chinese Histories — the Twenty-Four Histories in Chinese and English";
    }).catch(function () {
      main.innerHTML = '<p class="error">Could not load the histories. Please try again.</p>';
    });
  }

  function renderHistory(slug) {
    var h = historyFor(slug);
    if (!h) {
      main.innerHTML = '<section class="notfound"><h2>No such history</h2>' +
        '<p><a href="#/">&larr; Back to Chinese Histories</a></p></section>';
      return;
    }
    main.innerHTML = '<p class="loading">Loading ' + esc(h.en) + "&hellip;</p>";
    loadSections().then(function (sections) {
      var mine = sections.filter(function (s) { return historySlugOf(s) === h.slug; });
      var html = '<section class="home"><h2>' + esc(h.en) + ' <span class="zh">' + esc(h.zh) + "</span></h2>" +
        "<p>Number " + h.n + " of the Twenty-Four Histories. Compiled under " + esc(h.who) + ", " + esc(h.when) + ".</p>";
      if (!mine.length) {
        html += "<p>No sections finished yet. This history is coming — the work goes " +
          "on in short sections through the year, and each section is proofread " +
          "before it goes on the site.</p>";
      } else {
        // Group the finished sections by chapter, in section order.
        var chapters = [];
        mine.forEach(function (s) {
          var c = null;
          chapters.forEach(function (x) { if (x.name === s.chapter) c = x; });
          if (!c) { c = { name: s.chapter, zh: s.chapterZh, list: [] }; chapters.push(c); }
          c.list.push(s);
        });
        chapters.forEach(function (c) {
          html += '<div class="chapter"><h3>' + esc(c.name) + ' <span class="zh">' + esc(c.zh) + "</span></h3>" +
            '<ul class="sectionlist">' +
            c.list.map(function (s) {
              return '<li><a href="#/section/' + encodeURIComponent(s.id) + '">' + esc(s.title) + "</a></li>";
            }).join("") +
            "</ul></div>";
        });
        html += "<p>More chapters coming as sections are built.</p>";
      }
      html += '<p><a href="#/">&larr; Back to Chinese Histories</a></p></section>';
      main.innerHTML = html;
      document.title = h.en + " — Chinese Histories";
    }).catch(function () {
      main.innerHTML = '<p class="error">Could not load that history. Please try again.</p>';
    });
  }

  function renderSection(id) {
    main.innerHTML = '<p class="loading">Loading section&hellip;</p>';
    loadSections().then(function (sections) {
      var s = null, idx = -1;
      sections.forEach(function (x, i) { if (x.id === id) { s = x; idx = i; } });
      if (!s) {
        main.innerHTML = '<section class="notfound"><h2>No such section</h2>' +
          "<p>Try another section, or browse the histories.</p>" +
          '<p><a href="#/">&larr; Back to Chinese Histories</a></p></section>';
        return;
      }
      var html = '<article class="entry"><h2>' + esc(s.title) + "</h2>" +
        "<p>" + esc(s.subtitle) + "</p>" +
        '<div class="source"><p><strong>Source:</strong> ' + esc(s.source) +
        ' <a href="' + esc(s.sourceUrl) + '">Read the chapter on ctext.org</a></p></div>';
      s.passages.forEach(function (p) {
        html += '<section class="passage"><h3>' + esc(p.h) + "</h3>" +
          '<div class="cols"><div><p class="label">Original Chinese — as printed on ctext</p>' +
          '<p class="chinese zh">' + esc(p.zh) + "</p></div>" +
          '<div><p class="label label-en">English translation — Chinese Text Project (ctext notes AI was used in making these translations)</p>' +
          '<p class="english">' + esc(p.en) + "</p></div></div>" +
          '<div class="plain"><p><strong>In plain words:</strong> ' + esc(p.plain) + "</p></div></section>";
      });
      html += '<section class="why"><h3>Why It Matters</h3><p>' + esc(s.why) + "</p></section>";
      html += '<section class="cost"><h3>Cost note</h3><p>' + esc(s.cost) + "</p></section>";
      if (s.pdf) {
        html += '<p><a href="' + esc(s.pdf) + '">Download this section as a PDF</a></p>';
      }
      html += '<nav class="wordnav" aria-label="Previous and next sections"><span>';
      if (idx > 0) html += '&larr; <a href="#/section/' + encodeURIComponent(sections[idx - 1].id) + '">' + esc(sections[idx - 1].title) + "</a>";
      html += "</span><span>";
      if (idx + 1 < sections.length) html += '<a href="#/section/' + encodeURIComponent(sections[idx + 1].id) + '">' + esc(sections[idx + 1].title) + "</a> &rarr;";
      html += "</span></nav>";
      html += '<p><a href="#/history/' + historySlugOf(s) + '">&larr; ' + esc(s.historyTitle) + "</a> &middot; " +
        '<a href="#/">&larr; Chinese Histories</a></p></article>';
      main.innerHTML = html;
      document.title = s.title + " — Chinese Histories";
    }).catch(function () {
      main.innerHTML = '<p class="error">Could not load that section. Please try again.</p>';
    });
  }

  function renderSearch(q) {
    main.innerHTML = '<p class="loading">Searching&hellip;</p>';
    loadSections().then(function (sections) {
      var needle = q.trim().toLowerCase();
      var out = sections.filter(function (s) {
        var hay = (s.title + " " + s.chapter + " " + s.historyTitle + " " +
          s.passages.map(function (p) { return p.zh + " " + p.en + " " + p.plain; }).join(" ")).toLowerCase();
        return hay.indexOf(needle) >= 0;
      });
      var html = '<section class="home"><h2>Search: &ldquo;' + esc(q) + "&rdquo;</h2>";
      if (!out.length) {
        html += "<p>No finished section matches that yet. More sections are added " +
          "through the year.</p>";
      } else {
        html += "<p>" + out.length + (out.length === 1 ? " section" : " sections") + " found.</p><ul class=\"sectionlist\">" +
          out.map(function (s) {
            return '<li><a href="#/section/' + encodeURIComponent(s.id) + '">' + esc(s.title) + "</a> — " + esc(s.historyTitle) + "</li>";
          }).join("") + "</ul>";
      }
      html += '<p><a href="#/">&larr; Back to Chinese Histories</a></p></section>';
      main.innerHTML = html;
      document.title = "Search: " + q + " — Chinese Histories";
    }).catch(function () {
      main.innerHTML = '<p class="error">Could not search. Please try again.</p>';
    });
  }

  function renderAbout() {
    main.innerHTML =
      '<section class="about">' +
      "<h2>About this site</h2>" +
      "<p>The Chinese histories — the Twenty-Four Histories (<span class=\"zh\">二十四史</span>), " +
      "the official histories of China from the legendary Three Sovereigns and Five Emperors " +
      "down to the Ming dynasty — in the original Chinese, with a labeled English translation " +
      "beside them. This site is free for everyone.</p>" +
      "<h2>How it is built</h2>" +
      "<p>The work is done in short sections through the year, so it never has to wait on " +
      "one big push. Each section is taken from the Chinese Text Project (ctext.org), which " +
      "carries the Chinese text and the English translations free. Each section is proofread " +
      "before it goes on the site, and each section's plain-words notes flag any wording " +
      "problem found in the translation — the translation itself is kept as printed, labeled, " +
      "never silently rewritten. Nothing is left out: the histories go on complete, " +
      "records and artwork alike, as the work reaches them.</p>" +
      "<h2>The translations</h2>" +
      "<p>ctext.org notes AI was used in making its English translations. They are used as " +
      "printed, labeled as translations, with the plain-words notes calling out the rough " +
      "edges — a name that is really an office, a word said aloud instead of translated. " +
      "New translation is only needed where ctext has none, and that part gets priced " +
      "before any spending.</p>" +
      "<h2>Cost</h2>" +
      "<p>So far the site has cost nothing: the Chinese text and the English translations " +
      "are both free on ctext.org, and the site itself runs on free GitHub Pages.</p>" +
      "<h2>The main site</h2>" +
      "<p>This is a companion site to <a href=\"https://llkwildcatt.github.io/webster-1828-dictionary/\">Webster's 1828 Dictionary</a>, " +
      "which carries Webster's 1828, Black's Law 1st and 2nd editions, Webster's 1844 and 1913, the whole King James Bible, " +
      "the founding documents, and the other encyclopaedias and dictionaries cleaned up the same way.</p>" +
      "</section>";
    document.title = "About — Chinese Histories";
  }

  function route() {
    var hash = location.hash || "#/";
    var parts = hash.replace(/^#\/?/, "").split("/");
    var kind = parts[0] || "";
    if (kind === "history" && parts[1]) {
      renderHistory(parts[1].toLowerCase());
    } else if (kind === "section" && parts[1]) {
      renderSection(decodeURIComponent(parts[1]));
    } else if (kind === "search" && parts[1]) {
      renderSearch(decodeURIComponent(parts[1]));
    } else if (kind === "about") {
      renderAbout();
    } else {
      renderHome();
    }
    window.scrollTo(0, 0);
  }

  searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = searchBox.value.trim();
    if (q) location.hash = "#/search/" + encodeURIComponent(q);
  });

  searchBox.addEventListener("input", function () {
    var q = searchBox.value;
    if (q.trim().length < 2) { hideSuggestions(); return; }
    loadSections().then(function (sections) { showSuggestions(q, sections); }).catch(function () {});
  });

  searchBox.addEventListener("blur", function () {
    setTimeout(hideSuggestions, 200);
  });

  searchBox.addEventListener("focus", function () {
    if (searchBox.value.trim().length >= 2) {
      loadSections().then(function (sections) { showSuggestions(searchBox.value, sections); }).catch(function () {});
    }
  });

  window.addEventListener("hashchange", function () {
    hideSuggestions();
    route();
  });

  loadSections().catch(function () {
    main.innerHTML = '<p class="error">The histories data could not be loaded. Please check your connection and try again.</p>';
  });
  route();
})();
