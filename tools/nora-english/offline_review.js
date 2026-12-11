/* Export standalone offline review flashcards (with optional Kokoro audio) & sync mobile progress back. */
(() => {
  const anchor = document.getElementById('dailyDetails');
  if (!anchor) return;

  const style = document.createElement('style');
  style.textContent = `
    .offline-review-panel{margin-top:12px;color:#70548d;border:1px solid #eddef5;border-radius:15px;background:#fff;padding:12px 15px;font-size:12px}
    .offline-review-panel>summary{cursor:pointer;font-weight:700;color:#8059c1}
    .offline-section{margin-top:11px;padding-top:10px;border-top:1px solid #f0e6f7}
    .offline-section:first-of-type{margin-top:9px;padding-top:8px}
    .offline-section h4{margin:0 0 7px;font-size:12px;color:#62458a}
    .offline-controls{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
    .offline-controls select{flex:1 1 155px;min-width:0;border:1px solid #eddef5;border-radius:10px;background:#faf7fd;color:#62458a;padding:8px 10px;font-size:11px;font-weight:600}
    .offline-btn-row{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}
    .offline-btn-row button,.offline-file-label{flex:1 1 140px;border:0;border-radius:99px;padding:9px 12px;font-size:12px;font-weight:700;text-align:center;cursor:pointer;background:#f1e6fa;color:#8059c1}
    .offline-btn-row button.primary{background:#8059c1;color:#fff}
    .offline-btn-row button:disabled{opacity:.48;cursor:not-allowed}
    .offline-sync-input{width:100%;min-height:66px;margin-top:6px;padding:9px 11px;border:1px solid #eddef5;border-radius:12px;background:#faf7fd;color:#443350;font-size:11px;line-height:1.5;word-break:break-all}
    .offline-hint{margin:6px 0 0;font-size:11px;color:#897b93;line-height:1.55}
    .offline-tip-box{margin-top:9px;padding:9px 11px;border-radius:11px;background:#fcfaff;border:1px solid #efe5f6;font-size:11px;color:#786889;line-height:1.6}
    .offline-tip-box b{color:#70548d}
  `;
  document.head.append(style);

  const panel = document.createElement('details');
  panel.className = 'offline-review-panel';
  panel.id = 'offlineReviewPanel';
  panel.innerHTML = `
    <summary>📱 离线刷卡与手机进度同步（随时随地背单词）</summary>
    <div class="offline-section">
      <h4>1. 导出离线复习卡片包（单文件 .html）</h4>
      <div class="offline-controls">
        <select id="offlineScope" aria-label="选择导出范围">
          <option value="due">⏰ 今日到期词（推荐）</option>
          <option value="today">✨ 今日新增词</option>
          <option value="weak">🔥 易忘 / 模糊词</option>
          <option value="all">📚 全部词库</option>
        </select>
        <select id="offlineAudioMode" aria-label="选择离线语音模式">
          <option value="kokoro_full">🔊 完整 Kokoro 美音（词、搭配、例句及点读词）</option>
        </select>
      </div>
      <div class="offline-btn-row">
        <button type="button" class="primary" id="exportOfflineReviewBtn">⬇ 导出离线复习包 (.html)</button>
        <button type="button" id="cancelOfflineReviewBtn" hidden>取消导出</button>
      </div>
      <p class="offline-hint" id="offlineExportProgress">支持安卓/电脑浏览器直接打开，也可导入 iPhone 桌面 PWA 版永久离线刷卡。</p>
    </div>

    <div class="offline-section">
      <h4>2. 把手机离线复习进度同步回电脑</h4>
      <textarea id="offlineSyncInput" class="offline-sync-input" placeholder="把手机端复制的「NORA-SYNC-v1:...」同步码粘贴到这里，或点下方导入 .json 文件…"></textarea>
      <div class="offline-btn-row">
        <button type="button" class="primary" id="importSyncCodeBtn">📥 合并同步码进度</button>
        <label class="offline-file-label" for="importSyncFileInput">📂 导入进度 (.json)</label>
        <input type="file" id="importSyncFileInput" accept=".json,application/json,text/plain" hidden>
      </div>
      <p class="offline-hint" id="offlineSyncResult">合并时会按最新复习时间智能保留，不会覆盖电脑上更新的复习记录。</p>
    </div>

    <div class="offline-tip-box">
      <b>各设备打开方式：</b><br>
      • <b>安卓 / 电脑</b>：直接用 Chrome / Edge / 系统浏览器打开导出的 <code>.html</code> 即可断网刷卡。<br>
      • <b>iPhone</b>：可用免费 App（如 Documents）打开 <code>.html</code>；或用 Safari 打开 <b>手机离线桌面版（mobile/）</b> →「添加到主屏幕」→ 导入该 <code>.html</code>，以后飞行模式也能像原生 App 一样直接点开刷！
    </div>
  `;
  anchor.after(panel);

  const exportBtn = document.getElementById('exportOfflineReviewBtn');
  const cancelBtn = document.getElementById('cancelOfflineReviewBtn');
  const progressEl = document.getElementById('offlineExportProgress');
  const syncInput = document.getElementById('offlineSyncInput');
  const importCodeBtn = document.getElementById('importSyncCodeBtn');
  const importFileInput = document.getElementById('importSyncFileInput');
  const syncResultEl = document.getElementById('offlineSyncResult');

  let cancelling = false;
  const checkCancelled = () => { if (cancelling) throw new Error('离线包导出已取消；已生成的语音仍保留在本机缓存中'); };
  const jsonForScript = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

  async function compatibleWav(blob) {
    const bytes = await blob.arrayBuffer(), input = new DataView(bytes);
    if (input.byteLength < 44 || input.getUint32(0, false) !== 0x52494646 || input.getUint16(20, true) !== 3 || input.getUint16(34, true) !== 32) return blob;
    const length = Math.floor((input.byteLength - 44) / 4), output = new ArrayBuffer(44 + length * 2), view = new DataView(output);
    for (let i = 0; i < 44; i++) view.setUint8(i, input.getUint8(i));
    view.setUint32(4, 36 + length * 2, true); view.setUint16(20, 1, true);
    view.setUint32(28, input.getUint32(24, true) * input.getUint16(22, true) * 2, true);
    view.setUint16(32, input.getUint16(22, true) * 2, true); view.setUint16(34, 16, true);
    view.setUint32(40, length * 2, true);
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, input.getFloat32(44 + i * 4, true)));
      view.setInt16(44 + i * 2, sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767), true);
    }
    return new Blob([output], { type: 'audio/wav' });
  }

  const blobToDataUrl = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('无法把语音编码进离线文件'));
    compatibleWav(blob).then(file => reader.readAsDataURL(file), reject);
  });

  async function kokoroClip(text, speed) {
    const cacheKey = `kokoro-v2:af_heart:${Number(speed) || 0.9}:${text}`;
    let blob = speechAudioCache.get(cacheKey);
    if (!blob) blob = await readStoredAudio(cacheKey);
    if (blob) return blob;
    const engine = await ensureKokoro();
    const chunks = splitForSpeech(text), results = [];
    for (const chunk of chunks) {
      checkCancelled();
      results.push(await engine.generate(chunk, { voice: 'af_heart', speed }));
    }
    if (!results.length) throw new Error('有一段英文无法生成语音');
    blob = continuousKokoroBlob(results);
    cacheSpeechAudio(cacheKey, blob);
    await storeAudio(cacheKey, blob);
    return blob;
  }

  function selectWords(scope) {
    const today = localDayKey();
    const all = Array.isArray(data?.words) ? data.words : [];
    if (scope === 'today') {
      const list = all.filter(w => w.addedDay === today || w.today);
      return { label: '今日新增词', words: list };
    }
    if (scope === 'weak') {
      const list = all.filter(w => w.lastRating === 'again' || w.lastRating === 'fuzzy' || (Number(w.lapses) || 0) > 0 || w.storyRetry);
      return { label: '易忘模糊词', words: list };
    }
    if (scope === 'all') {
      return { label: '全部词库', words: buildReviewQueue(all, dailyWords) };
    }
    const due = buildReviewQueue(all, dailyWords).filter(w => isWordDue(w));
    return { label: '今日到期词', words: due };
  }

  async function buildOfflineReviewHtml(options = {}) {
    const scope = options.scope || document.getElementById('offlineScope').value || 'due';
    const audioMode = 'kokoro_full';
    const speed = Number(document.getElementById('reviewSpeed')?.value) || 0.9;
    const picked = selectWords(scope);
    if (!picked.words.length) {
      throw new Error(`当前「${picked.label}」没有可导出的单词，请换一个范围（例如「全部词库」）。`);
    }
    const day = localDayKey();
    const audio = {};
    {
      const texts = [];
      const addTokens = value => {
        for (const token of String(value || '').match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || []) texts.push(token);
      };
      for (const w of picked.words) {
        if (w.word) texts.push(w.word);
        if (w.example) { texts.push(w.example); addTokens(w.example); }
        for (const c of normalizeCollocations(w.collocations)) {
          if (c.en) texts.push(c.en);
        }
      }
      const uniqueTexts = [...new Set(texts.map(s => String(s).trim()).filter(Boolean))];
      for (let i = 0; i < uniqueTexts.length; i++) {
        checkCancelled();
        progressEl.textContent = `正在准备 Kokoro 美音 ${i + 1}/${uniqueTexts.length}（已听过的词会直接用缓存秒导）…`;
        const blob = await kokoroClip(uniqueTexts[i], speed);
        checkCancelled();
        audio[uniqueTexts[i]] = await blobToDataUrl(blob);
      }
    }
    checkCancelled();
    progressEl.textContent = '正在生成离线复习单文件…';
    const resp = await fetch('./nora_review_offline_template.html', { cache: 'no-store' });
    if (!resp.ok) throw new Error('找不到离线复习模板 nora_review_offline_template.html');
    let html = await resp.text();
    const packTitle = `${picked.label}（${picked.words.length} 词）· ${day}`;
    const packData = {
      packId: `${day}-${scope}-${picked.words.length}`,
      title: packTitle,
      exportedAt: Date.now(),
      baseSpeed: speed,
      audioMode,
      words: picked.words.map(w => ({
        word: w.word,
        ipa: w.ipa || '',
        meaning: w.meaning || '',
        collocations: normalizeCollocations(w.collocations),
        example: w.example || '',
        translation: w.translation || '',
        known: !!w.known,
        srsLevel: Number(w.srsLevel) || 0,
        nextReviewAt: Number(w.nextReviewAt) || startOfLocalDay(),
        lastReviewedAt: Number(w.lastReviewedAt) || 0,
        lapses: Number(w.lapses) || 0,
        lastRating: w.lastRating || null,
      })),
    };
    html = html
      .replaceAll('__NORA_PACK_TITLE__', escapeHtml(packTitle))
      .replace('__NORA_BASE_SPEED__', String(speed))
      .replace('__NORA_REVIEW_DATA_JSON__', jsonForScript(packData))
      .replace('__NORA_REVIEW_AUDIO_JSON__', jsonForScript(audio))
      .replace('__NORA_REVIEW_DICT_JSON__', jsonForScript(window.NORA_OFFLINE_DICT || {}));
    return { html, packData, audioCount: Object.keys(audio).length, day };
  }

  window.noraBuildOfflineReviewHtml = buildOfflineReviewHtml;

  exportBtn.onclick = async () => {
    if (location.protocol === 'file:') { notify('请通过 Nora 启动器打开后再导出'); return; }
    exportBtn.disabled = true;
    cancelBtn.hidden = false;
    cancelling = false;
    try {
      const { html, packData, audioCount, day } = await buildOfflineReviewHtml();
      const file = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(file), a = document.createElement('a');
      a.href = url;
      a.download = `Nora-离线复习-${day}.html`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      const sizeText = file.size >= 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      progressEl.textContent = `已下载离线复习包（${packData.words.length} 词 · ${audioCount ? `内嵌 ${audioCount} 段 Kokoro 美音` : '轻量语音版'} · 约 ${sizeText}）。`;
      notify(`离线复习包已导出（${packData.words.length} 词）✨`);
    } catch (error) {
      progressEl.textContent = error.message || '导出失败';
      notify(error.message || '导出失败');
    } finally {
      exportBtn.disabled = false;
      cancelBtn.hidden = true;
      cancelling = false;
    }
  };
  cancelBtn.onclick = () => { cancelling = true; progressEl.textContent = '正在取消导出…'; };

  function parseSyncPayload(rawText) {
    const clean = String(rawText || '').trim();
    if (!clean) throw new Error('请先粘贴同步码或选择 .json 进度文件');
    if (clean.startsWith('NORA-SYNC-v1:')) {
      const b64 = clean.slice('NORA-SYNC-v1:'.length).replace(/\s+/g, '');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    return JSON.parse(clean);
  }

  function mergeOfflineSync(payload) {
    if (!payload || typeof payload !== 'object' || (!Array.isArray(payload.words) && !Array.isArray(payload.newWords) && !payload.studyLog)) {
      throw new Error('同步数据格式不正确，请确认是从 Nora 离线版复制的同步码或 .json 文件');
    }
    const byKey = new Map((data.words || []).map(w => [String(w.word || '').toLowerCase(), w]));
    let updatedWords = 0, addedWords = 0, skippedOlder = 0, unmatched = 0;
    for (const incoming of Array.isArray(payload.words) ? payload.words : []) {
      const key = String(incoming?.word || '').trim().toLowerCase();
      if (!key) continue;
      const target = byKey.get(key);
      if (!target) { unmatched++; continue; }
      const incTime = Number(incoming.lastReviewedAt) || 0;
      const prevTime = Number(target.lastReviewedAt) || 0;
      const prevLapses = Number(target.lapses) || 0;
      const incLapses = Math.max(0, Math.floor(Number(incoming.lapses) || 0));
      target.lapses = Math.max(prevLapses, incLapses);
      if (incTime > prevTime) {
        target.known = !!incoming.known;
        target.srsLevel = Math.max(0, Math.min(5, Math.floor(Number(incoming.srsLevel) || 0)));
        target.nextReviewAt = Number(incoming.nextReviewAt) || startOfLocalDay();
        target.lastReviewedAt = incTime;
        target.lastRating = incoming.lastRating || (target.known ? 'good' : 'again');
        updatedWords++;
      } else {
        skippedOlder++;
      }
    }
    const today = localDayKey();
    for (const raw of Array.isArray(payload.newWords) ? payload.newWords : []) {
      const word = String(raw?.word || '').trim().replace(/\s+/g, ' ');
      const key = word.toLowerCase();
      if (!word) continue;
      const existing = byKey.get(key);
      if (existing) {
        const incTime = Number(raw.lastReviewedAt) || 0;
        if (incTime > (Number(existing.lastReviewedAt) || 0)) {
          existing.known = !!raw.known;
          existing.srsLevel = Math.max(0, Math.min(5, Math.floor(Number(raw.srsLevel) || 0)));
          existing.nextReviewAt = Number(raw.nextReviewAt) || startOfLocalDay();
          existing.lastReviewedAt = incTime;
          existing.lapses = Math.max(Number(existing.lapses) || 0, Number(raw.lapses) || 0);
          existing.lastRating = raw.lastRating || existing.lastRating;
          updatedWords++;
        }
        continue;
      }
      const found = typeof lookup === 'function' ? lookup(word) : null;
      const rawMeaning = String(raw.meaning || '').trim();
      const isPlaceholderMeaning = !rawMeaning || rawMeaning.includes('待回电脑补全') || rawMeaning.includes('待补全');
      const meaning = isPlaceholderMeaning ? (found?.meaning || `与 “${word}” 相关的词义（待补全）`) : rawMeaning;
      const rawIpa = String(raw.ipa || '').trim();
      const ipa = (!rawIpa || rawIpa === '/ pronunciation /') ? (found?.ipa || '/ pronunciation /') : rawIpa;
      const rawExample = String(raw.example || '').trim();
      const isPlaceholderEx = !rawExample || /^I learned the word .+ in context today\.$/.test(rawExample);
      const example = isPlaceholderEx ? (found?.example || `I learned the word ${word} in context today.`) : rawExample;
      const translation = String(raw.translation || '').trim() || found?.translation || `我今天在语境中学习了 ${word}。`;
      const collocations = found?.collocations?.length ? normalizeCollocations(found.collocations) : [];
      const needsEnrich = !collocations.length || (isPlaceholderEx && (!found || !!found.needsEnrich));
      const item = {
        word, ipa, meaning, collocations, example, translation,
        pack: found?.pack || 'custom',
        known: !!raw.known, today: false, addedDay: raw.addedDay || today,
        custom: true, dailySeen: false, needsEnrich,
        srsLevel: Math.max(0, Math.min(5, Math.floor(Number(raw.srsLevel) || 0))),
        lapses: Math.max(0, Math.floor(Number(raw.lapses) || 0)),
        nextReviewAt: Number(raw.nextReviewAt) || startOfLocalDay(),
        lastReviewedAt: Number(raw.lastReviewedAt) || 0,
        lastRating: raw.lastRating || null,
        added: Date.now() + addedWords,
      };
      data.words.unshift(item);
      byKey.set(key, item);
      if (Array.isArray(data.dismissedWords)) data.dismissedWords = data.dismissedWords.filter(k => k !== key);
      addedWords++;
    }
    let mergedDays = 0;
    const log = ensureStudyLog(data);
    for (const [day, entry] of Object.entries(payload.studyLog || {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !entry || typeof entry !== 'object') continue;
      const cur = log[day] || (log[day] = { reviews: 0, remembered: 0, stories: 0, readings: 0, practice: 0 });
      const before = cur.reviews + cur.remembered;
      cur.reviews = Math.max(Number(cur.reviews) || 0, Number(entry.reviews) || 0);
      cur.remembered = Math.max(Number(cur.remembered) || 0, Number(entry.remembered) || 0);
      if (cur.reviews + cur.remembered > before) mergedDays++;
    }
    todayWords = buildReviewQueue(data.words, dailyWords);
    current = Math.min(current, Math.max(0, todayWords.length - 1));
    flipped = false;
    save();
    renderReview();
    renderWords();
    document.getElementById('quizStatus').textContent = `词库共 ${data.words.length} 个词，其中已记住的 ${data.words.filter(w => w.known).length} 个。每次最多 10 题。`;
    const parts = [`更新 ${updatedWords} 个词进度`];
    if (addedWords) parts.push(`新增 ${addedWords} 个离线生词进单词本`);
    if (mergedDays) parts.push(`合并 ${mergedDays} 天打卡记录`);
    const msg = `同步完成：${parts.join('，')}`
      + (skippedOlder ? `（跳过 ${skippedOlder} 个电脑端更新的词）` : '')
      + (unmatched ? `（${unmatched} 个词已不在本机词库）` : '') + ' ✨';
    syncResultEl.textContent = msg;
    notify(msg);
    return { updatedWords, addedWords, skippedOlder, unmatched, mergedDays };
  }

  window.noraImportOfflineSync = raw => mergeOfflineSync(typeof raw === 'string' ? parseSyncPayload(raw) : raw);

  importCodeBtn.onclick = () => {
    try {
      mergeOfflineSync(parseSyncPayload(syncInput.value));
      syncInput.value = '';
    } catch (error) {
      syncResultEl.textContent = '同步失败：' + (error.message || '格式错误');
      notify(error.message || '同步失败');
    }
  };

  importFileInput.onchange = async () => {
    const file = importFileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      mergeOfflineSync(parseSyncPayload(text));
    } catch (error) {
      syncResultEl.textContent = '导入失败：' + (error.message || '文件格式错误');
      notify(error.message || '导入失败');
    } finally {
      importFileInput.value = '';
    }
  };
})();
