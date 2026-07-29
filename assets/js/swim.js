/* ===== 页面 5：游泳计划 ===== */
const Swim = (function () {
  const DIMS = [
    ['weight', '体重', 'kg'], ['shoulder', '肩膀', 'cm'], ['arm', '手臂', 'cm'],
    ['waist', '腰围', 'cm'], ['hip', '臀围', 'cm'], ['thigh', '大腿围', 'cm'], ['calf', '小腿围', 'cm']
  ];

  function loadSessions() { return Store.get('swim_sessions', []); }
  function saveSessions(l) { Store.set('swim_sessions', l); }
  function loadMeasures() { return Store.get('swim_measures', []); }
  function saveMeasures(l) { Store.set('swim_measures', l); }
  function loadGoal() { return Store.get('swim_goal', {}); }
  function saveGoal(g) { Store.set('swim_goal', g); }

  function render(root) {
    let chartDim = 'waist';

    root.innerHTML = `
      <div class="card">
        <div class="stat-grid">
          <div class="stat"><div class="num">${loadSessions().length}</div><div class="cap">累计游泳(次)</div></div>
          <div class="stat"><div class="num blue" id="sw-week">0</div><div class="cap">近7天(次)</div></div>
          <div class="stat"><div class="num rose" id="sw-dist">0</div><div class="cap">总距离(m)</div></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🏊 单次游泳记录</div>
        <div class="row" style="gap:8px">
          <div class="grow field" style="margin:0"><label>日期</label><input class="input" id="s-date" type="date" value="${Util.today()}" /></div>
          <div class="grow field" style="margin:0"><label>时长(分)</label><input class="input" id="s-dur" type="number" placeholder="40" /></div>
          <div class="grow field" style="margin:0"><label>距离(m)</label><input class="input" id="s-dist" type="number" placeholder="1500" /></div>
        </div>
        <button class="btn btn-primary btn-block" id="s-add" style="margin-top:10px">+ 记录这次游泳</button>
        <div class="list" id="s-list" style="margin-top:10px"></div>
      </div>

      <div class="card">
        <div class="card-title">📏 身体围度 / 体重记录</div>
        <div class="field" style="margin:0 0 8px"><label>记录日期</label><input class="input" id="m-date" type="date" value="${Util.today()}" /></div>
        <div class="row" style="gap:8px">
          <div class="grow field" style="margin:0"><label>体重(kg)</label><input class="input" id="m-weight" type="number" placeholder="60" /></div>
          <div class="grow field" style="margin:0"><label>肩膀(cm)</label><input class="input" id="m-shoulder" type="number" /></div>
        </div>
        <div class="row" style="gap:8px;margin-top:8px">
          <div class="grow field" style="margin:0"><label>手臂(cm)</label><input class="input" id="m-arm" type="number" /></div>
          <div class="grow field" style="margin:0"><label>腰围(cm)</label><input class="input" id="m-waist" type="number" /></div>
        </div>
        <div class="row" style="gap:8px;margin-top:8px">
          <div class="grow field" style="margin:0"><label>臀围(cm)</label><input class="input" id="m-hip" type="number" /></div>
          <div class="grow field" style="margin:0"><label>大腿围(cm)</label><input class="input" id="m-thigh" type="number" /></div>
        </div>
        <div class="row" style="gap:8px;margin-top:8px">
          <div class="grow field" style="margin:0"><label>小腿围(cm)</label><input class="input" id="m-calf" type="number" /></div>
        </div>
        <button class="btn btn-lav btn-block" id="m-add" style="margin-top:10px">+ 保存测量</button>
        <div class="list" id="m-list" style="margin-top:10px"></div>
      </div>

      <div class="card">
        <div class="card-title">🎯 目标围度 & 差距</div>
        <div id="sw-goal-form"></div>
        <div id="sw-gap"></div>
      </div>

      <div class="card">
        <div class="card-title">📈 围度变化趋势</div>
        <div class="chip-row" id="sw-metric">${DIMS.map(d => `<span class="chip ${d[0] === chartDim ? 'active' : ''}" data-v="${d[0]}">${d[1]}</span>`).join('')}</div>
        <div id="sw-chart" style="margin-top:10px"></div>
      </div>
    `;

    // 游泳次数
    Util.$('#s-add', root).onclick = () => {
      const dur = Util.$('#s-dur', root).value;
      const dist = Util.$('#s-dist', root).value;
      if (!dur && !dist) { toast('填一下时长或距离'); return; }
      const list = loadSessions();
      list.unshift({ id: Util.uid(), date: Util.$('#s-date', root).value || Util.today(), duration: dur, distance: dist });
      saveSessions(list);
      Util.$('#s-dur', root).value = ''; Util.$('#s-dist', root).value = '';
      paintAll();
      toast('已记录一次游泳 🏊');
    };

    // 围度记录
    Util.$('#m-add', root).onclick = () => {
      const rec = { id: Util.uid(), date: Util.$('#m-date', root).value || Util.today() };
      let any = false;
      DIMS.forEach(([k]) => { const v = Util.$('#m-' + k, root).value; rec[k] = v; if (v) any = true; });
      if (!any) { toast('至少填一项测量值'); return; }
      const list = loadMeasures();
      list.push(rec);
      saveMeasures(list);
      DIMS.forEach(([k]) => Util.$('#m-' + k, root).value = '');
      paintAll();
      toast('测量已保存');
    };

    // 目标编辑
    function renderGoalForm() {
      const g = loadGoal();
      Util.$('#sw-goal-form', root).innerHTML = DIMS.map(([k, label, unit]) => `
        <div class="row" style="gap:8px;margin-bottom:6px">
          <span style="width:60px;font-size:13px">${label}</span>
          <input class="input grow" id="g-${k}" type="number" placeholder="目标${unit}" value="${g[k] || ''}" />
          <span style="font-size:12px;color:var(--ink-soft);width:28px">${unit}</span>
        </div>`).join('') + '<button class="btn btn-primary btn-sm btn-block" id="g-save" style="margin-top:6px">保存目标</button>';
      Util.$('#g-save', root).onclick = () => {
        const ng = {};
        DIMS.forEach(([k]) => { const v = Util.$('#g-' + k, root).value; if (v) ng[k] = Number(v); });
        saveGoal(ng);
        paintGap();
        toast('目标已保存');
      };
    }

    function paintGap() {
      const measures = loadMeasures();
      const latest = measures.length ? measures.slice().sort((a, b) => a.date < b.date ? 1 : -1)[0] : null;
      const g = loadGoal();
      const box = Util.$('#sw-gap', root);
      if (!latest) { box.innerHTML = '<div class="empty" style="padding:12px">先记录一次测量，才能看差距</div>'; return; }
      box.innerHTML = DIMS.map(([k, label, unit]) => {
        const cur = Number(latest[k]);
        const tgt = g[k];
        if (!cur) return '';
        let gapHtml = '';
        if (tgt) {
          const gap = +(cur - tgt).toFixed(1);
          const good = gap <= 0;
          gapHtml = `<span class="gap ${good ? 'good' : 'bad'}">${gap > 0 ? '高' : '低'}${Math.abs(gap)}${unit}</span>`;
        }
        return `<div class="metric-row"><span class="name">${label}</span><span class="vals"><b>${cur}${unit}</b> ${tgt ? '/ 目标 ' + tgt + unit : ''} ${gapHtml}</span></div>`;
      }).join('');
    }

    function paintSessions() {
      const list = loadSessions();
      const el = Util.$('#s-list', root);
      if (!list.length) { el.innerHTML = '<div class="empty" style="padding:12px">还没有游泳记录</div>'; return; }
      el.innerHTML = list.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(s => `
        <div class="item" data-id="${s.id}" style="padding:10px">
          <div class="row spread"><span><b>${s.date}</b></span>
          <div class="row"><span style="font-size:12px;color:var(--ink-soft)">${s.duration ? s.duration + '分' : ''} ${s.distance ? '· ' + s.distance + 'm' : ''}</span>
          <button class="copy-btn" data-act="sdel" style="border-color:var(--rose-soft);color:var(--rose);margin-left:6px">删</button></div></div>
        </div>`).join('');
      Util.$$('[data-act="sdel"]', el).forEach(b => b.onclick = () => { saveSessions(loadSessions().filter(x => x.id !== b.closest('.item').dataset.id)); paintAll(); });
    }

    function paintMeasures() {
      const list = loadMeasures();
      const el = Util.$('#m-list', root);
      if (!list.length) { el.innerHTML = '<div class="empty" style="padding:12px">还没有测量记录</div>'; return; }
      el.innerHTML = list.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(m => `
        <div class="item" data-id="${m.id}" style="padding:10px">
          <div class="row spread"><b>${m.date}</b>
          <button class="copy-btn" data-act="mdel" style="border-color:var(--rose-soft);color:var(--rose)">删</button></div>
          <div style="font-size:12px;color:var(--ink-soft);margin-top:4px">${DIMS.filter(([k]) => m[k]).map(([k, label, unit]) => label + ' ' + m[k] + unit).join(' · ')}</div>
        </div>`).join('');
      Util.$$('[data-act="mdel"]', el).forEach(b => b.onclick = () => { saveMeasures(loadMeasures().filter(x => x.id !== b.closest('.item').dataset.id)); paintAll(); });
    }

    function paintChart() {
      const list = loadMeasures().slice().sort((a, b) => a.date < b.date ? -1 : 1);
      const dim = DIMS.find(d => d[0] === chartDim);
      const data = list.map(m => m[chartDim] ? Number(m[chartDim]) : null);
      const labels = list.map(m => m.date.slice(5));
      if (!data.some(v => v != null)) {
        Util.$('#sw-chart', root).innerHTML = '<div class="chart-empty">该维度暂无测量数据</div>';
        return;
      }
      Chart.line(Util.$('#sw-chart', root), {
        labels, height: 200, unit: dim[2],
        series: [{ name: dim[1] + '(' + dim[2] + ')', color: '#7C9679', data }]
      });
    }

    Util.$$('#sw-metric .chip', root).forEach(c => c.onclick = () => {
      Util.$$('#sw-metric .chip', root).forEach(x => x.classList.remove('active'));
      c.classList.add('active'); chartDim = c.dataset.v; paintChart();
    });

    function paintStats() {
      const list = loadSessions();
      Util.$('#sw-week', root).textContent = list.filter(s => Util.daysBetween(s.date, Util.today()) <= 7).length;
      Util.$('#sw-dist', root).textContent = list.reduce((s, x) => s + (Number(x.distance) || 0), 0);
    }

    function paintAll() { paintStats(); paintSessions(); paintMeasures(); paintGap(); paintChart(); }

    renderGoalForm();
    paintAll();
  }

  return { render };
})();
