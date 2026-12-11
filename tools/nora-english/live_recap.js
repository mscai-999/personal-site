/* Export today's livestream study recap as Douyin-group HD PNG cards, editable standalone offline HTML, and printable PDF. */
(() => {
  const PREFS_KEY = 'noraLiveRecapPrefsV1';
  const CARD_W = 1080;

  const defaultPrefs = () => ({
    title: 'Nora 宝妈英语自习室 · 每日复习包',
    subtitleSuffix: '从零开始，一起慢慢变好',
    footer: '把童年还给孩子，把成长还给自己 · Nora 免费分享',
  });

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return { ...defaultPrefs(), ...(saved && typeof saved === 'object' ? saved : {}) };
    } catch {
      return defaultPrefs();
    }
  }

  function savePrefs(prefs) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
  }

  function todayStr() {
    return typeof localDayKey === 'function' ? localDayKey() : new Date().toLocaleDateString('en-CA');
  }

  function ensureRecapBucket(day = todayStr()) {
    if (!data || typeof data !== 'object') return { reviewedWords: [], stories: [], readings: [], practices: [] };
    if (!data.liveRecap || typeof data.liveRecap !== 'object') data.liveRecap = {};
    // Keep only the last 7 days so localStorage stays compact.
    const keys = Object.keys(data.liveRecap).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
    while (keys.length > 7) {
      delete data.liveRecap[keys.shift()];
    }
    if (!data.liveRecap[day] || typeof data.liveRecap[day] !== 'object') {
      data.liveRecap[day] = { reviewedWords: [], stories: [], readings: [], practices: [] };
    }
    const b = data.liveRecap[day];
    if (!Array.isArray(b.reviewedWords)) b.reviewedWords = [];
    if (!Array.isArray(b.stories)) b.stories = [];
    if (!Array.isArray(b.readings)) b.readings = [];
    if (!Array.isArray(b.practices)) b.practices = [];
    return b;
  }

  function persistRecap() {
    try {
      if (typeof save === 'function') save();
      else localStorage.setItem('noraStudyV1', JSON.stringify(data));
    } catch {}
    refreshSummaryBadge();
  }

  function recordReviewedWord(word) {
    const clean = String(word || '').trim();
    if (!clean) return;
    const b = ensureRecapBucket();
    const key = clean.toLowerCase();
    if (!b.reviewedWords.some(w => String(w).toLowerCase() === key)) {
      b.reviewedWords.push(clean);
      persistRecap();
    }
  }

  function recordLiveStory(words, title, paragraphs, translations) {
    const paras = Array.isArray(paragraphs)
      ? paragraphs.map(p => String(p || '').trim()).filter(Boolean)
      : String(paragraphs || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    if (!paras.length) return;
    const cleanTitle = String(title || '今日词汇漫读').trim();
    const trans = Array.isArray(translations) ? translations.map(t => String(t || '').trim()) : [];
    const wordList = (Array.isArray(words) ? words : []).map(w => ({
      word: String(w.word || '').trim(),
      ipa: String(w.ipa || '').trim(),
      meaning: String(w.meaning || '').trim(),
    })).filter(w => w.word);
    const mode = typeof window.noraStoryMode === 'function' ? window.noraStoryMode() : 'story';
    const b = ensureRecapBucket();
    const sig = `${cleanTitle}|${paras[0].slice(0, 60)}`;
    const entry = {
      sig,
      title: cleanTitle,
      mode,
      paragraphs: paras,
      translations: trans,
      words: wordList,
      createdAt: Date.now(),
    };
    const idx = b.stories.findIndex(x => x.sig === sig);
    if (idx >= 0) b.stories[idx] = entry;
    else b.stories.unshift(entry);
    b.stories = b.stories.slice(0, 6);
    persistRecap();
  }

  function extractRenderedReaderSentences() {
    const sections = [...document.querySelectorAll('#readerResults .reader-sentence')];
    return sections.map(section => {
      const line = section.querySelector('.sentence-line');
      const items = [];
      if (line) {
        for (const node of line.childNodes) {
          if (node.nodeType === 3) {
            const raw = node.textContent || '';
            if (raw.trim()) {
              items.push({ kind: 'text', text: raw.trim(), red: false, bold: false, under: '', attachLeft: !/^\s/.test(raw) });
            }
          } else if (node.nodeType === 1 && node.classList.contains('sentence-audio-controls')) {
            continue;
          } else if (node.nodeType === 1 && node.classList.contains('reading-group')) {
            const unit = node.querySelector('.pron-unit');
            const faceEl = unit?.querySelector('.pron-face');
            const underEl = unit?.querySelector('.pron-under');
            const markEl = node.querySelector(':scope > .reading-mark');
            const mainText = (faceEl?.textContent || '').trim();
            const underText = (underEl?.textContent || '').trim();
            const isRule = !!unit?.classList.contains('with-rule');
            const isStressed = !!unit?.classList.contains('is-stressed');
            if (mainText) {
              items.push({ kind: 'word', text: mainText, red: isRule, bold: isRule || isStressed, under: underText, attachLeft: false });
            }
            const markText = (markEl?.textContent || '').trim();
            if (markText) {
              items.push({ kind: 'mark', text: markText, red: true, bold: true, under: '', attachLeft: true });
            }
          } else if (node.nodeType === 1) {
            const txt = (node.textContent || '').trim();
            if (txt) {
              items.push({
                kind: 'word',
                text: txt,
                red: node.classList.contains('reading-mark') || node.classList.contains('with-rule'),
                bold: node.classList.contains('is-stressed'),
                under: '',
                attachLeft: node.classList.contains('reading-mark'),
              });
            }
          }
        }
      }
      const sentence = (section.querySelector('button[data-read]')?.dataset.read || line?.textContent || '').trim();
      const gloss = (section.querySelector('.gloss')?.textContent || '').trim();
      const rules = [...section.querySelectorAll('.rule-box')].map(box => ({
        tag: (box.querySelector('.rule-tag')?.textContent || '').trim(),
        title: (box.querySelector('strong')?.textContent || '').trim(),
        note: (box.querySelector('div')?.textContent || '').trim(),
      })).filter(r => r.title || r.note);
      const cloneLine = line ? line.cloneNode(true) : null;
      if (cloneLine) {
        cloneLine.querySelectorAll('.sentence-audio-controls').forEach(el => el.remove());
        cloneLine.querySelectorAll('.selected-phrase').forEach(el => el.classList.remove('selected-phrase'));
      }
      return {
        sentence,
        gloss,
        items,
        rules,
        lineHtml: cloneLine ? cloneLine.innerHTML : escapeHtml(sentence),
      };
    }).filter(s => s.sentence && s.items.length);
  }

  function recordLiveReading(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    const sentences = extractRenderedReaderSentences();
    if (!sentences.length) return;
    // Skip interim loading placeholder while AI batches are still streaming.
    if (sentences.every(s => /^⏳\s*等待/.test(s.gloss))) return;
    const b = ensureRecapBucket();
    const sig = text.replace(/\s+/g, ' ').slice(0, 80);
    const entry = {
      sig,
      text,
      sentences,
      createdAt: Date.now(),
    };
    const idx = b.readings.findIndex(x => x.sig === sig);
    if (idx >= 0) b.readings[idx] = entry;
    else b.readings.unshift(entry);
    b.readings = b.readings.slice(0, 5);
    persistRecap();
  }

  function recordLivePractice({ words = [], input = '', result = {} } = {}) {
    const cleanInput = String(input || '').trim();
    if (!cleanInput) return;
    const b = ensureRecapBucket();
    const entry = {
      words: (Array.isArray(words) ? words : []).map(w => String(w || '').trim()).filter(Boolean),
      input: cleanInput,
      praise: String(result?.praise || '').trim(),
      issues: Array.isArray(result?.issues) ? result.issues.map(x => String(x || '').trim()).filter(Boolean) : [],
      natural_version: String(result?.natural_version || '').trim(),
      natural_zh: String(result?.natural_zh || '').trim(),
      bonus_example: String(result?.bonus_example || '').trim(),
      bonus_zh: String(result?.bonus_zh || '').trim(),
      createdAt: Date.now(),
    };
    const idx = b.practices.findIndex(p => p.input === cleanInput);
    if (idx >= 0) b.practices[idx] = entry;
    else b.practices.unshift(entry);
    b.practices = b.practices.slice(0, 6);
    persistRecap();
  }

  window.noraRecordLivePractice = recordLivePractice;

  // Hook existing functions cleanly (after initial page load has finished!).
  if (typeof renderStory === 'function') {
    const prevRenderStory = renderStory;
    renderStory = function (words, title, text, saved, highlights, translations) {
      prevRenderStory(words, title, text, saved, highlights, translations);
      try {
        const paras = Array.isArray(text) ? text : String(text || '').split(/\n\s*\n/).filter(Boolean);
        recordLiveStory(words, title, paras, translations);
      } catch (e) { console.warn('liveRecap story hook:', e); }
    };
  }
  if (typeof renderReading === 'function') {
    const prevRenderReading = renderReading;
    renderReading = function (raw) {
      prevRenderReading(raw);
      try { recordLiveReading(raw); } catch (e) { console.warn('liveRecap reading hook:', e); }
    };
  }
  if (typeof renderAiReading === 'function') {
    const prevRenderAiReading = renderAiReading;
    renderAiReading = function (raw, result) {
      prevRenderAiReading(raw, result);
      try { recordLiveReading(raw); } catch (e) { console.warn('liveRecap ai reading hook:', e); }
    };
  }

  // Track words actually reviewed or flipped during today's livestream.
  ['againBtn', 'fuzzyBtn', 'rememberBtn', 'studyCard', 'speakWord'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => {
      try {
        const cur = typeof todayWords !== 'undefined' && typeof current !== 'undefined' ? todayWords[current] : null;
        if (cur?.word) recordReviewedWord(cur.word);
      } catch {}
    }, true);
  });

  function collectTodayWords(scope = 'live') {
    const today = todayStr();
    const dayStart = typeof startOfLocalDay === 'function' ? startOfLocalDay() : new Date().setHours(0, 0, 0, 0);
    const all = Array.isArray(data?.words) ? data.words : [];
    const b = ensureRecapBucket(today);
    const reviewedKeys = new Set(b.reviewedWords.map(w => String(w).toLowerCase()));

    const dedupe = list => {
      const seen = new Set();
      const out = [];
      for (const w of list) {
        const k = String(w?.word || '').trim().toLowerCase();
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push({
          word: w.word,
          ipa: w.ipa || '',
          meaning: w.meaning || '',
          collocations: typeof normalizeCollocations === 'function' ? normalizeCollocations(w.collocations) : [],
          example: w.example || '',
          translation: w.translation || '',
        });
      }
      return out;
    };

    if (scope === 'added') {
      const added = all.filter(w => w.addedDay === today || w.today);
      return dedupe(added);
    }
    if (scope === 'weak') {
      const weak = all.filter(w => w.lastRating === 'again' || w.lastRating === 'fuzzy' || (Number(w.lapses) || 0) > 0 || w.storyRetry);
      return dedupe(weak).slice(0, 20);
    }
    // 'live': reviewed today + added today (fall back to dailyWords or top 10 if brand new session)
    const reviewed = all.filter(w => reviewedKeys.has(String(w.word || '').toLowerCase()) || (Number(w.lastReviewedAt) || 0) >= dayStart);
    const added = all.filter(w => w.addedDay === today || w.today);
    const combined = dedupe([...reviewed, ...added]);
    if (combined.length) return combined.slice(0, 30);
    return dedupe(all.slice(0, 10));
  }

  function collectRecapPayload(options = {}) {
    const today = todayStr();
    const b = ensureRecapBucket(today);
    const wordScope = options.wordScope || 'live';
    const words = options.includeWords !== false ? collectTodayWords(wordScope) : [];
    const stories = options.includeStories !== false ? b.stories.slice(0, 3) : [];
    let readings = options.includeReadings !== false ? b.readings.slice(0, 3) : [];
    // If user hasn't triggered a fresh reading yet today but checked readings and has one open on screen, offer current screen reading as fallback.
    if (options.includeReadings !== false && !readings.length && options.fallbackCurrentReading) {
      const curSentences = extractRenderedReaderSentences();
      const curText = (document.getElementById('readerText')?.value || '').trim();
      if (curText && curSentences.length) {
        readings = [{ sig: curText.slice(0, 80), text: curText, sentences: curSentences, createdAt: Date.now() }];
      }
    }
    const practices = options.includePractices !== false ? b.practices.slice(0, 5) : [];
    return {
      day: today,
      title: String(options.title || defaultPrefs().title).trim() || defaultPrefs().title,
      subtitle: String(options.subtitle || `${today} · ${defaultPrefs().subtitleSuffix}`).trim(),
      footer: String(options.footer || defaultPrefs().footer).trim(),
      includeQuiz: options.includeQuiz !== false,
      words,
      stories,
      readings,
      practices,
    };
  }

  /* ===================== UI: Entry Bar + Modal ===================== */
  const style = document.createElement('style');
  style.textContent = `
    .recap-entry-card{margin-top:12px;padding:13px 15px;border:1px solid #e3cef3;border-radius:16px;background:linear-gradient(135deg,#fbf6ff,#f4ebfc);color:#5c3f84;display:flex;flex-direction:column;gap:8px}
    .recap-entry-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
    .recap-entry-top strong{font-size:13.5px;color:#6b44a8}
    .recap-entry-badge{font-size:11px;color:#7c5fa3;background:#fff;border:1px solid #eadcf4;border-radius:99px;padding:3px 9px}
    .recap-entry-btn{width:100%;border:0;border-radius:99px;padding:10px 14px;background:#8059c1;color:#fff;font-size:13px;font-weight:700;box-shadow:0 6px 16px rgba(128,89,193,.22)}
    .recap-entry-btn:hover{background:#7049b3}
    .recap-modal-bg{position:fixed;inset:0;background:rgba(36,24,52,.58);display:none;align-items:center;justify-content:center;padding:12px;z-index:25}
    .recap-modal-bg.open{display:flex}
    .recap-modal{background:#fff;border:1px solid #eddef5;border-radius:20px;padding:18px;width:min(100%,520px);max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(60,36,92,.3);color:#433256;font-size:13px}
    .recap-modal-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    .recap-modal-head h3{margin:0;font-size:16px;color:#6c45ad}
    .recap-modal-close{border:0;background:#f5ecfb;color:#7653b2;width:30px;height:30px;border-radius:50%;font-weight:700}
    .recap-field{margin-bottom:9px}
    .recap-field label{display:block;font-size:11px;font-weight:700;color:#786094;margin-bottom:4px}
    .recap-field input,.recap-field select{width:100%;border:1px solid #e6d5f3;background:#faf7fd;border-radius:10px;padding:9px 11px;color:#3c2a50;font-size:13px}
    .recap-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0;padding:10px;background:#faf7fd;border:1px solid #eee2f6;border-radius:12px}
    .recap-checks label{display:flex;align-items:center;gap:6px;font-size:12px;color:#5a4574;cursor:pointer}
    .recap-checks input{accent-color:#8059c1;width:15px;height:15px;margin:0}
    .recap-export-grid{display:grid;gap:8px;margin-top:12px}
    .recap-export-btn{border:0;border-radius:13px;padding:11px 14px;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left}
    .recap-export-btn small{display:block;font-weight:500;font-size:11px;opacity:.88;margin-top:2px}
    .recap-export-btn.primary{background:#8059c1;color:#fff}
    .recap-export-btn.soft{background:#f3e9fb;color:#6c45ad}
    .recap-export-btn.outline{background:#fff;color:#6c45ad;border:1px solid #e2cff2}
    .recap-status{margin:8px 0 0;font-size:11.5px;color:#7c6a92;line-height:1.55}
    .recap-preview-wrap{margin-top:12px;border-top:1px solid #efe4f7;padding-top:12px}
    .recap-preview-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap}
    .recap-preview-head strong{font-size:12.5px;color:#6c45ad}
    .recap-preview-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
    .recap-card-item{border:1px solid #ece0f5;border-radius:12px;padding:8px;background:#faf7fd;text-align:center}
    .recap-card-item img{width:100%;height:auto;border-radius:8px;box-shadow:0 4px 14px rgba(100,66,148,.14);display:block;margin-bottom:7px}
    .recap-card-item button{width:100%;border:0;border-radius:99px;padding:7px 10px;background:#f1e6fa;color:#744ab8;font-size:11.5px;font-weight:700}
  `;
  document.head.append(style);

  const entryAnchor = document.getElementById('dailyDetails');
  let entryBadgeEl = null;
  if (entryAnchor) {
    const card = document.createElement('section');
    card.className = 'recap-entry-card';
    card.id = 'liveRecapEntryCard';
    card.innerHTML = `
      <div class="recap-entry-top">
        <strong>📦 今日直播复习包（发抖音群 / 离线复习）</strong>
        <span class="recap-entry-badge" id="liveRecapSummaryBadge">今日待记录</span>
      </div>
      <button type="button" class="recap-entry-btn" id="openLiveRecapModal">✨ 一键整理今日直播内容（抖音群图片 / 离线网页）</button>
    `;
    entryAnchor.after(card);
    entryBadgeEl = document.getElementById('liveRecapSummaryBadge');
  }

  function refreshSummaryBadge() {
    if (!entryBadgeEl) return;
    const today = todayStr();
    const b = ensureRecapBucket(today);
    const words = collectTodayWords('live');
    const parts = [`${words.length} 词`];
    if (b.stories.length) parts.push(`${b.stories.length} 篇漫读`);
    if (b.readings.length) parts.push(`${b.readings.length} 段连读`);
    if (b.practices.length) parts.push(`${b.practices.length} 条造句`);
    entryBadgeEl.textContent = `今日已录：${parts.join(' · ')}`;
  }
  refreshSummaryBadge();

  const modalBg = document.createElement('div');
  modalBg.className = 'recap-modal-bg';
  modalBg.id = 'liveRecapModalBg';
  modalBg.innerHTML = `
    <div class="recap-modal" role="dialog" aria-modal="true" aria-label="导出今日直播复习包">
      <div class="recap-modal-head">
        <h3>📦 导出今日直播复习包</h3>
        <button type="button" class="recap-modal-close" id="liveRecapClose" aria-label="关闭">✕</button>
      </div>
      <div class="recap-field">
        <label for="recapTitleInput">封面主标题（导出前随时改；导出后的离线网页里也能继续改！）</label>
        <input id="recapTitleInput" type="text" maxlength="60" placeholder="例如：Nora 宝妈英语自习室 · 每日复习包">
      </div>
      <div class="recap-field">
        <label for="recapSubtitleInput">期数 / 日期副标题</label>
        <input id="recapSubtitleInput" type="text" maxlength="80" placeholder="例如：2026-12-04 · 从零开始，一起慢慢变好">
      </div>
      <div class="recap-field">
        <label for="recapFooterInput">底部暖心寄语 / 署名</label>
        <input id="recapFooterInput" type="text" maxlength="80" placeholder="例如：把童年还给孩子，把成长还给自己 · Nora 免费分享">
      </div>
      <div class="recap-field">
        <label for="recapWordScope">单词收录范围</label>
        <select id="recapWordScope">
          <option value="live" selected>🎯 今日直播学过的词（今日新增 + 今日复习过）</option>
          <option value="added">✨ 仅今日新增的词</option>
          <option value="weak">🔥 易忘 / 模糊重点词</option>
        </select>
      </div>
      <div class="recap-checks" id="recapSectionChecks">
        <label><input type="checkbox" id="recapIncWords" checked> <span id="recapWordsLbl">今日单词</span></label>
        <label><input type="checkbox" id="recapIncStories" checked> <span id="recapStoriesLbl">词汇漫读</span></label>
        <label><input type="checkbox" id="recapIncReadings" checked> <span id="recapReadingsLbl">地道读法</span></label>
        <label><input type="checkbox" id="recapIncPractices" checked> <span id="recapPracticesLbl">造句笔记</span></label>
        <label style="grid-column:1/-1"><input type="checkbox" id="recapIncQuiz" checked> <span>附带离线互动小测验（仅离线网页版）</span></label>
      </div>
      <div class="recap-export-grid">
        <button type="button" class="recap-export-btn primary" id="recapGenImagesBtn">
          <div>🖼️ 生成抖音群高清复习卡片图（PNG）<small>专为抖音群优化：1080px 高清分页不糊，宝妈点开就能存相册</small></div>
          <span>预览 ›</span>
        </button>
        <button type="button" class="recap-export-btn soft" id="recapExportHtmlBtn">
          <div>📦 下载全套离线互动网页（.html）<small>内置 Kokoro Heart 语音；能翻卡、点读、跟读录音与回放</small></div>
          <span>下载 ›</span>
        </button>
        <button type="button" class="recap-export-btn outline" id="recapCancelAudioBtn" hidden>取消 Kokoro 音频导出</button>
        <button type="button" class="recap-export-btn outline" id="recapPrintPdfBtn">
          <div>🖨️ 打开打印 / 存为 PDF 版<small>适合打印纸质复习单，或在 Safari 里直接「存储为 PDF」</small></div>
          <span>打开 ›</span>
        </button>
      </div>
      <p class="recap-status" id="recapStatus">不会包含任何 API Key 或个人隐私信息，放心发群分享。</p>
      <div class="recap-preview-wrap" id="recapPreviewWrap" hidden>
        <div class="recap-preview-head">
          <strong id="recapPreviewCount">已生成复习卡片图</strong>
          <button type="button" class="primary" id="recapDownloadAllImgs" style="border:0;border-radius:99px;padding:7px 13px;font-size:12px;font-weight:700">⬇ 全部保存到电脑</button>
        </div>
        <div class="recap-preview-list" id="recapPreviewList"></div>
      </div>
    </div>
  `;
  document.body.append(modalBg);

  const titleInput = document.getElementById('recapTitleInput');
  const subtitleInput = document.getElementById('recapSubtitleInput');
  const footerInput = document.getElementById('recapFooterInput');
  const wordScopeEl = document.getElementById('recapWordScope');
  const statusEl = document.getElementById('recapStatus');
  const previewWrap = document.getElementById('recapPreviewWrap');
  const previewList = document.getElementById('recapPreviewList');
  const previewCount = document.getElementById('recapPreviewCount');

  let generatedImages = [];

  function syncModalCounts() {
    const b = ensureRecapBucket();
    const words = collectTodayWords(wordScopeEl.value);
    document.getElementById('recapWordsLbl').textContent = `今日单词（${words.length} 个）`;
    document.getElementById('recapStoriesLbl').textContent = `词汇漫读（${b.stories.length} 篇）`;
    document.getElementById('recapReadingsLbl').textContent = `地道读法（${b.readings.length} 段）`;
    document.getElementById('recapPracticesLbl').textContent = `造句笔记（${b.practices.length} 条）`;
  }

  function currentModalOptions() {
    const prefs = {
      title: titleInput.value.trim() || defaultPrefs().title,
      subtitleSuffix: subtitleInput.value.replace(/^\d{4}-\d{2}-\d{2}\s*[·•-]\s*/, '').trim() || defaultPrefs().subtitleSuffix,
      footer: footerInput.value.trim() || defaultPrefs().footer,
    };
    savePrefs(prefs);
    return {
      title: prefs.title,
      subtitle: subtitleInput.value.trim() || `${todayStr()} · ${prefs.subtitleSuffix}`,
      footer: prefs.footer,
      wordScope: wordScopeEl.value,
      includeWords: document.getElementById('recapIncWords').checked,
      includeStories: document.getElementById('recapIncStories').checked,
      includeReadings: document.getElementById('recapIncReadings').checked,
      includePractices: document.getElementById('recapIncPractices').checked,
      includeQuiz: document.getElementById('recapIncQuiz').checked,
      fallbackCurrentReading: true,
    };
  }

  function openModal() {
    const prefs = loadPrefs();
    titleInput.value = prefs.title;
    subtitleInput.value = `${todayStr()} · ${prefs.subtitleSuffix}`;
    footerInput.value = prefs.footer;
    previewWrap.hidden = true;
    previewList.innerHTML = '';
    generatedImages = [];
    statusEl.textContent = '不会包含任何 API Key 或个人隐私信息，放心发群分享。';
    syncModalCounts();
    modalBg.classList.add('open');
  }

  document.getElementById('openLiveRecapModal')?.addEventListener('click', openModal);
  document.getElementById('liveRecapClose').onclick = () => modalBg.classList.remove('open');
  modalBg.onclick = e => { if (e.target === modalBg) modalBg.classList.remove('open'); };
  wordScopeEl.onchange = syncModalCounts;

  /* ===================== Format 1: Douyin Group HD PNG Cards ===================== */
  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapMixedText(ctx, text, maxW) {
    const lines = [];
    for (const para of String(text || '').split('\n')) {
      if (!para.trim()) continue;
      // Split into words + CJK chars so English words never break mid-word.
      const units = para.match(/[A-Za-z0-9'’-]+[.,!?;:]*\s*|./g) || [para];
      let line = '';
      for (const u of units) {
        if (ctx.measureText(line + u).width > maxW && line.trim()) {
          lines.push(line.trimEnd());
          line = u.replace(/^\s+/, '');
        } else {
          line += u;
        }
      }
      if (line.trim()) lines.push(line.trimEnd());
    }
    return lines;
  }

  function createCardCanvas(height) {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_W;
    canvas.height = Math.max(1280, Math.round(height));
    const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#f7f0fe');
    bg.addColorStop(0.5, '#fcfaff');
    bg.addColorStop(1, '#f3e8fc');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CARD_W, canvas.height);
    // Decorative subtle blobs
    ctx.fillStyle = 'rgba(176,134,224,0.11)';
    ctx.beginPath(); ctx.arc(980, 90, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(105,183,160,0.09)';
    ctx.beginPath(); ctx.arc(90, canvas.height - 120, 180, 0, Math.PI * 2); ctx.fill();
    return { canvas, ctx };
  }

  function drawCardHeader(ctx, payload, sectionTag, pageNum, totalPages) {
    const padX = 56;
    // Top title card
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(128,89,193,0.10)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, padX, 46, CARD_W - padX * 2, 182, 28);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#e7d7f4';
    ctx.lineWidth = 2;
    roundRect(ctx, padX, 46, CARD_W - padX * 2, 182, 28);
    ctx.stroke();

    // Section badge pill + page number
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    const tagW = ctx.measureText(sectionTag).width + 38;
    ctx.fillStyle = '#f1e5fb';
    roundRect(ctx, padX + 30, 72, tagW, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#794ec0';
    ctx.textBaseline = 'middle';
    ctx.fillText(sectionTag, padX + 49, 93);

    const pageBadge = `${pageNum} / ${totalPages}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9987ad';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    ctx.fillText(pageBadge, CARD_W - padX - 30, 93);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Main Cover Title
    ctx.fillStyle = '#38244f';
    ctx.font = '800 36px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    ctx.fillText(payload.title, padX + 30, 158, CARD_W - padX * 2 - 60);

    // Subtitle
    ctx.fillStyle = '#87759c';
    ctx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    ctx.fillText(payload.subtitle, padX + 30, 200, CARD_W - padX * 2 - 60);

    return 258;
  }

  function drawCardFooter(ctx, canvasH, footerText) {
    ctx.save();
    ctx.strokeStyle = '#e8daf4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(70, canvasH - 86);
    ctx.lineTo(CARD_W - 70, canvasH - 86);
    ctx.stroke();
    ctx.fillStyle = '#8c78a4';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(footerText || 'Nora 英语学习工具', CARD_W / 2, canvasH - 42, CARD_W - 110);
    ctx.restore();
  }

  function layoutReaderTokensForCard(ctx, items, maxW, fontSize, underSize) {
    const rows = [];
    let row = [], rowW = 0;
    const spaceW = Math.round(fontSize * 0.28);
    const measured = items.map(item => {
      ctx.font = `${item.bold ? '700' : '500'} ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
      const mainW = ctx.measureText(item.text).width;
      let underW = 0;
      if (item.under) {
        ctx.font = `600 ${underSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
        underW = ctx.measureText(item.under).width;
      }
      return { ...item, mainW, underW, boxW: Math.max(mainW, underW) };
    });
    const groups = [];
    for (const m of measured) {
      if (m.attachLeft && groups.length) groups.at(-1).push(m);
      else groups.push([m]);
    }
    for (const group of groups) {
      const first = group[0];
      const noLead = first.kind === 'mark' || /^[,.;:!?'"’”)\]]/.test(first.text);
      const prev = row.at(-1);
      const prevNoTrail = prev && (prev.text === '‿' || /^[('"‘“\[]/.test(prev.text));
      const leadGap = row.length === 0 ? 0 : (noLead || prevNoTrail ? Math.round(spaceW * 0.26) : spaceW);
      const groupW = group.reduce((s, it, i) => s + it.boxW + (i === 0 ? 0 : 2), 0);
      if (row.length > 0 && rowW + leadGap + groupW > maxW) {
        rows.push(row);
        row = group.map((it, i) => ({ ...it, gap: i === 0 ? 0 : 2 }));
        rowW = groupW;
      } else {
        group.forEach((it, i) => row.push({ ...it, gap: i === 0 ? leadGap : 2 }));
        rowW += leadGap + groupW;
      }
    }
    if (row.length) rows.push(row);
    return rows;
  }

  function buildDouyinCardSpecs(payload) {
    const specs = [];
    // 1. Word cards (6 words per card so every card stays crisp & readable on phone!)
    if (payload.words.length) {
      const perCard = 6;
      for (let i = 0; i < payload.words.length; i += perCard) {
        const chunk = payload.words.slice(i, i + perCard);
        const partIdx = Math.floor(i / perCard) + 1;
        const partTotal = Math.ceil(payload.words.length / perCard);
        specs.push({
          kind: 'words',
          tag: partTotal > 1 ? `📖 今日核心单词（${partIdx}/${partTotal}）` : `📖 今日核心单词（共 ${payload.words.length} 词）`,
          name: `单词卡${partTotal > 1 ? `-${partIdx}` : ''}`,
          words: chunk,
        });
      }
    }
    // 2. Stories / Dialogues
    payload.stories.forEach((story, idx) => {
      specs.push({
        kind: 'story',
        tag: story.mode === 'dialogue' ? '💬 今日日常对话' : story.mode === 'rewrite' ? '✍️ 今日外文改写' : '📚 今日词汇漫读',
        name: `词汇漫读${payload.stories.length > 1 ? `-${idx + 1}` : ''}`,
        story,
      });
    });
    // 3. Readings (up to 4 sentences per card for crisp large font)
    payload.readings.forEach((reading, rIdx) => {
      const perCard = 4;
      for (let i = 0; i < reading.sentences.length; i += perCard) {
        const chunk = reading.sentences.slice(i, i + perCard);
        const partIdx = Math.floor(i / perCard) + 1;
        const partTotal = Math.ceil(reading.sentences.length / perCard);
        specs.push({
          kind: 'reading',
          tag: partTotal > 1 ? `🎙 今日地道连读（${partIdx}/${partTotal}）` : '🎙 今日地道连读',
          name: `地道连读${payload.readings.length > 1 ? `-${rIdx + 1}` : ''}${partTotal > 1 ? `-${partIdx}` : ''}`,
          sentences: chunk,
        });
      }
    });
    // 4. Practices (up to 3 per card)
    if (payload.practices.length) {
      for (let i = 0; i < payload.practices.length; i += 3) {
        specs.push({
          kind: 'practice',
          tag: '✍️ 今日造句与地道改写',
          name: `造句笔记${payload.practices.length > 3 ? `-${Math.floor(i / 3) + 1}` : ''}`,
          practices: payload.practices.slice(i, i + 3),
        });
      }
    }
    return specs;
  }

  function renderDouyinCard(spec, payload, pageNum, totalPages) {
    const padX = 56;
    const cardW = CARD_W - padX * 2;
    const innerW = cardW - 64;
    const measureCtx = document.createElement('canvas').getContext('2d');

    if (spec.kind === 'words') {
      const measured = spec.words.map(w => {
        measureCtx.font = '600 24px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        const meaningLines = wrapMixedText(measureCtx, w.meaning, innerW);
        const collocs = (w.collocations || []).slice(0, 2).map(c => c.zh ? `${c.en}（${c.zh}）` : c.en).join('  ·  ');
        measureCtx.font = '500 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        const collocLines = collocs ? wrapMixedText(measureCtx, '搭配：' + collocs, innerW) : [];
        measureCtx.font = '500 22px Georgia, "Times New Roman", serif';
        const exLines = w.example ? wrapMixedText(measureCtx, w.example, innerW) : [];
        measureCtx.font = '500 20px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        const trLines = w.translation ? wrapMixedText(measureCtx, w.translation, innerW) : [];
        const h = 58 + meaningLines.length * 32 + (collocLines.length ? collocLines.length * 29 + 6 : 0) + (exLines.length ? exLines.length * 30 + 10 : 0) + (trLines.length ? trLines.length * 28 + 2 : 0) + 26;
        return { w, meaningLines, collocLines, exLines, trLines, h };
      });
      const totalH = 270 + measured.reduce((s, m) => s + m.h + 18, 0) + 110;
      const { canvas, ctx } = createCardCanvas(totalH);
      let y = drawCardHeader(ctx, payload, spec.tag, pageNum, totalPages);

      for (const m of measured) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(128,89,193,0.08)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        roundRect(ctx, padX, y, cardW, m.h, 22);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ece0f5';
        ctx.lineWidth = 1.5;
        roundRect(ctx, padX, y, cardW, m.h, 22);
        ctx.stroke();

        const x = padX + 32;
        let cy = y + 46;
        ctx.font = '800 32px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillStyle = '#6c45ad';
        ctx.fillText(m.w.word, x, cy);
        const wordW = ctx.measureText(m.w.word).width;
        if (m.w.ipa) {
          ctx.font = '500 23px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#8b799e';
          ctx.fillText(m.w.ipa, x + wordW + 16, cy, Math.max(80, innerW - wordW - 16));
        }
        cy += 36;
        ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillStyle = '#3d2d52';
        for (const line of m.meaningLines) { ctx.fillText(line, x, cy); cy += 32; }

        if (m.collocLines.length) {
          cy += 4;
          ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          ctx.fillStyle = '#7e56bd';
          for (const line of m.collocLines) { ctx.fillText(line, x, cy); cy += 29; }
        }
        if (m.exLines.length) {
          cy += 8;
          ctx.font = '500 22px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#473959';
          for (const line of m.exLines) { ctx.fillText(line, x, cy); cy += 30; }
        }
        if (m.trLines.length) {
          ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          ctx.fillStyle = '#867598';
          for (const line of m.trLines) { ctx.fillText(line, x, cy); cy += 28; }
        }
        y += m.h + 18;
      }
      drawCardFooter(ctx, canvas.height, payload.footer);
      return canvas;
    }

    if (spec.kind === 'story') {
      const s = spec.story;
      measureCtx.font = '500 25px Georgia, "Times New Roman", serif';
      const paraBlocks = s.paragraphs.map((p, i) => ({
        en: wrapMixedText(measureCtx, p, innerW),
        zh: s.translations?.[i] ? (() => {
          measureCtx.font = '500 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          const out = wrapMixedText(measureCtx, s.translations[i], innerW);
          measureCtx.font = '500 25px Georgia, "Times New Roman", serif';
          return out;
        })() : [],
      }));
      const kwText = (s.words || []).map(w => `${w.word}（${w.meaning}）`).join('  ·  ');
      measureCtx.font = '600 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      const kwLines = kwText ? wrapMixedText(measureCtx, kwText, innerW) : [];

      const bodyH = 74 + paraBlocks.reduce((sum, b) => sum + b.en.length * 38 + (b.zh.length ? b.zh.length * 32 + 12 : 0) + 26, 0) + (kwLines.length ? kwLines.length * 30 + 62 : 0);
      const { canvas, ctx } = createCardCanvas(270 + bodyH + 120);
      const y0 = drawCardHeader(ctx, payload, spec.tag, pageNum, totalPages);

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(128,89,193,0.08)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      roundRect(ctx, padX, y0, cardW, bodyH, 24);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ece0f5';
      ctx.lineWidth = 1.5;
      roundRect(ctx, padX, y0, cardW, bodyH, 24);
      ctx.stroke();

      const x = padX + 32;
      let y = y0 + 52;
      ctx.fillStyle = '#6c45ad';
      ctx.font = '800 31px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillText(s.title, x, y, innerW);
      y += 42;

      for (const b of paraBlocks) {
        ctx.font = '500 25px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#38294c';
        for (const line of b.en) { ctx.fillText(line, x, y); y += 38; }
        if (b.zh.length) {
          y += 6;
          ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          ctx.fillStyle = '#7e6d92';
          for (const line of b.zh) { ctx.fillText(line, x, y); y += 32; }
        }
        y += 22;
      }

      if (kwLines.length) {
        ctx.fillStyle = '#f8f2fe';
        roundRect(ctx, x - 8, y - 16, innerW + 16, kwLines.length * 30 + 48, 16);
        ctx.fill();
        ctx.fillStyle = '#7b52bf';
        ctx.font = '700 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillText('✨ 本篇重点词汇', x + 8, y + 14);
        y += 44;
        ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillStyle = '#57446f';
        for (const line of kwLines) { ctx.fillText(line, x + 8, y); y += 30; }
      }
      drawCardFooter(ctx, canvas.height, payload.footer);
      return canvas;
    }

    if (spec.kind === 'reading') {
      const fs = 32, us = 16, step = 68;
      const blocks = spec.sentences.map(sent => {
        const rows = layoutReaderTokensForCard(measureCtx, sent.items, innerW, fs, us);
        measureCtx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        const glossLines = sent.gloss ? wrapMixedText(measureCtx, sent.gloss, innerW) : [];
        const rules = (sent.rules || []).slice(0, 3);
        const h = 34 + rows.length * step + (glossLines.length ? glossLines.length * 32 + 12 : 0) + (rules.length ? rules.length * 32 + 22 : 0) + 22;
        return { sent, rows, glossLines, rules, h };
      });
      const totalH = 290 + blocks.reduce((s, b) => s + b.h + 20, 0) + 115;
      const { canvas, ctx } = createCardCanvas(totalH);
      let y = drawCardHeader(ctx, payload, spec.tag, pageNum, totalPages);

      ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillStyle = '#8e7ba3';
      ctx.textAlign = 'center';
      ctx.fillText('红字 = 连读/缩读/弱读   ·   ‿ = 连着读   ·   ↘ ↗ = 句尾语调', CARD_W / 2, y + 12);
      ctx.textAlign = 'left';
      y += 38;

      for (const b of blocks) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(128,89,193,0.08)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        roundRect(ctx, padX, y, cardW, b.h, 22);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ece0f5';
        ctx.lineWidth = 1.5;
        roundRect(ctx, padX, y, cardW, b.h, 22);
        ctx.stroke();

        const x0 = padX + 32;
        let lineY = y + 52;
        for (const row of b.rows) {
          let rx = x0;
          for (const tk of row) {
            rx += tk.gap;
            const cOff = (tk.boxW - tk.mainW) / 2;
            ctx.font = `${tk.bold ? '700' : '500'} ${fs}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
            ctx.fillStyle = tk.red ? '#d63b64' : (tk.bold ? '#35224b' : '#4a3a5c');
            ctx.fillText(tk.text, rx + cOff, lineY);
            if (tk.under) {
              ctx.font = `600 ${us}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
              ctx.fillStyle = '#d64d6d';
              ctx.fillText(tk.under, rx + (tk.boxW - tk.underW) / 2, lineY + 20);
            }
            rx += tk.boxW;
          }
          lineY += step;
        }
        let subY = y + 34 + b.rows.length * step;
        if (b.glossLines.length) {
          subY += 12;
          ctx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          ctx.fillStyle = '#756684';
          for (const gl of b.glossLines) { ctx.fillText(gl, x0, subY); subY += 32; }
        }
        if (b.rules.length) {
          subY += 10;
          ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
          for (const r of b.rules) {
            ctx.fillStyle = '#c43b60';
            const lineText = `• ${r.tag ? `[${r.tag}] ` : ''}${r.title}`;
            ctx.fillText(lineText, x0, subY, innerW);
            subY += 30;
          }
        }
        y += b.h + 20;
      }
      drawCardFooter(ctx, canvas.height, payload.footer);
      return canvas;
    }

    // Practice cards
    const pBlocks = spec.practices.map(p => {
      measureCtx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      const inLines = wrapMixedText(measureCtx, '我的造句：' + p.input, innerW);
      const natLines = p.natural_version ? wrapMixedText(measureCtx, '✨ 地道美式：' + p.natural_version, innerW) : [];
      const zhLines = p.natural_zh ? wrapMixedText(measureCtx, p.natural_zh, innerW) : [];
      const bonusLines = p.bonus_example ? wrapMixedText(measureCtx, '再学一句：' + p.bonus_example, innerW) : [];
      const h = 44 + (p.words.length ? 36 : 0) + inLines.length * 33 + natLines.length * 34 + zhLines.length * 30 + bonusLines.length * 32 + 44;
      return { p, inLines, natLines, zhLines, bonusLines, h };
    });
    const totalH = 270 + pBlocks.reduce((s, b) => s + b.h + 20, 0) + 115;
    const { canvas, ctx } = createCardCanvas(totalH);
    let y = drawCardHeader(ctx, payload, spec.tag, pageNum, totalPages);
    for (const b of pBlocks) {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(128,89,193,0.08)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      roundRect(ctx, padX, y, cardW, b.h, 22);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#ece0f5';
      ctx.lineWidth = 1.5;
      roundRect(ctx, padX, y, cardW, b.h, 22);
      ctx.stroke();

      const x = padX + 32;
      let cy = y + 46;
      if (b.p.words.length) {
        ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillStyle = '#8059c1';
        ctx.fillText('练习词：' + b.p.words.join(' · '), x, cy, innerW);
        cy += 36;
      }
      ctx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillStyle = '#5c4b70';
      for (const l of b.inLines) { ctx.fillText(l, x, cy); cy += 33; }
      cy += 8;
      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillStyle = '#336b59';
      for (const l of b.natLines) { ctx.fillText(l, x, cy); cy += 34; }
      ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillStyle = '#7e6d92';
      for (const l of b.zhLines) { ctx.fillText(l, x, cy); cy += 30; }
      if (b.bonusLines.length) {
        cy += 8;
        ctx.fillStyle = '#6c45ad';
        for (const l of b.bonusLines) { ctx.fillText(l, x, cy); cy += 32; }
      }
      y += b.h + 20;
    }
    drawCardFooter(ctx, canvas.height, payload.footer);
    return canvas;
  }

  function downloadDataUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
  }

  document.getElementById('recapGenImagesBtn').onclick = () => {
    const payload = collectRecapPayload(currentModalOptions());
    const specs = buildDouyinCardSpecs(payload);
    if (!specs.length) {
      statusEl.textContent = '当前没有勾选任何有内容的板块，请先勾选至少一项（如今日单词）。';
      notify('请先勾选至少一个有内容的板块');
      return;
    }
    generatedImages = specs.map((spec, idx) => {
      const canvas = renderDouyinCard(spec, payload, idx + 1, specs.length);
      return {
        filename: `${payload.title.replace(/[\\/:*?"<>|]/g, '').slice(0, 24) || 'Nora复习包'}-${payload.day}-${String(idx + 1).padStart(2, '0')}-${spec.name}.png`,
        label: `第 ${idx + 1} 张 · ${spec.name}`,
        dataUrl: canvas.toDataURL('image/png'),
      };
    });
    previewCount.textContent = `已生成 ${generatedImages.length} 张 1080px 抖音群高清图`;
    previewList.innerHTML = generatedImages.map((img, i) => `
      <div class="recap-card-item">
        <img src="${img.dataUrl}" alt="${escapeHtml(img.label)}">
        <button type="button" data-dl-img="${i}">⬇ 保存：${escapeHtml(img.label)}</button>
      </div>
    `).join('');
    previewList.querySelectorAll('[data-dl-img]').forEach(btn => {
      btn.onclick = () => {
        const img = generatedImages[Number(btn.dataset.dlImg)];
        if (img) downloadDataUrl(img.dataUrl, img.filename);
      };
    });
    previewWrap.hidden = false;
    statusEl.textContent = `已生成 ${generatedImages.length} 张高清复习卡片图！保存后直接发到抖音群，宝妈手机点开就是大图、绝不模糊。`;
    notify(`已生成 ${generatedImages.length} 张抖音群高清卡片图 ✨`);
  };

  document.getElementById('recapDownloadAllImgs').onclick = () => {
    if (!generatedImages.length) return;
    generatedImages.forEach((img, idx) => {
      setTimeout(() => downloadDataUrl(img.dataUrl, img.filename), idx * 240);
    });
    notify(`正在依次保存全部 ${generatedImages.length} 张高清图…`);
  };

  /* ===================== Format 2 & 3: Editable Standalone Offline HTML + Print/PDF ===================== */
  function jsonForScript(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  }

  function recapAudioKey(text) {
    return String(text || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function collectRecapSpeechTexts(payload) {
    const texts = new Map();
    const add = value => {
      const text = String(value || '').trim().replace(/\s+/g, ' ');
      const key = recapAudioKey(text);
      if (key && !texts.has(key)) texts.set(key, text);
    };
    const addTokens = value => {
      for (const word of String(value || '').match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || []) add(word);
    };
    for (const word of payload.words || []) {
      add(word.word);
      add(word.example);
      addTokens(word.example);
      for (const collocation of word.collocations || []) add(collocation.en);
    }
    for (const story of payload.stories || []) {
      const paragraphs = story.paragraphs || [];
      add(paragraphs.join(' '));
      paragraphs.forEach(addTokens);
    }
    for (const reading of payload.readings || []) {
      for (const sentence of reading.sentences || []) {
        add(sentence.sentence);
        addTokens(sentence.sentence);
        const line = document.createElement('div');
        line.innerHTML = sentence.lineHtml || '';
        line.querySelectorAll('button[data-say]').forEach(button => add(button.dataset.say));
      }
    }
    for (const practice of payload.practices || []) {
      add(practice.natural_version);
      add(practice.bonus_example);
    }
    return [...texts];
  }

  async function generateRecapKokoroAudio(payload, statusEl, cancelled) {
    if (location.protocol === 'file:') throw new Error('请通过 Nora 启动器打开后再生成 Kokoro 离线网页');
    const texts = collectRecapSpeechTexts(payload);
    const audio = {};
    const speed = 0.9;
    for (let index = 0; index < texts.length; index++) {
      if (cancelled()) throw new Error('已取消导出；生成过的音频仍保存在本机缓存中');
      const [key, text] = texts[index];
      statusEl.textContent = `正在生成 Kokoro Heart 离线语音 ${index + 1}/${texts.length}；首次需要逐段生成，之后可复用缓存。`;
      const cacheKey = `kokoro-v2:af_heart:${speed}:${text}`;
      let blob = speechAudioCache.get(cacheKey) || await readStoredAudio(cacheKey);
      if (!blob) {
        const engine = await ensureKokoro();
        const results = [];
        for (const chunk of splitForSpeech(text)) {
          if (cancelled()) throw new Error('已取消导出；生成过的音频仍保存在本机缓存中');
          results.push(await engine.generate(chunk, { voice: 'af_heart', speed }));
        }
        if (!results.length) throw new Error(`无法为「${text.slice(0, 30)}」生成 Kokoro 语音`);
        blob = continuousKokoroBlob(results);
        cacheSpeechAudio(cacheKey, blob);
        await storeAudio(cacheKey, blob);
      }
      if (typeof ensurePcm16Wav === 'function') blob = await ensurePcm16Wav(blob);
      audio[key] = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('无法把 Kokoro 语音写入离线网页'));
        reader.readAsDataURL(blob);
      });
    }
    if (cancelled()) throw new Error('已取消导出；生成过的音频仍保存在本机缓存中');
    return audio;
  }

  function buildMiniOfflineDict(payload) {
    // Include all words from today + offline dictionary entries matching words in today's stories/readings/examples!
    const dict = {};
    const addEntry = (w, ipa, meaning) => {
      const k = String(w || '').trim().toLowerCase();
      if (!k || (!ipa && !meaning)) return;
      if (!dict[k]) dict[k] = [ipa || '', meaning || ''];
    };
    for (const w of payload.words || []) addEntry(w.word, w.ipa, w.meaning);
    for (const s of payload.stories || []) {
      for (const w of s.words || []) addEntry(w.word, w.ipa, w.meaning);
    }
    const textPool = [
      ...(payload.words || []).map(w => `${w.word} ${w.example || ''} ${(w.collocations || []).map(c => c.en).join(' ')}`),
      ...(payload.stories || []).map(s => (s.paragraphs || []).join(' ')),
      ...(payload.readings || []).map(r => r.text || ''),
      ...(payload.practices || []).map(p => `${p.input || ''} ${p.natural_version || ''} ${p.bonus_example || ''}`),
    ].join(' ');
    const tokens = new Set((textPool.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || []).map(t => t.replace(/’/g, "'").toLowerCase()));
    const offlineLookup = typeof window.noraOfflineLookup === 'function' ? window.noraOfflineLookup : null;
    for (const tk of tokens) {
      if (dict[tk]) continue;
      if (offlineLookup) {
        const hit = offlineLookup(tk);
        if (hit && (hit.ipa || hit.meaning)) addEntry(tk, hit.ipa, hit.meaning);
      }
    }
    return dict;
  }

  function cleanRecapReadingLineHtml(html) {
    const line = document.createElement('div');
    line.innerHTML = String(html || '');
    line.querySelectorAll('.sentence-audio-controls,.reader-toolbar,.selected-phrase').forEach(el => {
      if (el.classList.contains('selected-phrase')) el.classList.remove('selected-phrase');
      else el.remove();
    });
    return line.innerHTML;
  }

  function buildStandaloneRecapHtml(payload) {
    const miniDict = buildMiniOfflineDict(payload);
    const safeData = {
      day: payload.day,
      title: payload.title,
      subtitle: payload.subtitle,
      footer: payload.footer,
      includeQuiz: payload.includeQuiz,
      words: payload.words,
      stories: payload.stories,
      readings: payload.readings.map(r => ({
        text: r.text,
        sentences: r.sentences.map(s => ({
          sentence: s.sentence,
          gloss: s.gloss,
          rules: s.rules,
          lineHtml: cleanRecapReadingLineHtml(s.lineHtml),
        })),
      })),
      practices: payload.practices,
      audio: payload.audio || {},
      audioBaseSpeed: 0.9,
    };

    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(payload.title)} · ${escapeHtml(payload.day)}</title>
<style>
:root{--bg:#faf7ff;--paper:#fff;--ink:#342446;--muted:#847498;--line:#ece0f5;--purple:#8059c1;--purple2:#f2e7fb;--rose:#d63b64;--green:#459d82}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',Arial,sans-serif;line-height:1.65;font-size:15px}
.wrap{max-width:760px;margin:0 auto;padding:18px 14px 60px}
.hero{background:linear-gradient(135deg,#fff,#f8f1fe);border:1px solid var(--line);border-radius:22px;padding:20px 20px 16px;box-shadow:0 10px 28px rgba(112,72,168,.09);margin-bottom:14px}
.hero-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.badge{background:var(--purple2);color:var(--purple);border-radius:99px;padding:4px 11px;font-size:12px;font-weight:700}
.hero-tools{display:flex;gap:6px;flex-wrap:wrap}
.hero-tools button{border:1px solid #e2cef3;background:#fff;color:var(--purple);border-radius:99px;padding:5px 11px;font-size:12px;font-weight:600;cursor:pointer}
.hero-tools button.primary{background:var(--purple);color:#fff;border-color:var(--purple)}
.hero h1{margin:4px 0 6px;font-size:24px;line-height:1.3;color:#3c2754}
.hero .sub{margin:0;color:var(--muted);font-size:13.5px}
.editable-on{outline:2px dashed #b28ee0;border-radius:8px;padding:3px 6px;background:#fff}
.nav{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}
.nav a{text-decoration:none;background:#fff;border:1px solid var(--line);color:var(--purple);border-radius:99px;padding:7px 13px;font-size:13px;font-weight:700}
.nav a:hover{background:var(--purple2)}
.section{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;margin-bottom:14px;box-shadow:0 4px 16px rgba(112,72,168,.05)}
.sec-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.sec-head h2{margin:0;font-size:18px;color:var(--purple)}
.controls{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.btn{border:1px solid #e4d2f3;background:#faf6fe;color:var(--purple);border-radius:99px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer}
.btn.primary{background:var(--purple);color:#fff;border-color:var(--purple)}
.btn.ok{background:#e7f5ef;color:#2e7d63;border-color:#bce2d2}
select.speed{border:1px solid #e4d2f3;background:#fff;color:var(--purple);border-radius:99px;padding:5px 10px;font-size:12px;font-weight:700}
.flashcard{border:1px solid #e8d8f5;border-radius:20px;padding:24px 18px;text-align:center;background:linear-gradient(180deg,#fff,#fcf9ff);cursor:pointer;min-height:220px;display:flex;flex-direction:column;justify-content:center;gap:8px}
.flashcard h3{margin:0;font-size:34px;color:var(--purple);line-height:1.2}
.ipa{font-family:Georgia,serif;color:var(--muted);font-size:17px}
.meaning{font-size:20px;font-weight:700;color:#3d2a55;margin:4px 0}
.example{font-family:Georgia,serif;font-size:17px;color:#3f324e;margin:6px 0 2px}
.trans{font-size:13.5px;color:var(--muted)}
.chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0}
.chip{background:var(--purple2);color:#6540a4;border:0;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer}
.card-nav{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.word-grid{display:grid;gap:10px}
.word-item{border:1px solid #efe4f7;border-radius:14px;padding:12px 14px;background:#fcfaff}
.word-item-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
.word-item strong{font-size:18px;color:var(--purple)}
.story-box{margin-top:10px;padding-top:10px;border-top:1px solid #f2e8f8}
.story-box:first-of-type{margin-top:0;padding-top:0;border-top:0}
.story-box h3{margin:0 0 8px;color:#5a3793;font-size:17px}
.story-text{font-family:Georgia,serif;font-size:17px;line-height:1.95;color:#382b48}
.story-text p{margin:0 0 10px}
.story-text mark{background:#f7dce8;color:#b73c61;border-radius:5px;padding:1px 4px;cursor:pointer}
.w-tok{border:0;background:transparent;font:inherit;color:inherit;padding:0;cursor:pointer}
.w-tok:hover{background:#efe2fb;border-radius:4px}
.story-zh{background:#f7f0fc;border-radius:12px;padding:12px 14px;font-size:14px;color:#57466b;margin-top:8px}
.story-zh p{margin:0 0 6px}.story-zh p:last-child{margin:0}
.reader-card{border:1px solid #efe4f7;border-radius:16px;padding:14px;margin:10px 0;background:#fff}
.sentence-line{font-size:21px;line-height:2.2;color:#3b2a4d}
.sentence-audio-controls{display:inline-flex;align-items:center;gap:5px;margin-left:10px;vertical-align:middle;white-space:nowrap}
.sentence-audio-controls .btn{width:32px;height:32px;padding:0;display:inline-grid;place-items:center;font-size:14px}
.sentence-audio-controls .btn:disabled{opacity:.42;cursor:not-allowed}
.reading-rules[hidden],.rules-collapsed .reading-rules{display:none}
.audio-status{font-size:12px;color:var(--muted);margin:6px 0 0}
.reading-group,.pron-unit{display:inline-block;vertical-align:top;line-height:1.3}
.pron-unit{text-align:center}.pron-face,.pron-under{display:block}
.pron-face .reader-token{font:inherit;color:inherit;border:0;background:transparent;padding:0;cursor:pointer}
.pron-face .reader-token:hover{background:#f1e6fa;border-radius:4px}
.pron-unit.with-rule .pron-face{color:#e11d48;font-weight:700}
.pron-unit.is-stressed .pron-face{font-weight:800}
.pron-under{color:#c51c42;font-size:12px;font-weight:600;white-space:nowrap}
.reading-mark{display:inline-block;color:#e11d48;font-weight:800;margin:0 2px;vertical-align:top}
.reading-mark.link-mark{font-family:Georgia,serif;font-size:1.25em;transform:translateY(5px)}
.gloss{color:#78688c;font-size:14px;margin:8px 0}
.rule-box{background:#f6eefc;border-radius:10px;padding:8px 11px;font-size:13px;color:#4f3e63;margin:6px 0}
.rule-tag{color:#d34c69;font-weight:800;margin-right:6px}
.practice-card{border:1px solid #efe4f7;border-radius:14px;padding:13px 15px;margin:9px 0;background:#fcfaff}
.practice-card p{margin:5px 0}
.nat{color:#2d715c;font-weight:700}
.quiz-q{font-size:22px;font-weight:800;color:var(--purple);text-align:center;margin:12px 0 16px}
.quiz-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.quiz-opt{border:1px solid #e8daf4;background:#faf7fd;border-radius:12px;padding:12px;text-align:left;font-size:14px;cursor:pointer;color:var(--ink)}
.quiz-opt.correct{background:#e7f5ef;border-color:#84c9ae;color:#245f4b;font-weight:700}
.quiz-opt.wrong{background:#fdeef3;border-color:#e29fb4;color:#a72c50}
.popover{position:fixed;z-index:999;width:min(290px,calc(100vw - 24px));background:#fff;border:1px solid #e2cef3;border-radius:14px;padding:12px 14px;box-shadow:0 12px 32px rgba(80,50,108,.2)}
.popover[hidden]{display:none}
.pop-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.pop-head strong{font-size:16px;color:#5c3796}
.pop-head span{font-family:Georgia,serif;font-size:13px;color:#86729c}
.pop-meaning{margin:6px 0 0;font-size:13.5px;color:#463757}
.foot{text-align:center;color:var(--muted);font-size:13px;padding:16px 8px}
@media(max-width:560px){.quiz-opts{grid-template-columns:1fr}.hero h1{font-size:21px}.flashcard h3{font-size:30px}.sentence-line{font-size:19px}}
@media print{body{background:#fff}.hero-tools,.nav,.card-nav,.controls,.sentence-audio-controls,#quizSection,.popover{display:none!important}.section{box-shadow:none;break-inside:avoid}#flashMode{display:none!important}#listMode{display:grid!important}.story-zh,.reading-rules{display:block!important}}
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <div class="hero-top">
      <span class="badge">📦 离线复习包 · 无需联网</span>
      <div class="hero-tools">
        <button type="button" id="editTitleBtn">✏️ 修改标题</button>
        <button type="button" id="saveEditedBtn" hidden class="primary">💾 另存修改版</button>
        <button type="button" id="printPdfBtn">🖨️ 打印 / 存 PDF</button>
      </div>
    </div>
    <h1 id="pageTitle">${escapeHtml(payload.title)}</h1>
    <p class="sub" id="pageSub">${escapeHtml(payload.subtitle)}</p>
    <p class="audio-status" id="recapAudioStatus">Kokoro Heart 语音已内置，点击喇叭即可离线朗读。</p>
  </header>
  <nav class="nav" id="quickNav"></nav>
  <main id="mainContent"></main>
  <footer class="foot" id="pageFooter">${escapeHtml(payload.footer)}</footer>
</div>
<div class="popover" id="wordPop" hidden></div>
<script id="noraRecapData" type="application/json">${jsonForScript(safeData)}</script>
<script id="noraRecapDict" type="application/json">${jsonForScript(miniDict)}</script>
<script>
const PACK = JSON.parse(document.getElementById('noraRecapData').textContent);
const DICT = JSON.parse(document.getElementById('noraRecapDict').textContent);
const STORE_KEY = 'noraOfflineRecapDone:' + PACK.day + ':' + PACK.title.slice(0, 20);
let doneSet = new Set();
try { doneSet = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]')); } catch {}
const saveDone = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify([...doneSet])); } catch {} };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let curSpeed = 0.9;
let activeAudio = null;
const audioStatus = document.getElementById('recapAudioStatus');
const audioKey = text => String(text || '').trim().replace(/\\s+/g, ' ').toLowerCase();
function speakText(text, speed = curSpeed) {
  if (!text) return;
  const source = PACK.audio?.[audioKey(text)];
  if (!source) {
    audioStatus.textContent = '这段内容没有内置 Kokoro 语音，请从 Nora 重新下载完整离线网页。';
    return;
  }
  try {
    if (activeAudio) { activeAudio.pause(); activeAudio.currentTime = 0; }
    const player = new Audio(source);
    player.playbackRate = (Number(speed) || 0.9) / (Number(PACK.audioBaseSpeed) || 0.9);
    activeAudio = player;
    audioStatus.textContent = 'Kokoro Heart 正在朗读…';
    player.onended = () => { if (activeAudio === player) { activeAudio = null; audioStatus.textContent = 'Kokoro Heart 语音已内置，可继续点读。'; } };
    player.play().catch(() => { audioStatus.textContent = '浏览器未能播放内置音频，请先点击页面上的喇叭重试。'; });
  } catch { audioStatus.textContent = '内置 Kokoro 音频播放失败。'; }
}

const sentenceRecordings = new Map();
let activeSentenceRecorder = null;
async function toggleSentenceRecording(key, button) {
  if (activeSentenceRecorder) {
    if (activeSentenceRecorder.key === key) activeSentenceRecorder.recorder.stop();
    else audioStatus.textContent = '请先结束当前句子的录音。';
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    audioStatus.textContent = '当前打开方式不支持录音；请在支持麦克风的浏览器中打开此页。';
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream), parts = [];
    activeSentenceRecorder = { key, recorder, stream, button };
    recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      const old = sentenceRecordings.get(key);
      if (old) URL.revokeObjectURL(old);
      sentenceRecordings.set(key, URL.createObjectURL(new Blob(parts, { type: recorder.mimeType || 'audio/webm' })));
      button.textContent = '🎙';
      document.querySelectorAll('[data-replay-sent]').forEach(replay => { if (replay.dataset.replaySent === key) replay.disabled = false; });
      activeSentenceRecorder = null;
      audioStatus.textContent = '跟读已录好，点 ↻ 可反复回放。';
    };
    recorder.start();
    button.textContent = '■';
    audioStatus.textContent = '正在录音，再点一次话筒位置结束。';
  } catch { audioStatus.textContent = '未能使用麦克风，请检查浏览器录音权限。'; }
}
function replaySentenceRecording(key) {
  const source = sentenceRecordings.get(key);
  if (!source) return;
  if (activeAudio) { activeAudio.pause(); activeAudio.currentTime = 0; }
  activeAudio = new Audio(source);
  activeAudio.play().catch(() => { audioStatus.textContent = '录音回放失败，请再试一次。'; });
}

function lookupWord(raw) {
  const clean = String(raw || '').replace(/[’‘]/g, "'").replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '').toLowerCase();
  if (!clean) return null;
  const cands = [clean];
  if (clean.endsWith("'s")) cands.push(clean.slice(0, -2));
  if (clean.endsWith('ies') && clean.length > 4) cands.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('es') && clean.length > 3) cands.push(clean.slice(0, -2));
  if (clean.endsWith('s') && clean.length > 3) cands.push(clean.slice(0, -1));
  if (clean.endsWith('ed') && clean.length > 4) cands.push(clean.slice(0, -2), clean.slice(0, -1));
  if (clean.endsWith('ing') && clean.length > 5) cands.push(clean.slice(0, -3), clean.slice(0, -3) + 'e');
  for (const k of cands) {
    if (DICT[k]) return { word: clean, ipa: DICT[k][0] || '', meaning: DICT[k][1] || '' };
  }
  return { word: clean, ipa: '', meaning: '离线精简词典暂未收录，可点喇叭听发音' };
}

const pop = document.getElementById('wordPop');
function hidePop() { pop.hidden = true; }
function showPop(el, rawWord) {
  const info = lookupWord(rawWord);
  if (!info) return;
  pop.innerHTML = '<div class="pop-head"><div><strong>' + esc(info.word) + '</strong> ' + (info.ipa ? '<span>' + esc(info.ipa) + '</span>' : '') + '</div><div style="display:flex;gap:4px"><button type="button" class="btn" style="padding:2px 8px" id="popSay">🔊</button><button type="button" class="btn" style="padding:2px 8px" id="popClose">✕</button></div></div><p class="pop-meaning">' + esc(info.meaning) + '</p>';
  pop.hidden = false;
  const r = el.getBoundingClientRect(), pr = pop.getBoundingClientRect();
  const left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, r.left + r.width / 2 - pr.width / 2));
  let top = r.top - pr.height - 8;
  if (top < 12) top = Math.min(window.innerHeight - pr.height - 12, r.bottom + 8);
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(Math.max(12, top)) + 'px';
  document.getElementById('popSay').onclick = e => { e.stopPropagation(); speakText(info.word); };
  document.getElementById('popClose').onclick = e => { e.stopPropagation(); hidePop(); };
  speakText(info.word);
}
document.addEventListener('click', e => {
  if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.w-tok,mark,.reader-token')) hidePop();
});
window.addEventListener('scroll', hidePop, { passive: true });

// Editable title right inside exported HTML!
let editingTitle = false;
const editBtn = document.getElementById('editTitleBtn');
const saveEditedBtn = document.getElementById('saveEditedBtn');
const titleEl = document.getElementById('pageTitle');
const subEl = document.getElementById('pageSub');
const footEl = document.getElementById('pageFooter');
editBtn.onclick = () => {
  editingTitle = !editingTitle;
  [titleEl, subEl, footEl].forEach(el => {
    el.contentEditable = editingTitle ? 'true' : 'false';
    el.classList.toggle('editable-on', editingTitle);
  });
  editBtn.textContent = editingTitle ? '✓ 完成编辑' : '✏️ 修改标题';
  saveEditedBtn.hidden = !editingTitle;
  if (editingTitle) titleEl.focus();
  else {
    PACK.title = titleEl.textContent.trim() || PACK.title;
    PACK.subtitle = subEl.textContent.trim();
    PACK.footer = footEl.textContent.trim();
    document.title = PACK.title + ' · ' + PACK.day;
  }
};
saveEditedBtn.onclick = () => {
  PACK.title = titleEl.textContent.trim() || PACK.title;
  PACK.subtitle = subEl.textContent.trim();
  PACK.footer = footEl.textContent.trim();
  if (editingTitle) editBtn.click();
  const docClone = document.documentElement.cloneNode(true);
  docClone.querySelector('#noraRecapData').textContent = JSON.stringify(PACK).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  const mClone = docClone.querySelector('#mainContent'); if (mClone) mClone.innerHTML = '';
  const nClone = docClone.querySelector('#quickNav'); if (nClone) nClone.innerHTML = '';
  const pClone = docClone.querySelector('#wordPop'); if (pClone) { pClone.hidden = true; pClone.innerHTML = ''; }
  const htmlOut = '<!doctype html>\\n' + docClone.outerHTML;
  const blob = new Blob([htmlOut], { type: 'text/html;charset=utf-8' });
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = (PACK.title.replace(/[\\\\/:*?"<>|]/g, '').slice(0, 26) || 'Nora复习包') + '-' + PACK.day + '.html';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
};
document.getElementById('printPdfBtn').onclick = () => window.print();

function tokenizeWords(text, highlights = []) {
  const sorted = [...highlights].sort((a, b) => b.length - a.length);
  let out = '', i = 0;
  while (i < text.length) {
    const hit = sorted.find(w => text.slice(i, i + w.length).toLowerCase() === w.toLowerCase() && (i === 0 || !/[A-Za-z]/.test(text[i - 1])) && (i + w.length === text.length || !/[A-Za-z]/.test(text[i + w.length])));
    if (hit) {
      out += '<mark data-w="' + esc(hit) + '">' + esc(text.slice(i, i + hit.length)) + '</mark>';
      i += hit.length;
    } else {
      out += esc(text[i]);
      i++;
    }
  }
  return out.replace(/(<mark\\b[^>]*>[\\s\\S]*?<\\/mark>)|([^<]+)/g, (all, m, t) => m || t.replace(/\\b[A-Za-z]+(?:['’][A-Za-z]+)*\\b/g, w => '<button type="button" class="w-tok" data-w="' + esc(w) + '">' + esc(w) + '</button>'));
}

const nav = document.getElementById('quickNav');
const main = document.getElementById('mainContent');
nav.innerHTML = '';
main.innerHTML = '';
const navLinks = [];

// 1. Words section
if (PACK.words && PACK.words.length) {
  navLinks.push(['#wordsSection', '📖 今日单词 (' + PACK.words.length + ')']);
  const sec = document.createElement('section');
  sec.className = 'section'; sec.id = 'wordsSection';
  sec.innerHTML = '<div class="sec-head"><h2>📖 今日单词（点卡片翻面 · 点喇叭听读）</h2><div class="controls"><select class="speed" id="speedSel"><option value="0.75">0.75×</option><option value="0.9" selected>0.9×</option><option value="1">1×</option></select><button type="button" class="btn" id="toggleWordView">切换全览清单</button></div></div><div id="flashMode"><div class="flashcard" id="flashCard"></div><div class="card-nav"><button type="button" class="btn" id="prevW">← 上一个</button><button type="button" class="btn" id="sayW">🔊 听发音</button><button type="button" class="btn ok" id="doneW">✓ 标记掌握</button><button type="button" class="btn primary" id="nextW">下一个 →</button></div></div><div id="listMode" class="word-grid" hidden></div>';
  main.append(sec);
  let wi = 0, flipped = false, listView = false;
  const renderCard = () => {
    const w = PACK.words[wi], isDone = doneSet.has(w.word.toLowerCase());
    const chips = (w.collocations || []).map(c => '<button type="button" class="chip" data-say="' + esc(c.en) + '">' + esc(c.en) + (c.zh ? ' · ' + esc(c.zh) : '') + '</button>').join('');
    document.getElementById('flashCard').innerHTML = '<div style="font-size:12px;color:#9381a8">第 ' + (wi + 1) + ' / ' + PACK.words.length + ' 词' + (isDone ? ' · ✓ 已掌握' : '') + '</div><h3>' + esc(w.word) + '</h3><div class="ipa">' + esc(w.ipa) + '</div>' + (flipped ? '<div class="meaning">' + esc(w.meaning) + '</div>' + (chips ? '<div class="chips">' + chips + '</div>' : '') + (w.example ? '<div class="example">' + tokenizeWords(w.example) + '</div>' : '') + (w.translation ? '<div class="trans">' + esc(w.translation) + '</div>' : '') : '<div style="font-size:13px;color:#9a89ad;margin-top:8px">点击卡片翻面看中文、搭配和例句</div>');
    document.getElementById('doneW').textContent = isDone ? '✓ 已掌握' : '○ 标记掌握';
    document.querySelectorAll('#flashCard .chip').forEach(b => b.onclick = e => { e.stopPropagation(); speakText(b.dataset.say); });
  };
  document.getElementById('flashCard').onclick = e => {
    if (e.target.closest('.w-tok,.chip')) return;
    flipped = !flipped; renderCard();
  };
  document.getElementById('prevW').onclick = () => { wi = (wi - 1 + PACK.words.length) % PACK.words.length; flipped = false; renderCard(); };
  document.getElementById('nextW').onclick = () => { wi = (wi + 1) % PACK.words.length; flipped = false; renderCard(); };
  document.getElementById('sayW').onclick = () => { const w = PACK.words[wi]; speakText(flipped && w.example ? w.example : w.word); };
  document.getElementById('doneW').onclick = () => {
    const k = PACK.words[wi].word.toLowerCase();
    if (doneSet.has(k)) doneSet.delete(k); else doneSet.add(k);
    saveDone(); renderCard();
  };
  document.getElementById('speedSel').onchange = e => { curSpeed = Number(e.target.value) || 0.9; };
  document.getElementById('listMode').innerHTML = PACK.words.map(w => '<div class="word-item"><div class="word-item-top"><div><strong>' + esc(w.word) + '</strong> <span class="ipa" style="font-size:14px">' + esc(w.ipa) + '</span></div><button type="button" class="btn" data-say="' + esc(w.word) + '">🔊</button></div><div style="margin:4px 0;font-weight:600">' + esc(w.meaning) + '</div>' + (w.collocations?.length ? '<div style="font-size:12.5px;color:#724db3">搭配：' + w.collocations.map(c => esc(c.zh ? c.en + '（' + c.zh + '）' : c.en)).join(' · ') + '</div>' : '') + (w.example ? '<div class="example" style="font-size:15px">' + tokenizeWords(w.example) + '</div><div class="trans">' + esc(w.translation) + '</div>' : '') + '</div>').join('');
  document.getElementById('listMode').onclick = e => { const b = e.target.closest('[data-say]'); if (b) speakText(b.dataset.say); };
  document.getElementById('toggleWordView').onclick = e => {
    listView = !listView;
    document.getElementById('flashMode').hidden = listView;
    document.getElementById('listMode').hidden = !listView;
    e.target.textContent = listView ? '切回翻卡模式' : '切换全览清单';
  };
  renderCard();
}

// 2. Stories section
if (PACK.stories && PACK.stories.length) {
  navLinks.push(['#storiesSection', '📚 词汇漫读 (' + PACK.stories.length + ')']);
  const sec = document.createElement('section');
  sec.className = 'section'; sec.id = 'storiesSection';
  sec.innerHTML = '<div class="sec-head"><h2>📚 今日词汇漫读（点任意单词看音标翻译）</h2></div>' + PACK.stories.map((s, idx) => {
    const hl = (s.words || []).map(w => w.word);
    const body = (s.paragraphs || []).map(p => '<p>' + tokenizeWords(p, hl) + '</p>').join('');
    const zh = (s.translations || []).length ? '<div class="story-zh" id="storyZh' + idx + '" hidden>' + s.translations.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' : '';
    return '<div class="story-box"><div class="sec-head"><h3>' + esc(s.title) + '</h3><div class="controls"><button type="button" class="btn" data-story-say="' + idx + '">▶ 朗读全文</button>' + (zh ? '<button type="button" class="btn" data-story-zh="' + idx + '">译 中文翻译</button>' : '') + '</div></div><div class="story-text">' + body + '</div>' + zh + '</div>';
  }).join('');
  main.append(sec);
  sec.onclick = e => {
    const say = e.target.closest('[data-story-say]');
    if (say) speakText(PACK.stories[Number(say.dataset.storySay)].paragraphs.join(' '));
    const zh = e.target.closest('[data-story-zh]');
    if (zh) { const box = document.getElementById('storyZh' + zh.dataset.storyZh); if (box) box.hidden = !box.hidden; }
  };
}

// 3. Readings section
if (PACK.readings && PACK.readings.length) {
  navLinks.push(['#readingsSection', '🎙 地道读法 (' + PACK.readings.length + ')']);
  const sec = document.createElement('section');
  sec.className = 'section'; sec.id = 'readingsSection';
  sec.innerHTML = '<div class="sec-head"><h2>🎙 今日地道读法（红字连读 · 点词看音标）</h2><button type="button" class="btn" id="toggleRecapRules" aria-expanded="true">收起全部讲解</button></div>' + PACK.readings.map((r, ri) => (r.sentences || []).map((s, si) => {
    const key = ri + ':' + si;
    const rules = s.rules?.length ? '<div class="reading-rules">' + s.rules.map(ru => '<div class="rule-box"><span class="rule-tag">' + esc(ru.tag) + '</span><strong>' + esc(ru.title) + '</strong><div>' + esc(ru.note) + '</div></div>').join('') + '</div>' : '';
    return '<div class="reader-card"><div class="sentence-line">' + s.lineHtml + '<span class="sentence-audio-controls"><button type="button" class="btn" data-read-sent="' + key + '" aria-label="朗读这句" title="Kokoro 朗读这句">🔊</button><button type="button" class="btn" data-record-sent="' + key + '" aria-label="录制这句" title="录制跟读">🎙</button><button type="button" class="btn" data-replay-sent="' + key + '" aria-label="回放这句录音" title="反复回放录音" disabled>↻</button></span></div><div class="gloss">' + esc(s.gloss) + '</div>' + rules + '</div>';
  }).join('')).join('');
  main.append(sec);
  sec.onclick = e => {
    const toggle = e.target.closest('#toggleRecapRules');
    if (toggle) {
      const expanded = !sec.classList.toggle('rules-collapsed');
      toggle.textContent = expanded ? '收起全部讲解' : '展开全部讲解';
      toggle.setAttribute('aria-expanded', String(expanded));
      return;
    }
    const btn = e.target.closest('[data-read-sent]');
    if (btn) {
      const [ri, si] = btn.dataset.readSent.split(':').map(Number);
      speakText(PACK.readings[ri]?.sentences?.[si]?.sentence || '');
      return;
    }
    const record = e.target.closest('[data-record-sent]');
    if (record) { toggleSentenceRecording(record.dataset.recordSent, record); return; }
    const replay = e.target.closest('[data-replay-sent]');
    if (replay) replaySentenceRecording(replay.dataset.replaySent);
  };
}

// 4. Practices section
if (PACK.practices && PACK.practices.length) {
  navLinks.push(['#practiceSection', '✍️ 造句笔记 (' + PACK.practices.length + ')']);
  const sec = document.createElement('section');
  sec.className = 'section'; sec.id = 'practiceSection';
  sec.innerHTML = '<div class="sec-head"><h2>✍️ 今日造句与地道美式改写</h2></div>' + PACK.practices.map((p, i) => '<div class="practice-card">' + (p.words?.length ? '<div style="font-size:12px;color:#8059c1;font-weight:700">练习词：' + esc(p.words.join(' · ')) + '</div>' : '') + '<p><b>我的造句：</b>' + esc(p.input) + '</p>' + (p.praise ? '<p style="color:#6c5982">' + esc(p.praise) + '</p>' : '') + (p.natural_version ? '<p class="nat">✨ 地道美式：' + esc(p.natural_version) + ' <button type="button" class="btn" style="padding:2px 8px" data-nat="' + i + '">🔊</button></p><p class="trans">' + esc(p.natural_zh) + '</p>' : '') + (p.bonus_example ? '<p><b>再学一句：</b>' + esc(p.bonus_example) + ' <button type="button" class="btn" style="padding:2px 8px" data-bonus="' + i + '">🔊</button></p><p class="trans">' + esc(p.bonus_zh) + '</p>' : '') + '</div>').join('');
  main.append(sec);
  sec.onclick = e => {
    const n = e.target.closest('[data-nat]'); if (n) speakText(PACK.practices[Number(n.dataset.nat)]?.natural_version);
    const b = e.target.closest('[data-bonus]'); if (b) speakText(PACK.practices[Number(b.dataset.bonus)]?.bonus_example);
  };
}

// 5. Offline Quiz section
if (PACK.includeQuiz && PACK.words && PACK.words.length >= 2) {
  navLinks.push(['#quizSection', '✅ 离线小测验']);
  const sec = document.createElement('section');
  sec.className = 'section'; sec.id = 'quizSection';
  sec.innerHTML = '<div class="sec-head"><h2>✅ 今日离线小测验</h2><button type="button" class="btn" id="restartQuiz">重新出题</button></div><div id="quizBody"></div>';
  main.append(sec);
  let qs = [], qi = 0, score = 0;
  const startQuiz = () => {
    qs = [...PACK.words].sort(() => Math.random() - 0.5).slice(0, Math.min(10, PACK.words.length));
    qi = 0; score = 0; renderQ();
  };
  const renderQ = () => {
    const box = document.getElementById('quizBody');
    if (qi >= qs.length) {
      box.innerHTML = '<div style="text-align:center;padding:16px"><div style="font-size:24px;font-weight:800;color:#8059c1">测验完成：' + score + ' / ' + qs.length + ' 题正确 🎉</div><p class="trans">每天进步一点点，你已经很棒了！</p><button type="button" class="btn primary" id="againQuiz">再测一次</button></div>';
      document.getElementById('againQuiz').onclick = startQuiz;
      return;
    }
    const q = qs[qi];
    const distractors = PACK.words.filter(w => w.word !== q.word).sort(() => Math.random() - 0.5).slice(0, 3).map(w => w.meaning);
    const opts = [q.meaning, ...distractors].sort(() => Math.random() - 0.5);
    box.innerHTML = '<div style="text-align:center;font-size:12px;color:#8e7da4">第 ' + (qi + 1) + ' / ' + qs.length + ' 题</div><div class="quiz-q">' + esc(q.word) + ' <button type="button" class="btn" id="qSay" style="padding:3px 9px">🔊</button></div><div class="quiz-opts">' + opts.map((o, i) => '<button type="button" class="quiz-opt" data-opt="' + i + '">' + esc(o) + '</button>').join('') + '</div><div id="qFb" style="text-align:center;margin-top:12px;font-size:13.5px;color:#78668f"></div>';
    document.getElementById('qSay').onclick = () => speakText(q.word);
    box.querySelectorAll('[data-opt]').forEach(btn => btn.onclick = () => {
      box.querySelectorAll('[data-opt]').forEach(x => x.disabled = true);
      const picked = opts[Number(btn.dataset.opt)];
      if (picked === q.meaning) { score++; btn.classList.add('correct'); document.getElementById('qFb').textContent = '回答正确 ✨'; }
      else { btn.classList.add('wrong'); box.querySelectorAll('[data-opt]').forEach(x => { if (x.textContent === q.meaning) x.classList.add('correct'); }); document.getElementById('qFb').textContent = '正确答案：' + q.meaning; }
      const next = document.createElement('button'); next.type = 'button'; next.className = 'btn primary'; next.style.marginLeft = '10px'; next.textContent = qi + 1 < qs.length ? '下一题 →' : '查看成绩';
      next.onclick = () => { qi++; renderQ(); };
      document.getElementById('qFb').append(next);
    });
  };
  document.getElementById('restartQuiz').onclick = startQuiz;
  startQuiz();
}

nav.innerHTML = navLinks.map(([href, label]) => '<a href="' + href + '">' + esc(label) + '</a>').join('');

// Global click-to-lookup for any word token across the offline page!
main.addEventListener('click', e => {
  const tok = e.target.closest('.w-tok,mark[data-w],.reader-token');
  if (!tok) return;
  e.stopPropagation();
  showPop(tok, tok.dataset.w || tok.dataset.say || tok.textContent);
});
</script>
</body>
</html>`;
  }

  let cancelRecapAudio = false;
  const recapExportHtmlBtn = document.getElementById('recapExportHtmlBtn');
  const recapCancelAudioBtn = document.getElementById('recapCancelAudioBtn');
  recapCancelAudioBtn.onclick = () => { cancelRecapAudio = true; statusEl.textContent = '正在取消；当前音频生成结束后会停止。'; };
  recapExportHtmlBtn.onclick = async () => {
    const payload = collectRecapPayload(currentModalOptions());
    if (!payload.words.length && !payload.stories.length && !payload.readings.length && !payload.practices.length) {
      statusEl.textContent = '当前没有可导出的内容，请先勾选至少一个有内容的板块。';
      notify('没有可导出的内容');
      return;
    }
    cancelRecapAudio = false;
    recapExportHtmlBtn.disabled = true;
    recapCancelAudioBtn.hidden = false;
    try {
      payload.audio = await generateRecapKokoroAudio(payload, statusEl, () => cancelRecapAudio);
      const html = buildStandaloneRecapHtml(payload);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeName = (payload.title.replace(/[\\/:*?"<>|]/g, '').slice(0, 26) || 'Nora直播复习包') + '-' + payload.day + '.html';
      downloadDataUrl(url, safeName);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      statusEl.textContent = `已下载「${safeName}」（约 ${(blob.size / 1024 / 1024).toFixed(1)} MB，内置 ${Object.keys(payload.audio).length} 段 Kokoro Heart 语音）。`;
      notify('含 Kokoro 语音的离线复习包已下载 ✨');
    } catch (error) {
      console.error('直播离线网页导出失败', error);
      statusEl.textContent = error.message || 'Kokoro 语音准备失败，请重试';
      notify(statusEl.textContent);
    } finally {
      recapExportHtmlBtn.disabled = false;
      recapCancelAudioBtn.hidden = true;
      cancelRecapAudio = false;
    }
  };

  document.getElementById('recapPrintPdfBtn').onclick = () => {
    const payload = collectRecapPayload(currentModalOptions());
    if (!payload.words.length && !payload.stories.length && !payload.readings.length && !payload.practices.length) {
      notify('没有可打印的内容');
      return;
    }
    const html = buildStandaloneRecapHtml(payload);
    const win = window.open('', '_blank');
    if (!win) {
      statusEl.textContent = '浏览器拦截了新窗口，请允许弹窗，或直接下载 .html 文件打开后点「🖨️ 打印 / 存 PDF」。';
      notify('请先允许弹出窗口，或下载 HTML 后再存 PDF');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => { try { win.print(); } catch {} }, 350);
    statusEl.textContent = '已在新标签页打开打印视图，选择「存储为 PDF」即可直接发群或打印！';
  };

  // Expose helper for programmatic verification
  window.noraLiveRecap = { collectRecapPayload, buildStandaloneRecapHtml, buildDouyinCardSpecs };
})();
