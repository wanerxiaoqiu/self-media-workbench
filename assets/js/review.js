/* ===== 页面 4：内容复盘 ===== */
const Review = (function () {
  const SOURCES = ['推荐', '关注', '搜索', '个人主页', '其他'];

  function load() { return Store.get('review_records', []); }
  function save(list) { Store.set('review_records', list); }
  function loadKB() { return Store.get('review_kb', []); }
  function saveKB(list) { Store.set('review_kb', list); }

  function compute(rec) {
    const plays = Number(rec.plays) || 0;
    const likes = Number(rec.likes) || 0;
    const comments = Number(rec.comments) || 0;
    const shares = Number(rec.shares) || 0;
    const fr = Number(rec.finishRate) || 0;
    const likeRate = plays ? (likes / plays * 100) : 0;
    const comRate = plays ? (comments / plays * 100) : 0;
    const shaRate = plays ? (shares / plays * 100) : 0;
    const tips = [];
    if (plays && plays < 500) tips.push({ cat: '流量', text: `播放量仅 ${plays}，优先排查封面+标题+前3秒。参考爆款标题公式：数字/反差/情绪词，前3秒直接给"最想看的结果"。` });
    if (fr < 30) tips.push({ cat: '完播', text: `完播率 ${fr}%（爆款线≈30%+）。优化前3秒：把最冲突/最反差画面或结论前置，开头直接抛问题或结果，少铺垫。` });
    else if (fr < 45) tips.push({ cat: '完播', text: `完播率 ${fr}% 中等，可在中段加一个"小反转/小悬念"把人留到结尾。` });
    if (likeRate < 3) tips.push({ cat: '点赞', text: `点赞率 ${likeRate.toFixed(1)}%（爆款线≈3%+）。情绪价值不足：加共鸣金句、强化封面与标题情绪钩子，让观众"被说到"。` });
    if (comRate < 0.5) tips.push({ cat: '评论', text: `评论率 ${comRate.toFixed(2)}%。结尾抛开放式问题引导留言（如"你也会这样吗？"），或埋轻度选择题制造互动。` });
    if (shaRate < 0.5) tips.push({ cat: '转发', text: `转发率 ${shaRate.toFixed(2)}%。可收藏价值弱：增加实用干货/清单/身份认同内容，让观众愿意"转给同样的人"。` });
    if (!tips.length) tips.push({ cat: '优秀', text: '各项指标均达爆款线，保持当前节奏，下条可继续放大已验证的选题与结构。' });
    return { likeRate, comRate, shaRate, tips };
  }

  function render(root) {
    let editingId = null;
    root.innerHTML = `
      <div class="card">
        <div class="card-title">发布数据录入 <span class="hint">手动填写每条作品</span></div>
        <div class="row" style="gap:8px">
          <div class="grow field" style="margin:0"><label>发布日期</label><input class="input" id="r-date" type="date" value="${Util.today()}" /></div>
          <div class="grow field" style="margin:0"><label>完播率 %</label><input class="input" id="r-fr" type="number" placeholder="如 35" /></div>
        </div>
        <div class="row" style="gap:8px;margin-top:10px">
          <div class="grow field" style="margin:0"><label>播放量</label><input class="input" id="r-plays" type="number" placeholder="如 12000" /></div>
          <div class="grow field" style="margin:0"><label>点赞</label><input class="input" id="r-likes" type="number" placeholder="如 800" /></div>
        </div>
        <div class="row" style="gap:8px;margin-top:10px">
          <div class="grow field" style="margin:0"><label>评论</label><input class="input" id="r-comments" type="number" placeholder="如 60" /></div>
          <div class="grow field" style="margin:0"><label>转发</label><input class="input" id="r-shares" type="number" placeholder="如 20" /></div>
        </div>
        <div class="field" style="margin-top:10px"><label>流量来源（可多选）</label>
          <div class="chip-row" id="r-source">${SOURCES.map(s => `<span class="chip" data-v="${s}">${s}</span>`).join('')}</div>
        </div>
        <div class="field" style="margin:0"><label>备注（选题/标题方向）</label><input class="input" id="r-note" placeholder="例：沪漂做饭 vlog" /></div>
        <button class="btn btn-primary btn-block" id="r-save" style="margin-top:12px">💾 保存复盘</button>
      </div>

      <div class="card" id="r-overview"></div>
      <div class="card">
        <div class="card-title">近 30 天趋势 <span class="hint">完播率 / 点赞率</span></div>
        <div id="r-chart"></div>
      </div>
      <div class="card">
        <div class="card-title">历史复盘 <span class="hint" id="r-count"></span></div>
        <div class="list" id="r-list"></div>
      </div>
      <div class="card">
        <div class="card-title">📚 我的优化知识库 <span class="hint">收藏的优化方案</span></div>
        <div class="list" id="r-kb"></div>
      </div>
    `;

    const srcSel = new Set();
    Util.$$('#r-source .chip', root).forEach(c => c.onclick = () => {
      c.classList.toggle('active');
      if (c.classList.contains('active')) srcSel.add(c.dataset.v); else srcSel.delete(c.dataset.v);
    });

    function clearForm() {
      ['r-plays', 'r-likes', 'r-comments', 'r-shares', 'r-fr', 'r-note'].forEach(id => Util.$('#' + id, root).value = '');
      Util.$('#r-date', root).value = Util.today();
      srcSel.clear();
      Util.$$('#r-source .chip', root).forEach(c => c.classList.remove('active'));
      editingId = null;
      Util.$('#r-save', root).textContent = '💾 保存复盘';
    }

    Util.$('#r-save', root).onclick = () => {
      const rec = {
        id: editingId || Util.uid(),
        date: Util.$('#r-date', root).value || Util.today(),
        plays: Util.$('#r-plays', root).value,
        likes: Util.$('#r-likes', root).value,
        comments: Util.$('#r-comments', root).value,
        shares: Util.$('#r-shares', root).value,
        finishRate: Util.$('#r-fr', root).value,
        source: Array.from(srcSel),
        note: Util.$('#r-note', root).value.trim()
      };
      if (!rec.plays && !rec.likes) { toast('至少填播放量或点赞'); return; }
      const list = load();
      const a = compute(rec);
      rec.metrics = { likeRate: a.likeRate, comRate: a.comRate, shaRate: a.shaRate };
      rec.analysis = a.tips;
      if (editingId) {
        const i = list.findIndex(x => x.id === editingId);
        list[i] = rec;
      } else list.unshift(rec);
      save(list);
      clearForm();
      paintAll();
      toast(editingId ? '已更新' : '已保存复盘');
    };

    function paintOverview() {
      const list = load();
      const el = Util.$('#r-overview', root);
      if (!list.length) { el.innerHTML = '<div class="empty" style="padding:14px">还没有复盘记录</div>'; return; }
      const avgFr = list.reduce((s, r) => s + (Number(r.finishRate) || 0), 0) / list.length;
      const avgLike = list.reduce((s, r) => s + (r.metrics ? r.metrics.likeRate : 0), 0) / list.length;
      el.innerHTML = `
        <div class="stat-grid">
          <div class="stat"><div class="num">${list.length}</div><div class="cap">复盘作品</div></div>
          <div class="stat"><div class="num">${avgFr.toFixed(0)}%</div><div class="cap">平均完播</div></div>
          <div class="stat"><div class="num rose">${avgLike.toFixed(1)}%</div><div class="cap">平均点赞率</div></div>
        </div>`;
    }

    function paintChart() {
      const list = load();
      const dates = [];
      for (let i = 29; i >= 0; i--) dates.push(Util.daysAgo(i));
      const frSeries = [], likeSeries = [];
      dates.forEach(d => {
        const recs = list.filter(r => r.date === d);
        if (recs.length) {
          frSeries.push(+(recs.reduce((s, r) => s + (Number(r.finishRate) || 0), 0) / recs.length).toFixed(1));
          likeSeries.push(+(recs.reduce((s, r) => s + (r.metrics ? r.metrics.likeRate : 0), 0) / recs.length).toFixed(2));
        } else { frSeries.push(null); likeSeries.push(null); }
      });
      const labels = dates.map(d => d.slice(5));
      Chart.line(Util.$('#r-chart', root), {
        labels, height: 200,
        series: [
          { name: '完播率%', color: '#7C9679', data: frSeries },
          { name: '点赞率%', color: '#CBA9A4', data: likeSeries }
        ]
      });
    }

    function paintList() {
      const list = load();
      Util.$('#r-count', root).textContent = list.length ? list.length + ' 条' : '';
      const el = Util.$('#r-list', root);
      if (!list.length) { el.innerHTML = '<div class="empty" style="padding:14px">发布后回来填数据，系统自动给优化方案</div>'; return; }
      el.innerHTML = list.map(r => `
        <div class="item" data-id="${r.id}">
          <div class="row spread">
            <div><b>${r.date}</b> ${r.note ? '<span style="font-size:12px;color:var(--ink-soft)">· ' + Util.escape(r.note) + '</span>' : ''}</div>
            <div class="row">
              <button class="btn btn-sm btn-ghost" data-act="edit">编辑</button>
              <button class="btn btn-sm btn-ghost" data-act="del" style="color:var(--rose)">删除</button>
            </div>
          </div>
          <div style="font-size:12px;color:var(--ink-soft);margin:6px 0">
            播放 ${Number(r.plays || 0).toLocaleString()} · 完播 ${r.finishRate || 0}% · 赞 ${Number(r.likes || 0).toLocaleString()}（${r.metrics ? r.metrics.likeRate.toFixed(1) : 0}%）· 评 ${r.comments || 0} · 转 ${r.shares || 0}
            ${r.source && r.source.length ? ' · 来源 ' + r.source.join('/') : ''}
          </div>
          <div id="ana-${r.id}"></div>
        </div>
      `).join('');
      list.forEach(r => {
        const box = Util.$('#ana-' + r.id, root);
        box.innerHTML = (r.analysis || []).map(t => `
          <div class="seg ${t.cat === '完播' ? '' : t.cat === '点赞' ? 'rose' : t.cat === '评论' || t.cat === '转发' ? 'lav' : ''}">
            <div class="seg-h"><span class="tag ${t.cat === '完播' ? 'sand' : t.cat === '点赞' ? 'rose' : t.cat === '评论' || t.cat === '转发' ? 'lav' : 'sage'}">${t.cat}</span> <button class="copy-btn" data-kb="${Util.escape(t.text)}">+ 收藏</button></div>
            <div class="seg-b">${Util.escape(t.text)}</div>
          </div>`).join('');
        box.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => {
          const kb = loadKB();
          if (kb.some(x => x.text === b.dataset.kb)) { toast('已在知识库'); return; }
          kb.unshift({ id: Util.uid(), cat: b.previousElementSibling.textContent.trim(), text: b.dataset.kb });
          saveKB(kb); paintKB(); toast('已收藏到知识库');
        });
      });
      Util.$$('#r-list .item', root).forEach(card => {
        const id = card.dataset.id;
        card.querySelector('[data-act="del"]').onclick = () => { save(load().filter(x => x.id !== id)); paintAll(); toast('已删除'); };
        card.querySelector('[data-act="edit"]').onclick = () => {
          const r = load().find(x => x.id === id);
          Util.$('#r-date', root).value = r.date;
          Util.$('#r-plays', root).value = r.plays;
          Util.$('#r-likes', root).value = r.likes;
          Util.$('#r-comments', root).value = r.comments;
          Util.$('#r-shares', root).value = r.shares;
          Util.$('#r-fr', root).value = r.finishRate;
          Util.$('#r-note', root).value = r.note || '';
          srcSel.clear();
          Util.$$('#r-source .chip', root).forEach(c => {
            if ((r.source || []).includes(c.dataset.v)) { c.classList.add('active'); srcSel.add(c.dataset.v); }
            else c.classList.remove('active');
          });
          editingId = id;
          Util.$('#r-save', root).textContent = '✅ 更新此条';
          Util.$('#r-save', root).scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      });
    }

    function paintKB() {
      const kb = loadKB();
      const el = Util.$('#r-kb', root);
      if (!kb.length) { el.innerHTML = '<div class="empty" style="padding:14px">把有用的优化方案收藏进来，慢慢变成你的方法论</div>'; return; }
      el.innerHTML = kb.map(k => `
        <div class="item" data-id="${k.id}">
          <div class="row spread">
            <span class="tag ${k.cat === '完播' ? 'sand' : k.cat === '点赞' ? 'rose' : k.cat === '评论' || k.cat === '转发' ? 'lav' : 'sage'}">${k.cat}</span>
            <button class="copy-btn" data-act="kbdel" style="border-color:var(--rose-soft);color:var(--rose)">删除</button>
          </div>
          <div style="font-size:13px;margin-top:6px">${Util.escape(k.text)}</div>
        </div>`).join('');
      Util.$$('[data-act="kbdel"]', el).forEach(b => b.onclick = () => { saveKB(loadKB().filter(x => x.id !== b.closest('.item').dataset.id)); paintKB(); });
    }

    function paintAll() { paintOverview(); paintChart(); paintList(); paintKB(); }
    paintAll();
  }

  return { render };
})();
