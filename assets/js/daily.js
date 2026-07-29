/* ===== 页面 1：每日计划 ===== */
const DailyPlan = (function () {
  const PRESET = ['已接商品', '待写文案', '拍摄计划', '剪辑计划'];

  function defaults() {
    return PRESET.map(t => ({ id: Util.uid(), text: t, done: false, priority: 'normal' }));
  }

  function loadTasks() {
    const key = 'daily_' + Util.today();
    let tasks = Store.get(key, null);
    if (!tasks) { tasks = defaults(); Store.set(key, tasks); }
    return tasks;
  }

  function saveTasks(tasks) {
    Store.set('daily_' + Util.today(), tasks);
  }

  function loadTemplates() {
    return Store.get('daily_templates', []);
  }

  function currentIndex(tasks) {
    return tasks.findIndex(t => !t.done);
  }

  function render(root) {
    let tasks = loadTasks();
    const templates = loadTemplates();

    root.innerHTML = `
      <div class="card" id="dp-progress-card"></div>
      <div class="card">
        <div class="card-title">今日待办 <span class="hint">打勾后自动进入下一项</span></div>
        <div class="list" id="dp-list"></div>
      </div>
      <div class="card">
        <div class="card-title">新增任务</div>
        <div class="row">
          <input class="input grow" id="dp-new" placeholder="输入任务内容…" />
          <select class="select" id="dp-pri" style="width:92px">
            <option value="normal">普通</option>
            <option value="important">重要</option>
          </select>
        </div>
        <button class="btn btn-primary btn-block" id="dp-add" style="margin-top:10px">+ 添加任务</button>
      </div>
      <div class="card">
        <div class="card-title">任务模板 <span class="hint">保存常用组合</span></div>
        <div class="row" style="margin-bottom:10px">
          <input class="input grow" id="dp-tpl-name" placeholder="模板名称，如「带货日」" />
          <button class="btn btn-lav" id="dp-tpl-save">保存当前</button>
        </div>
        <div class="list" id="dp-tpl-list"></div>
      </div>
    `;

    const listEl = Util.$('#dp-list', root);
    const progEl = Util.$('#dp-progress-card', root);
    const tplEl = Util.$('#dp-tpl-list', root);

    function paintProgress() {
      const total = tasks.length;
      const done = tasks.filter(t => t.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const ci = currentIndex(tasks);
      const cur = ci >= 0 ? tasks[ci] : null;
      progEl.innerHTML = `
        <div class="progress-info"><span>今日进度</span><span><b>${pct}%</b> · ${done}/${total}</span></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        ${cur
          ? `<div class="item current" style="margin-top:12px"><div class="row"><span class="check ${''}"></span><div class="grow"><div style="font-size:12px;color:var(--ink-soft)">当前进行</div><div style="font-weight:600">${Util.escape(cur.text)}</div></div>${cur.priority === 'important' ? '<span class="tag rose">重要</span>' : ''}</div></div>`
          : `<div class="empty" style="padding:14px"><span class="em">🎉</span>今日任务已全部完成，辛苦啦！</div>`}
        <button class="btn btn-ghost btn-sm" id="dp-clear" style="margin-top:10px;color:var(--rose)">🧹 清空当日已完成</button>
      `;
      const clearBtn = Util.$('#dp-clear', progEl);
      if (clearBtn) clearBtn.onclick = () => {
        if (!tasks.some(t => t.done)) { toast('没有已完成的任务'); return; }
        tasks = tasks.filter(t => !t.done);
        saveTasks(tasks);
        paintAll();
      };
    }

    function paintList() {
      const ci = currentIndex(tasks);
      if (!tasks.length) {
        listEl.innerHTML = '<div class="empty"><span class="em">📝</span>还没有任务，下面加一条吧</div>';
        return;
      }
      listEl.innerHTML = tasks.map((t, i) => `
        <div class="item ${t.done ? 'done' : ''} ${i === ci ? 'current' : ''}" data-id="${t.id}">
          <div class="row">
            <button class="check ${t.done ? 'on' : ''}" data-act="toggle">${t.done ? '✓' : ''}</button>
            <div class="grow item-text">${Util.escape(t.text)}</div>
            <button class="tag ${t.priority === 'important' ? 'rose' : 'muted'}" data-act="pri" style="cursor:pointer">${t.priority === 'important' ? '重要' : '普通'}</button>
            <button class="copy-btn" data-act="del" style="border-color:var(--rose-soft);color:var(--rose)">删除</button>
          </div>
        </div>
      `).join('');

      Util.$$('#dp-list .item', root).forEach(el => {
        const id = el.dataset.id;
        const t = tasks.find(x => x.id === id);
        el.querySelector('[data-act="toggle"]').onclick = () => {
          t.done = !t.done;
          saveTasks(tasks);
          paintAll();
          if (t.done) toast('已完成：' + t.text);
        };
        el.querySelector('[data-act="pri"]').onclick = () => {
          t.priority = t.priority === 'important' ? 'normal' : 'important';
          saveTasks(tasks);
          paintAll();
        };
        el.querySelector('[data-act="del"]').onclick = () => {
          tasks = tasks.filter(x => x.id !== id);
          saveTasks(tasks);
          paintAll();
        };
      });
    }

    function paintTemplates() {
      if (!templates.length) {
        tplEl.innerHTML = '<div class="empty" style="padding:14px"><span class="em">📦</span>还没有模板，把常用任务存成模板吧</div>';
        return;
      }
      tplEl.innerHTML = templates.map(tp => `
        <div class="item">
          <div class="row spread">
            <div class="grow"><b>${Util.escape(tp.name)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${tp.tasks.length} 项任务</div></div>
            <div class="row">
              <button class="btn btn-sm btn-primary" data-act="apply" data-id="${tp.id}">应用</button>
              <button class="btn btn-sm btn-ghost" data-act="tpldel" data-id="${tp.id}" style="color:var(--rose)">删除</button>
            </div>
          </div>
        </div>
      `).join('');
      Util.$$('[data-act="apply"]', tplEl).forEach(b => b.onclick = () => {
        const tp = templates.find(x => x.id === b.dataset.id);
        tp.tasks.forEach(text => tasks.push({ id: Util.uid(), text, done: false, priority: 'normal' }));
        saveTasks(tasks);
        paintAll();
        toast('已应用模板：' + tp.name);
      });
      Util.$$('[data-act="tpldel"]', tplEl).forEach(b => b.onclick = () => {
        const ns = templates.filter(x => x.id !== b.dataset.id);
        Store.set('daily_templates', ns);
        paintTemplates();
      });
    }

    function paintAll() { paintProgress(); paintList(); }

    // 新增任务
    function addTask() {
      const inp = Util.$('#dp-new', root);
      const pri = Util.$('#dp-pri', root).value;
      const text = inp.value.trim();
      if (!text) { toast('请输入任务内容'); return; }
      tasks.push({ id: Util.uid(), text, done: false, priority: pri });
      saveTasks(tasks);
      inp.value = '';
      paintAll();
    }
    Util.$('#dp-add', root).onclick = addTask;
    Util.$('#dp-new', root).addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

    // 保存模板
    Util.$('#dp-tpl-save', root).onclick = () => {
      const nameInp = Util.$('#dp-tpl-name', root);
      const name = nameInp.value.trim() || ('模板' + (templates.length + 1));
      const texts = tasks.map(t => t.text);
      if (!texts.length) { toast('当前没有任务可保存'); return; }
      templates.push({ id: Util.uid(), name, tasks: texts });
      Store.set('daily_templates', templates);
      nameInp.value = '';
      paintTemplates();
      toast('模板已保存：' + name);
    };

    paintAll();
    paintTemplates();
  }

  return { render };
})();
