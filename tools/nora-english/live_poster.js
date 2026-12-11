/* Export current "地道读法" reading as 1080x1920 (9:16) Douyin green-screen live background PNG(s). */
(() => {
  const WIDTH = 1080;
  const HEIGHT = 1920;

  const style = document.createElement('style');
  style.textContent = `
    .poster-modal-bg{position:fixed;inset:0;background:rgba(36,24,52,.58);display:none;align-items:center;justify-content:center;padding:14px;z-index:20}
    .poster-modal-bg.open{display:flex}
    .poster-modal{background:#fff;border:1px solid #eddef5;border-radius:20px;padding:16px;width:min(100%,460px);max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(60,36,92,.28);color:#433256}
    .poster-modal-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    .poster-modal-head h3{margin:0;font-size:16px;color:#7653b2}
    .poster-modal-close{border:0;background:#f5ecfb;color:#7653b2;width:30px;height:30px;border-radius:50%;font-weight:700}
    .poster-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;font-size:12px}
    .poster-controls select{border:1px solid #eddef5;background:#faf7fd;color:#7653b2;border-radius:10px;padding:7px 9px}
    .poster-controls .poster-tip{font-size:11px;color:#897b93;width:100%;line-height:1.5}
    .poster-preview-list{display:grid;gap:12px;margin:10px 0}
    .poster-card{border:1px solid #eee4f4;border-radius:14px;padding:10px;background:#faf7fd;text-align:center}
    .poster-card img{width:min(100%,250px);aspect-ratio:9/16;border-radius:12px;box-shadow:0 8px 24px rgba(100,66,148,.16);display:block;margin:0 auto 8px}
    .poster-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:#70548d}
    .poster-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
    .poster-actions button{flex:1;min-width:130px;border:0;border-radius:99px;padding:10px 14px;font-weight:700}
    .poster-actions .primary{background:#8059c1;color:#fff}
    .poster-actions .soft{background:#f1e6fa;color:#8059c1}
  `;
  document.head.append(style);

  const exportBtn = document.createElement('button');
  exportBtn.type = 'button';
  exportBtn.className = 'secondary';
  exportBtn.id = 'exportReaderPoster';
  exportBtn.textContent = '📸 导出 9:16 直播图';
  const saveReadingBtn = document.getElementById('saveReading');
  if (saveReadingBtn) saveReadingBtn.after(exportBtn);

  const modalBg = document.createElement('div');
  modalBg.className = 'poster-modal-bg';
  modalBg.id = 'posterModalBg';
  modalBg.innerHTML = `
    <div class="poster-modal" role="dialog" aria-modal="true" aria-label="导出 9:16 高清直播背景图">
      <div class="poster-modal-head">
        <h3>📸 9:16 高清直播背景图（1080×1920）</h3>
        <button type="button" class="poster-modal-close" id="posterModalClose" aria-label="关闭">✕</button>
      </div>
      <div class="poster-controls">
        <label>排版密度
          <select id="posterPerPage">
            <option value="2" selected>每张 2 句（超大字 · 推荐）</option>
            <option value="4">每张最多 4 句（整篇一张）</option>
          </select>
        </label>
        <label>安全区提示
          <select id="posterSafeHint">
            <option value="off" selected>纯净背景（直接用）</option>
            <option value="on">显示弹幕/人像参考线</option>
          </select>
        </label>
        <span class="poster-tip">底部已预留 32% 淡紫空间给抖音绿幕人像与公屏弹幕，顶部已避开头像栏。下载后隔空投送给手机即可直接挂绿幕背景。</span>
      </div>
      <div class="poster-preview-list" id="posterPreviewList"></div>
      <div class="poster-actions">
        <button type="button" class="primary" id="posterDownloadAll">⬇ 下载全部高清图</button>
        <button type="button" class="soft" id="posterDoneBtn">关闭</button>
      </div>
    </div>
  `;
  document.body.append(modalBg);

  function extractRenderedSentences() {
    const sections = [...document.querySelectorAll('#readerResults .reader-sentence')];
    return sections.map(section => {
      const line = section.querySelector('.sentence-line');
      const items = [];
      if (line) {
        for (const node of line.childNodes) {
          if (node.nodeType === 3) {
            const raw = node.textContent || '';
            if (raw.trim()) {
              items.push({
                kind: 'text',
                text: raw.trim(),
                red: false,
                bold: false,
                under: '',
                attachLeft: !/^\s/.test(raw),
              });
            }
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
              items.push({
                kind: 'word',
                text: mainText,
                red: isRule,
                bold: isRule || isStressed,
                under: underText,
                attachLeft: false,
              });
            }
            const markText = (markEl?.textContent || '').trim();
            if (markText) {
              items.push({
                kind: 'mark',
                text: markText,
                red: true,
                bold: true,
                under: '',
                attachLeft: true,
              });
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
      const gloss = (section.querySelector('.gloss')?.textContent || '').trim();
      const rules = [...section.querySelectorAll('.rule-box')].slice(0, 3).map(box => ({
        tag: (box.querySelector('.rule-tag')?.textContent || '').trim(),
        title: (box.querySelector('strong')?.textContent || '').trim(),
      })).filter(r => r.title);
      return { items, gloss, rules };
    }).filter(s => s.items.length);
  }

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

  function wrapChineseText(ctx, text, maxWidth) {
    const lines = [];
    let current = '';
    for (const ch of String(text || '')) {
      if (ch === '\n') {
        if (current) lines.push(current);
        current = '';
        continue;
      }
      if (ctx.measureText(current + ch).width > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current += ch;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function layoutTokenRows(ctx, items, maxWidth, fontSize, underSize) {
    const rows = [];
    let row = [];
    let rowW = 0;
    const spaceW = Math.round(fontSize * 0.28);

    const measureItem = item => {
      ctx.font = `${item.bold ? '700' : '500'} ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
      const mainW = ctx.measureText(item.text).width;
      let underW = 0;
      if (item.under) {
        ctx.font = `600 ${underSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
        underW = ctx.measureText(item.under).width;
      }
      return { ...item, mainW, underW, boxW: Math.max(mainW, underW) };
    };

    const measured = items.map(measureItem);
    // Group attachLeft tokens (such as ‿, ↗, ↘, or accented suffixes) with their preceding token so marks never orphan at line start.
    const groups = [];
    for (const m of measured) {
      if (m.attachLeft && groups.length) groups.at(-1).push(m);
      else groups.push([m]);
    }
    for (const group of groups) {
      const first = group[0];
      const noLeadingSpace = first.kind === 'mark' || /^[,.;:!?'"’”)\]]/.test(first.text);
      const prev = row.at(-1);
      const prevNoTrail = prev && (prev.text === '‿' || /^[('"‘“\[]/.test(prev.text));
      const leadGap = row.length === 0 ? 0 : (noLeadingSpace || prevNoTrail ? Math.round(spaceW * 0.28) : spaceW);
      const groupW = group.reduce((sum, item, idx) => sum + item.boxW + (idx === 0 ? 0 : 2), 0);
      if (row.length > 0 && rowW + leadGap + groupW > maxWidth) {
        rows.push(row);
        row = group.map((item, idx) => ({ ...item, gap: idx === 0 ? 0 : 2 }));
        rowW = groupW;
      } else {
        group.forEach((item, idx) => row.push({ ...item, gap: idx === 0 ? leadGap : 2 }));
        rowW += leadGap + groupW;
      }
    }
    if (row.length) rows.push(row);
    return rows;
  }

  function renderPosterCanvas(pageSentences, pageIndex, totalPages, perPage, showGuide) {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');

    // Soft lavender vertical background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    bg.addColorStop(0, '#f6effd');
    bg.addColorStop(0.55, '#fbf8ff');
    bg.addColorStop(1, '#efe4fa');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle decorative soft circles
    ctx.fillStyle = 'rgba(176, 134, 224, 0.12)';
    ctx.beginPath(); ctx.arc(960, 140, 220, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(105, 183, 160, 0.10)';
    ctx.beginPath(); ctx.arc(110, 1480, 240, 0, Math.PI * 2); ctx.fill();

    // Header badge below Douyin top avatar/status safe area
    const headerY = 178;
    const pillText = totalPages > 1
      ? `🎙 美式连读跟读 · 第 ${pageIndex + 1} / ${totalPages} 页`
      : '🎙 美式连读跟读 · 日常与 AI 英语';
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    const pillW = ctx.measureText(pillText).width + 58;
    const pillX = (WIDTH - pillW) / 2;
    ctx.fillStyle = '#efe3fa';
    roundRect(ctx, pillX, headerY, pillW, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#7b52bf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, WIDTH / 2, headerY + 29);

    // Compact legend under pill
    ctx.font = '500 23px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
    ctx.fillStyle = '#8b7b9a';
    ctx.fillText('红字 = 地道连读/缩读   ·   ‿ = 连着读   ·   ↘ ↗ = 语调', WIDTH / 2, headerY + 86);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Core content zone: Y = 300 .. 1310 (leaves bottom 610px ~32% clean for Douyin green-screen person & comments!)
    const contentTop = 300;
    const contentBottom = 1315;
    const cardMarginX = 52;
    const cardW = WIDTH - cardMarginX * 2;
    const cardPadX = 44;
    const innerW = cardW - cardPadX * 2;

    const dense = perPage > 2 || pageSentences.length > 2;
    const fontSize = dense ? 34 : 44;
    const underSize = dense ? 16 : 20;
    const glossSize = dense ? 24 : 29;
    const ruleSize = dense ? 19 : 22;
    const rowStep = dense ? 68 : 88;
    const cardGap = dense ? 18 : 28;

    // Pre-measure cards and iteratively fit strictly inside contentBottom
    function measureBlock(scale = 1) {
      const fs = Math.round(fontSize * scale);
      const us = Math.round(underSize * scale);
      const gs = Math.round(glossSize * scale);
      const rs = Math.round(ruleSize * scale);
      const step = Math.round(rowStep * scale);
      const padY = Math.round((dense ? 22 : 34) * scale);

      const cards = pageSentences.map(sent => {
        const rows = layoutTokenRows(ctx, sent.items, innerW, fs, us);
        ctx.font = `500 ${gs}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
        const glossLines = sent.gloss ? wrapChineseText(ctx, sent.gloss, innerW).slice(0, dense ? 2 : 3) : [];
        const hasRules = sent.rules.length > 0;
        const textH = rows.length * step;
        const glossH = glossLines.length ? (10 + glossLines.length * Math.round(gs * 1.4)) : 0;
        const rulesH = hasRules ? Math.round(rs * 2.1 + 14) : 0;
        const height = padY * 2 + textH + glossH + rulesH;
        return { sent, rows, glossLines, hasRules, height, fs, us, gs, rs, step, padY };
      });
      const totalH = cards.reduce((sum, c) => sum + c.height, 0) + Math.max(0, cards.length - 1) * cardGap;
      return { cards, totalH };
    }

    let scale = 1;
    let layout = measureBlock(scale);
    const maxZoneH = contentBottom - contentTop;
    while (layout.totalH > maxZoneH && scale > 0.56) {
      scale = Math.max(0.56, scale * 0.92);
      layout = measureBlock(scale);
    }

    // Vertically center cards slightly toward upper-middle for nice balance
    let curY = contentTop + Math.max(0, Math.min(48, (maxZoneH - layout.totalH) * 0.35));

    for (const card of layout.cards) {
      // Card shadow & white rounded container
      ctx.save();
      ctx.shadowColor = 'rgba(128, 89, 193, 0.12)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, cardMarginX, curY, cardW, card.height, 30);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#eadcf5';
      ctx.lineWidth = 2;
      roundRect(ctx, cardMarginX, curY, cardW, card.height, 30);
      ctx.stroke();

      // Draw English token rows with red connected-speech highlights & cues underneath
      let lineY = curY + card.padY + card.fs;
      for (const row of card.rows) {
        let x = cardMarginX + cardPadX;
        for (const token of row) {
          x += token.gap;
          const centerOffset = (token.boxW - token.mainW) / 2;
          ctx.font = `${token.bold ? '700' : '500'} ${card.fs}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
          ctx.fillStyle = token.red ? '#d63b64' : (token.bold ? '#35224b' : '#4a3a5c');
          ctx.fillText(token.text, x + centerOffset, lineY);

          if (token.under) {
            ctx.font = `600 ${card.us}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
            ctx.fillStyle = '#d64d6d';
            const uOffset = (token.boxW - token.underW) / 2;
            ctx.fillText(token.under, x + uOffset, lineY + Math.round(card.us * 1.15));
          }
          x += token.boxW;
        }
        lineY += card.step;
      }

      // Chinese translation
      let subY = curY + card.padY + card.rows.length * card.step;
      if (card.glossLines.length) {
        subY += 8;
        ctx.font = `500 ${card.gs}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
        ctx.fillStyle = '#756684';
        for (const gLine of card.glossLines) {
          subY += Math.round(card.gs * 1.38);
          ctx.fillText(gLine, cardMarginX + cardPadX, subY);
        }
      }

      // Compact rule chips (up to 3 that fit on one clean line)
      if (card.hasRules) {
        let chipX = cardMarginX + cardPadX;
        const chipY = subY + 18;
        const chipH = Math.round(card.rs * 1.85);
        ctx.font = `600 ${card.rs}px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif`;
        for (const rule of card.sent.rules) {
          const text = rule.tag ? `${rule.tag} · ${rule.title}` : rule.title;
          const chipW = Math.min(innerW, ctx.measureText(text).width + 30);
          if (chipX + chipW > cardMarginX + cardW - cardPadX + 2) break;
          ctx.fillStyle = '#fdf1f5';
          roundRect(ctx, chipX, chipY, chipW, chipH, chipH / 2);
          ctx.fill();
          ctx.strokeStyle = '#f3d0dc';
          ctx.lineWidth = 1.5;
          roundRect(ctx, chipX, chipY, chipW, chipH, chipH / 2);
          ctx.stroke();
          ctx.fillStyle = '#c43b60';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, chipX + 15, chipY + chipH / 2 + 1, chipW - 30);
          ctx.textBaseline = 'alphabetic';
          chipX += chipW + 12;
        }
      }

      curY += card.height + cardGap;
    }

    // Subtle streak footer badge neatly below the last card, never overlapping
    const footerY = Math.min(1395, Math.max(1345, curY + 28));
    try {
      if (typeof computeStudyStats === 'function') {
        const st = computeStudyStats();
        const badge = `🔥 连续打卡 ${st.currentStreak} 天  ·  今日活力 ${st.todayPoints}/10  ·  25分钟专注 / 5分钟回弹幕`;
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
        ctx.fillStyle = 'rgba(128, 89, 193, 0.72)';
        ctx.textAlign = 'center';
        ctx.fillText(badge, WIDTH / 2, footerY);
        ctx.textAlign = 'left';
      }
    } catch {}

    // Optional visual safe-zone guide lines for testing placement
    if (showGuide) {
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = 'rgba(128, 89, 193, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 1400, WIDTH - 40, HEIGHT - 1420);
      ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "PingFang SC", Arial, sans-serif';
      ctx.fillStyle = 'rgba(128, 89, 193, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('▲ 此虚线下方预留给抖音绿幕人像 & 公屏弹幕 ▲', WIDTH / 2, 1650);
      ctx.restore();
    }

    return canvas;
  }

  let currentPosters = [];

  function downloadDataUrl(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
  }

  function buildPosters() {
    const sentences = extractRenderedSentences();
    if (!sentences.length) {
      notify('请先在「地道读法」载入范文或分析一段英文，再导出直播图');
      return false;
    }
    const perPage = Number(document.getElementById('posterPerPage').value) || 2;
    const showGuide = document.getElementById('posterSafeHint').value === 'on';
    const pages = [];
    for (let i = 0; i < sentences.length; i += perPage) {
      pages.push(sentences.slice(i, i + perPage));
    }
    const dayStamp = new Date().toLocaleDateString('en-CA');
    currentPosters = pages.map((chunk, idx) => {
      const canvas = renderPosterCanvas(chunk, idx, pages.length, perPage, showGuide);
      return {
        index: idx + 1,
        filename: `Nora-直播背景-${dayStamp}-第${idx + 1}张.png`,
        dataUrl: canvas.toDataURL('image/png'),
        width: canvas.width,
        height: canvas.height,
      };
    });

    const list = document.getElementById('posterPreviewList');
    list.innerHTML = currentPosters.map((p, idx) => `
      <div class="poster-card">
        <img src="${p.dataUrl}" alt="第 ${p.index} 张 9:16 直播背景图">
        <div class="poster-card-foot">
          <span>第 ${p.index} / ${currentPosters.length} 张 · ${p.width}×${p.height}</span>
          <button type="button" class="secondary" data-poster-one="${idx}">⬇ 下载这张</button>
        </div>
      </div>
    `).join('');
    list.querySelectorAll('[data-poster-one]').forEach(btn => {
      btn.onclick = () => {
        const p = currentPosters[Number(btn.dataset.posterOne)];
        if (p) { downloadDataUrl(p.dataUrl, p.filename); notify(`已下载 ${p.filename}`); }
      };
    });
    document.getElementById('posterDownloadAll').textContent = currentPosters.length > 1
      ? `⬇ 依次下载全部 ${currentPosters.length} 张高清图`
      : '⬇ 下载这张高清直播图';
    return true;
  }

  exportBtn.onclick = () => {
    if (buildPosters()) modalBg.classList.add('open');
  };
  document.getElementById('posterPerPage').onchange = buildPosters;
  document.getElementById('posterSafeHint').onchange = buildPosters;
  document.getElementById('posterModalClose').onclick = () => modalBg.classList.remove('open');
  document.getElementById('posterDoneBtn').onclick = () => modalBg.classList.remove('open');
  modalBg.onclick = e => { if (e.target === modalBg) modalBg.classList.remove('open'); };
  document.getElementById('posterDownloadAll').onclick = () => {
    currentPosters.forEach((p, idx) => {
      setTimeout(() => downloadDataUrl(p.dataUrl, p.filename), idx * 260);
    });
    notify(`已开始下载 ${currentPosters.length} 张 9:16 高清直播图 📸`);
  };

  window.noraBuildLivePosters = () => {
    buildPosters();
    return currentPosters;
  };
})();
