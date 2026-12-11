(function () {
  const data = window.SITE_DATA;
  if (!data) return;

  document.title = data.site.title;

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ==================== Tab 切换 ====================
  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("nav-links").addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-btn");
    if (btn) switchTab(btn.dataset.tab);
  });

  // ==================== 1. 渲染首页 ====================
  function renderHome() {
    const h = data.hero;
    const previewArticles = data.articles.items.slice(0, 3);
    const previewVideos = data.videos.items.slice(0, 3);
    const previewProducts = data.products.items.slice(0, 2);

    document.getElementById("tab-home").innerHTML = `
      <div class="hero-section">
        <div>
          <h1 class="hero-title">
            ${esc(h.greeting)}<br/>
            <span class="hl hl-pink">${esc(h.name)}</span><br/>
            ${esc(h.roleLine)}<br/>
            ${esc(h.highlightPrefix)} <span class="hl hl-blue">${esc(h.highlightText)}</span>
          </h1>
          <div class="hero-tags">
            ${h.tags.map((t) => `<div>${esc(t)}</div>`).join("")}
          </div>
          <button class="btn-primary" id="hero-more-btn">
            <span>👤</span>
            <span>${esc(h.ctaText)}</span>
            <span>→</span>
          </button>
        </div>

        <div class="hero-avatar-wrap">
          <div class="avatar-sticker">${esc(h.avatarSticker)}</div>
          <div class="hero-avatar-card">
            <img src="${esc(h.avatar)}" alt="${esc(h.name)}" />
          </div>
        </div>
      </div>

      <!-- 精选文章 -->
      <div class="home-section">
        <div class="section-header">
          <h2 class="section-title">Articles <span class="hl hl-green" style="font-size:15px;">文章</span></h2>
          <button class="btn-secondary" data-jump-tab="articles">Browse all articles →</button>
        </div>
        <div class="grid-3">
          ${previewArticles
            .map(
              (a) => `
            <a class="neo-card" href="${esc(a.url)}" target="_blank" rel="noopener">
              <img class="card-cover" src="${esc(a.cover)}" alt="${esc(a.title)}" />
              <div class="card-body">
                <div class="card-meta">
                  <span class="pill pill-${esc(a.color || "yellow")}">${esc(a.tag)}</span>
                  <span>${esc(a.date)}</span>
                </div>
                <div class="card-title">${esc(a.title)}</div>
                <div class="card-desc">${esc(a.summary)}</div>
              </div>
            </a>
          `
            )
            .join("")}
        </div>
      </div>

      <!-- 精选视频 -->
      <div class="home-section">
        <div class="section-header">
          <h2 class="section-title">Videos <span class="hl hl-blue" style="font-size:15px;">视频</span></h2>
          <button class="btn-secondary" data-jump-tab="videos">Watch all videos →</button>
        </div>
        <div class="grid-3">
          ${previewVideos
            .map(
              (v) => `
            <a class="neo-card" href="${esc(v.url)}" target="_blank" rel="noopener">
              <img class="card-cover card-cover-vertical" src="${esc(v.cover)}" alt="${esc(v.title)}" />
              <div class="card-body">
                <div class="card-meta">
                  <span class="pill pill-blue">${esc(v.platform)}</span>
                  <span>❤️ ${esc(v.likes)} · 💬 ${esc(v.comments ?? 0)}</span>
                </div>
                <div class="card-title">${esc(v.title)}</div>
              </div>
            </a>
          `
            )
            .join("")}
        </div>
      </div>

      <!-- 精选产品 -->
      <div class="home-section">
        <div class="section-header">
          <h2 class="section-title">Vibe Workshop <span class="hl hl-yellow" style="font-size:15px;">小工具</span></h2>
          <button class="btn-secondary" data-jump-tab="products">View all products →</button>
        </div>
        <div class="grid-2">
          ${previewProducts.map(renderProductCard).join("")}
        </div>
      </div>
    `;

    document.getElementById("hero-more-btn").addEventListener("click", () => switchTab("about"));
    document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
    });
  }

  // ==================== 2. 渲染关于我 ====================
  function renderAbout() {
    const ab = data.about;
    const card = ab.idCard;
    const tl = ab.timeline;

    document.getElementById("tab-about").innerHTML = `
      <div class="about-top">
        <div>
          <h1 class="about-heading">
            ${esc(ab.headingPrefix)}<br/>
            <span class="hl hl-yellow">${esc(ab.headingHighlight)}</span>
          </h1>
          <div class="about-paragraphs">
            ${ab.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>
        </div>

        <!-- 趣味 ID CARD -->
        <div class="id-card">
          <div class="id-card-banner">
            <span>ID CARD · ${esc(card.topBanner)}</span>
            <span class="pill pill-pink" style="font-size:11px;">${esc(card.badgeText)}</span>
          </div>
          <div class="id-card-body">
            <div>
              <img class="id-avatar" src="${esc(card.avatar)}" alt="${esc(card.name)}" />
              <div class="id-badges">
                <span class="id-mini-tag">${esc(card.birthday)}</span>
                <span class="id-mini-tag pink">${esc(card.location)}</span>
              </div>
            </div>
            <div class="id-fields">
              <div class="id-field">
                <div class="id-field-label">NAME</div>
                <div class="id-field-value">${esc(card.name)}</div>
              </div>
              <div class="id-field alt">
                <div class="id-field-label">${esc(card.tag1Label)}</div>
                <div class="id-field-value">${esc(card.tag1Value)}</div>
              </div>
              <div class="id-field pink">
                <div class="id-field-label">${esc(card.tag2Label)}</div>
                <div class="id-field-value">${esc(card.tag2Value)}</div>
              </div>
            </div>
          </div>
          <div class="id-card-footer">
            <span>ID NO. ${esc(card.idNumber)}</span>
            <div class="id-stamp">${esc(card.stampText)}</div>
          </div>
        </div>
      </div>

      <!-- Slogan -->
      <div class="slogan-box">
        <div class="slogan-highlight">${esc(ab.slogan.highlight)}</div>
        <div class="slogan-sub">${esc(ab.slogan.subline1)}</div>
        <div class="slogan-sub">${esc(ab.slogan.subline2)}</div>
      </div>

      <!-- 近日生活 -->
      <div class="recent-box">
        <div class="recent-badge">近日生活 · RECENT UPDATES</div>
        <div class="recent-grid">
          ${ab.recentUpdates
            .map(
              (item) => `
            <div class="recent-card">
              <div class="recent-icon bg-${esc(item.color)}">${esc(item.icon)}</div>
              <div>
                <div class="recent-label">${esc(item.label)}</div>
                <div class="recent-content">${esc(item.content)}</div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <!-- 地球 Online 开放游戏进度 -->
      <div>
        <h2 class="timeline-header">
          ${esc(tl.title)} <span class="hl hl-pink">${esc(tl.titleHighlight)}</span>
        </h2>
        <div class="timeline-columns">
          <div>
            <div class="timeline-col-title main">主线任务</div>
            <div class="quest-list">
              ${tl.mainQuests.map(renderQuestCard).join("")}
            </div>
          </div>
          <div>
            <div class="timeline-col-title side">支线任务</div>
            <div class="quest-list">
              ${tl.sideQuests.map(renderQuestCard).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQuestCard(q) {
    return `
      <div class="quest-card">
        <div class="quest-icon bg-${esc(q.color)}">${esc(q.icon)}</div>
        <div>
          <div class="quest-meta">
            <span class="quest-date">${esc(q.date)}</span>
            <span class="quest-tag">${esc(q.tag)}</span>
          </div>
          <div class="quest-text">${esc(q.text)}</div>
        </div>
      </div>
    `;
  }

  // ==================== 3. 渲染文章（The Journal） ====================
  function renderArticles(keyword = "") {
    const q = keyword.trim().toLowerCase();
    const list = data.articles.items.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tag.toLowerCase().includes(q)
    );

    const container = document.getElementById("tab-articles");
    if (!container.dataset.initialized) {
      container.dataset.initialized = "1";
      container.innerHTML = `
        <div class="page-hero">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
            <h1 class="page-title" style="margin-bottom:0;">The <span class="hl hl-green">Journal</span></h1>
            <a class="btn-primary" href="${esc(data.site.xiaohongshu)}" target="_blank" rel="noopener">📕 访问我的小红书主页 ↗</a>
          </div>
          <p class="page-subtitle" style="margin-top:10px;">${esc(data.articles.subtitle)}</p>
          <div class="search-bar">
            <span>🔍</span>
            <input type="text" id="article-search" placeholder="搜索文章标题或关键词..." />
          </div>
        </div>
        <div class="article-list" id="article-list-body"></div>
      `;
      document.getElementById("article-search").addEventListener("input", (e) => {
        renderArticles(e.target.value);
      });
    }

    const body = document.getElementById("article-list-body");
    if (!list.length) {
      body.innerHTML = `<div class="empty-state">没有找到匹配的文章，换个关键词试试吧~</div>`;
      return;
    }

    body.innerHTML = list
      .map(
        (a) => `
      <a class="article-row" href="${esc(a.url)}" target="_blank" rel="noopener">
        <img class="article-thumb" src="${esc(a.cover)}" alt="${esc(a.title)}" />
        <div>
          <div class="card-meta" style="justify-content:flex-start; margin-bottom:8px;">
            <span class="pill pill-${esc(a.color || "green")}">${esc(a.tag)}</span>
            <span>${esc(a.date)}</span>
          </div>
          <div class="card-title" style="font-size:20px; margin-bottom:6px;">${esc(a.title)}</div>
          <div class="card-desc">${esc(a.summary)}</div>
        </div>
        <div class="article-arrow">→</div>
      </a>
    `
      )
      .join("");
  }

  // ==================== 4. 渲染视频（Video Library） ====================
  let videoLimit = 6;
  function renderVideos(keyword = "") {
    const q = keyword.trim().toLowerCase();
    const list = data.videos.items.filter(
      (v) =>
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.platform.toLowerCase().includes(q)
    );

    const container = document.getElementById("tab-videos");
    if (!container.dataset.initialized) {
      container.dataset.initialized = "1";
      container.innerHTML = `
        <div class="page-hero">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
            <h1 class="page-title" style="margin-bottom:0;">Video <span class="hl hl-blue">Library</span></h1>
            <a class="btn-primary" href="${esc(data.site.douyin)}" target="_blank" rel="noopener">🎵 访问我的抖音主页 ↗</a>
          </div>
          <p class="page-subtitle" style="margin-top:10px;">${esc(data.videos.subtitle)}</p>
          <div class="search-bar">
            <span>🔍</span>
            <input type="text" id="video-search" placeholder="搜索视频标题或平台（抖音/小红书）..." />
          </div>
        </div>
        <div class="grid-3" id="video-grid-body"></div>
        <div style="text-align:center; margin-top:28px;" id="video-more-wrap"></div>
      `;
      document.getElementById("video-search").addEventListener("input", (e) => {
        renderVideos(e.target.value);
      });
    }

    const body = document.getElementById("video-grid-body");
    const moreWrap = document.getElementById("video-more-wrap");
    if (!list.length) {
      body.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">没有找到匹配的视频~</div>`;
      moreWrap.innerHTML = "";
      return;
    }

    const visible = list.slice(0, videoLimit);
    body.innerHTML = visible
      .map(
        (v) => `
      <a class="neo-card" href="${esc(v.url)}" target="_blank" rel="noopener">
        <img class="card-cover card-cover-vertical" src="${esc(v.cover)}" alt="${esc(v.title)}" />
        <div class="card-body">
          <div class="card-meta">
            <span class="pill pill-blue">${esc(v.platform)}</span>
            <span>❤️ ${esc(v.likes)} · 💬 ${esc(v.comments ?? 0)} · ⭐ ${esc(v.collects ?? 0)}</span>
          </div>
          <div class="card-title">${esc(v.title)}</div>
          <div class="card-meta" style="margin-top:auto;">
            <span>${esc(v.date)}</span>
            <span>点击去抖音看 ↗</span>
          </div>
        </div>
      </a>
    `
      )
      .join("");

    if (list.length > videoLimit) {
      moreWrap.innerHTML = `<button class="btn-secondary" id="load-more-videos">Load More Videos</button>`;
      document.getElementById("load-more-videos").addEventListener("click", () => {
        videoLimit += 6;
        renderVideos(document.getElementById("video-search").value);
      });
    } else {
      moreWrap.innerHTML = "";
    }
  }

  // ==================== 5. 渲染产品（Vibe Workshop） ====================
  function renderProductCard(p) {
    const actionBtn =
      p.type === "modal"
        ? `<button class="btn-primary" data-open-modal="${esc(p.modalId)}">${esc(p.actionText)} →</button>`
        : `<a class="btn-primary" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.actionText)} ↗</a>`;

    return `
      <div class="product-card">
        <div>
          <span class="pill pill-${esc(p.badgeColor || "yellow")}">${esc(p.badge)}</span>
          <h3 class="product-title">${esc(p.title)}</h3>
          <div class="product-tagline">${esc(p.tagline)}</div>
          <p class="product-desc">${esc(p.description)}</p>
        </div>
        <div>${actionBtn}</div>
      </div>
    `;
  }

  function renderProducts(keyword = "") {
    const q = keyword.trim().toLowerCase();
    const list = data.products.items.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );

    const container = document.getElementById("tab-products");
    if (!container.dataset.initialized) {
      container.dataset.initialized = "1";
      container.innerHTML = `
        <div class="page-hero">
          <h1 class="page-title">Vibe <span class="hl hl-yellow">Workshop</span></h1>
          <p class="page-subtitle">${esc(data.products.subtitle)}</p>
          <div class="search-bar">
            <span>🔍</span>
            <input type="text" id="product-search" placeholder="搜索小工具..." />
          </div>
        </div>
        <div class="grid-2" id="product-grid-body"></div>
      `;
      document.getElementById("product-search").addEventListener("input", (e) => {
        renderProducts(e.target.value);
      });
    }

    const body = document.getElementById("product-grid-body");
    body.innerHTML = list.length
      ? list.map(renderProductCard).join("")
      : `<div class="empty-state" style="grid-column:1/-1;">没有找到匹配的产品~</div>`;
  }

  // ==================== 6. 弹窗管理与内置小工具 ====================
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-modal]");
    if (openBtn) openModal(openBtn.dataset.openModal);

    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) closeModal(closeBtn.dataset.closeModal);

    if (e.target.classList.contains("modal-backdrop")) {
      e.target.classList.remove("open");
    }
  });

  // 联系我弹窗
  document.getElementById("open-contact-btn").addEventListener("click", () => {
    const s = data.site;
    document.getElementById("contact-modal-body").innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px;">
        <div class="id-field">
          <div class="id-field-label">EMAIL</div>
          <div class="id-field-value">${esc(s.email)}</div>
        </div>
        <div class="id-field alt">
          <div class="id-field-label">WECHAT</div>
          <div class="id-field-value">${esc(s.wechat)}</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
          <a class="btn-secondary" href="${esc(s.douyin)}" target="_blank" rel="noopener">🎵 抖音主页 ↗</a>
          <a class="btn-secondary" href="${esc(s.xiaohongshu)}" target="_blank" rel="noopener">📕 小红书主页 ↗</a>
        </div>
      </div>
    `;
    openModal("contact-modal");
  });

  // 内置小工具 1：等会儿吃啥（支持增删 + 本地持久化 + 恢复默认）
  const EAT_STORAGE_KEY = "personal_site_eat_menus_v2";
  function loadEatMenus() {
    try {
      const saved = JSON.parse(localStorage.getItem(EAT_STORAGE_KEY) || "null");
      if (saved && typeof saved === "object" && Object.keys(saved).length) {
        return saved;
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(data.eatWhatPresets));
  }
  function saveEatMenus() {
    try {
      localStorage.setItem(EAT_STORAGE_KEY, JSON.stringify(eatMenus));
    } catch (_) {}
  }

  let eatMenus = loadEatMenus();
  let currentEatCat = Object.keys(eatMenus)[0];
  let eatRolling = false;

  function renderEatWhat(pickedName = "") {
    const cats = Object.keys(eatMenus);
    if (!eatMenus[currentEatCat]) currentEatCat = cats[0];
    const items = eatMenus[currentEatCat] || [];
    document.getElementById("eat-what-body").innerHTML = `
      <div class="eat-tabs">
        ${cats
          .map(
            (c) =>
              `<button class="eat-tab-btn ${c === currentEatCat ? "active" : ""}" data-eat-cat="${esc(c)}">${esc(c)}</button>`
          )
          .join("")}
        <button class="eat-reset-btn" id="eat-reset-btn" title="恢复为默认菜单">↺ 恢复默认</button>
      </div>
      <div class="eat-result-box">
        <div style="font-size:13px; font-weight:800; color:var(--muted); margin-bottom:6px;">今天命运为你选中：</div>
        <div class="eat-result-text" id="eat-result-text">${esc(pickedName || "点击下方按钮开始抽签 🎲")}</div>
      </div>
      <div class="eat-chips">
        ${items
          .map(
            (item, i) => `
          <span class="eat-chip ${item === pickedName ? "picked" : ""}">
            <span>${esc(item)}</span>
            <button class="eat-chip-del" data-eat-del="${i}" title="删除 ${esc(item)}" aria-label="删除">×</button>
          </span>
        `
          )
          .join("")}
      </div>
      <div class="eat-add-row">
        <input type="text" id="eat-custom-input" placeholder="加一个你常吃的店或菜名（按回车添加）..." />
        <button class="btn-secondary" id="eat-add-btn">+ 添加</button>
      </div>
      <button class="btn-primary" id="eat-roll-btn" style="width:100%; justify-content:center;">🎲 随便吃一个！</button>
    `;

    document.querySelectorAll("[data-eat-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentEatCat = btn.dataset.eatCat;
        renderEatWhat();
      });
    });

    document.querySelectorAll("[data-eat-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.eatDel);
        if (!Number.isNaN(idx)) {
          const removed = eatMenus[currentEatCat][idx];
          eatMenus[currentEatCat].splice(idx, 1);
          saveEatMenus();
          renderEatWhat(pickedName === removed ? "" : pickedName);
        }
      });
    });

    document.getElementById("eat-reset-btn").addEventListener("click", () => {
      eatMenus = JSON.parse(JSON.stringify(data.eatWhatPresets));
      saveEatMenus();
      renderEatWhat();
    });

    const addCustomItem = () => {
      const input = document.getElementById("eat-custom-input");
      const val = input.value.trim();
      if (val && !eatMenus[currentEatCat].includes(val)) {
        eatMenus[currentEatCat].unshift(val);
        saveEatMenus();
        renderEatWhat();
      }
    };

    document.getElementById("eat-add-btn").addEventListener("click", addCustomItem);
    document.getElementById("eat-custom-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") addCustomItem();
    });

    document.getElementById("eat-roll-btn").addEventListener("click", () => {
      if (eatRolling || !items.length) return;
      eatRolling = true;
      let count = 0;
      const resultEl = document.getElementById("eat-result-text");
      const timer = setInterval(() => {
        const rand = items[Math.floor(Math.random() * items.length)];
        resultEl.textContent = rand;
        count++;
        if (count >= 12) {
          clearInterval(timer);
          eatRolling = false;
          renderEatWhat(rand);
        }
      }, 65);
    });
  }

  // 内置小工具 2：每日英语灵感卡片
  let engIdx = 0;
  function renderEnglishCard() {
    const cards = data.englishCards;
    const cur = cards[engIdx % cards.length];
    document.getElementById("english-card-body").innerHTML = `
      <div class="eat-result-box" style="background:#fdf2f8; text-align:left;">
        <div class="english-quote-en">“${esc(cur.en)}”</div>
        <div class="english-quote-zh">${esc(cur.zh)}</div>
        <div class="english-quote-tip">💡 ${esc(cur.tip)}</div>
      </div>
      <button class="btn-primary" id="next-english-btn" style="width:100%; justify-content:center;">✨ 换一句英语表达</button>
    `;
    document.getElementById("next-english-btn").addEventListener("click", () => {
      engIdx = (engIdx + 1) % cards.length;
      renderEnglishCard();
    });
  }

  // Footer
  document.getElementById("site-footer").textContent = data.site.footerText;

  // 初始化渲染
  renderHome();
  renderAbout();
  renderArticles();
  renderVideos();
  renderProducts();
  renderEatWhat();
  renderEnglishCard();
})();
