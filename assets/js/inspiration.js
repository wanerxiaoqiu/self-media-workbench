/* ===== 页面 2：选题灵感 ===== */
const Inspiration = (function () {
  // 爆款种子库（模拟各平台当日热门，含逐条分析）
  const SEED = [
    { platform: '抖音', title: '下班后在出租屋给自己做一顿饭的治愈瞬间', play: 2380000, d: 0, hot: '反差感+慢生活', pain: '打工人天天外卖，渴望好好吃饭却没精力', idea: '拍「国企下班 30 分钟低成本做饭」系列，强调一个人也要好好生活的松弛感' },
    { platform: '小红书', title: '沪漂租房改造｜300 块让出租屋变温柔', play: 1560000, d: 1, hot: '低预算改造+归属感', pain: '租房党想布置又怕押金/怕浪费钱', idea: '做「租房不踩坑改造」第 N 弹，列出可带走的好物清单' },
    { platform: 'B站', title: '国企打工人的真实一天 vlog', play: 980000, d: 2, hot: '职业揭秘+真实感', pain: '外界对国企有滤镜，想看真实日常', idea: '用「打破国企滤镜」角度拍一天，穿插真实吐槽但不过界' },
    { platform: '抖音', title: '一个人住怎么对抗 loneliness 的夜晚', play: 3120000, d: 1, hot: '情绪共鸣+陪伴感', pain: '独居青年的孤独被精准戳中', idea: '拍「独居夜晚固定仪式」：泡脚/看书/热牛奶，温柔不矫情' },
    { platform: '小红书', title: '工资到账先存多少？普通人的存钱法', play: 1240000, d: 3, hot: '搞钱焦虑+可复制', pain: '想存钱但不知道从哪开始', idea: '做「沪漂国企党月度账单」真实公开，给同龄人参考' },
    { platform: 'B站', title: '通勤 1 小时都在想什么', play: 760000, d: 5, hot: '城市孤独叙事', pain: '通勤时间被浪费的虚无感', idea: '拍上海地铁通勤碎片+碎碎念，记录城市里的小确幸' },
    { platform: '抖音', title: '爸妈来上海住一周，我重新当回小孩', play: 1890000, d: 2, hot: '亲情+代际反差', pain: '在外地想家、和父母相处模式变化', idea: '拍「爸妈来沪」系列，展现沪漂家庭真实温情' },
    { platform: '小红书', title: '工作了几年，我戒掉了假装努力', play: 1430000, d: 0, hot: '自我成长+清醒感', pain: '内卷疲惫，想躺平又焦虑', idea: '写「92 年打工人的清醒时刻」图文/视频，真实不鸡汤' },
    { platform: 'B站', title: '周末半天citywalk，上海被忽略的角落', play: 640000, d: 4, hot: '城市探索+松弛', pain: '周末不知道去哪、怕人多', idea: '做「上海冷门散步路线」合集，本地人才知道的宝藏地' }
  ];

  const URL_MAP = { '抖音': 'https://www.douyin.com/', '小红书': 'https://www.xiaohongshu.com/', 'B站': 'https://www.bilibili.com/' };

  function load() { return Store.get('insp_topics', []); }
  function save(list) { Store.set('insp_topics', list); }
  function lastCollect() { return Store.get('insp_last', ''); }
  function setLast(d) { Store.set('insp_last', d); }

  // 每日 9:00 自动采集
  function autoCollectIfNeeded() {
    const now = new Date();
    const after9 = now.getHours() >= 9;
    const today = Util.today();
    if (after9 && lastCollect() !== today) {
      collect(true);
    }
  }

  function collect(silent) {
    const today = Util.today();
    const list = load();
    let added = 0;
    SEED.forEach(s => {
      const exists = list.some(t => t.title === s.title && t.collectedAt === today);
      if (!exists) {
        list.unshift({
          id: Util.uid(), platform: s.platform, title: s.title,
          play: s.play, publishDate: Util.daysAgo(s.d),
          hot: s.hot, pain: s.pain, idea: s.idea,
          url: URL_MAP[s.platform], status: '灵感', fav: false, archived: false,
          collectedAt: today
        });
        added++;
      }
    });
    save(list);
    setLast(today);
    if (!silent) toast('已采集 ' + added + ' 条当日爆款');
  }

  function render(root) {
    autoCollectIfNeeded();
    const list = load();

    root.innerHTML = `
      <div class="card">
        <div class="row spread">
          <div>
            <div class="card-title" style="margin:0">当日爆款采集</div>
            <div class="card-sub" style="margin:2px 0 0">每日 9:00 自动更新 · 上次：${lastCollect() || '暂无'}</div>
          </div>
          <button class="btn btn-primary btn-sm" id="insp-collect">🔄 立即采集</button>
        </div>
        <button class="btn btn-ghost btn-sm btn-block" id="insp-add-toggle" style="margin-top:10px">✍️ 手动新增选题</button>
        <div id="insp-add" style="display:none;margin-top:10px"></div>
      </div>

      <div class="card">
        <div class="card-title">筛选</div>
        <div class="field"><div class="chip-row" id="f-platform">
          <span class="chip active" data-v="全部">全部</span>
          <span class="chip" data-v="抖音">抖音</span>
          <span class="chip" data-v="小红书">小红书</span>
          <span class="chip" data-v="B站">B站</span>
        </div></div>
        <div class="row" style="gap:8px">
          <select class="select grow" id="f-play">
            <option value="全部">全部播放量</option>
            <option value="100w">100w+</option>
            <option value="10w">10w+</option>
            <option value="1w">1w+</option>
          </select>
          <select class="select grow" id="f-time">
            <option value="全部">全部时间</option>
            <option value="0">今日</option>
            <option value="3">近 3 天</option>
            <option value="7">近 7 天</option>
          </select>
        </div>
        <div class="row" style="gap:8px;margin-top:8px">
          <select class="select grow" id="f-status">
            <option value="全部">全部状态</option>
            <option value="灵感">未标记</option>
            <option value="待拍摄">待拍摄</option>
            <option value="已拍摄">已拍摄</option>
            <option value="fav">已收藏</option>
          </select>
          <input class="input grow" id="f-search" placeholder="搜索关键词…" />
        </div>
        <label class="row" style="margin-top:10px;font-size:12.5px;color:var(--ink-soft)">
          <input type="checkbox" id="f-arch" /> 显示已归档
        </label>
      </div>

      <div class="list" id="insp-list"></div>

      <div class="card">
        <button class="btn btn-ghost btn-block" id="insp-history-toggle">📚 历史采集存档（按日期）</button>
        <div id="insp-history" style="display:none;margin-top:10px"></div>
      </div>
    `;

    const filters = { platform: '全部', play: '全部', time: '全部', status: '全部', search: '', arch: false };
    const listEl = Util.$('#insp-list', root);

    Util.$('#insp-collect', root).onclick = () => { collect(false); refresh(); };
    Util.$('#insp-add-toggle', root).onclick = () => {
      const box = Util.$('#insp-add', root);
      const open = box.style.display === 'none';
      box.style.display = open ? 'block' : 'none';
      if (open && !box.dataset.built) {
        box.dataset.built = '1';
        box.innerHTML = `
          <div class="field"><label>平台</label><select class="select" id="a-pl">
            <option>抖音</option><option>小红书</option><option>B站</option></select></div>
          <div class="field"><label>标题</label><input class="input" id="a-title" placeholder="选题标题" /></div>
          <div class="row" style="gap:8px">
            <div class="grow field"><label>播放量</label><input class="input" id="a-play" type="number" placeholder="如 1200000" /></div>
            <div class="grow field"><label>发布日期</label><input class="input" id="a-date" type="date" value="${Util.today()}" /></div>
          </div>
          <div class="field"><label>① 爆火核心</label><textarea class="textarea" id="a-hot"></textarea></div>
          <div class="field"><label>② 观众痛点</label><textarea class="textarea" id="a-pain"></textarea></div>
          <div class="field"><label>③ 原创创作思路</label><textarea class="textarea" id="a-idea"></textarea></div>
          <div class="field"><label>原视频链接</label><input class="input" id="a-url" placeholder="https://…" /></div>
          <button class="btn btn-primary btn-block" id="a-submit">保存到选题库</button>
        `;
        Util.$('#a-submit', box).onclick = () => {
          const title = Util.$('#a-title', box).value.trim();
          if (!title) { toast('请填写标题'); return; }
          const list = load();
          list.unshift({
            id: Util.uid(), platform: Util.$('#a-pl', box).value, title,
            play: Number(Util.$('#a-play', box).value) || 0,
            publishDate: Util.$('#a-date', box).value || Util.today(),
            hot: Util.$('#a-hot', box).value.trim(), pain: Util.$('#a-pain', box).value.trim(),
            idea: Util.$('#a-idea', box).value.trim(), url: Util.$('#a-url', box).value.trim() || URL_MAP[Util.$('#a-pl', box).value],
            status: '灵感', fav: false, archived: false, collectedAt: Util.today()
          });
          save(list);
          box.style.display = 'none';
          refresh();
          toast('选题已入库');
        };
      }
    };

    // 筛选交互
    Util.$$('#f-platform .chip', root).forEach(c => c.onclick = () => {
      Util.$$('#f-platform .chip', root).forEach(x => x.classList.remove('active'));
      c.classList.add('active');
      filters.platform = c.dataset.v;
      paint();
    });
    Util.$('#f-play', root).onchange = e => { filters.play = e.target.value; paint(); };
    Util.$('#f-time', root).onchange = e => { filters.time = e.target.value; paint(); };
    Util.$('#f-status', root).onchange = e => { filters.status = e.target.value; paint(); };
    Util.$('#f-search', root).oninput = e => { filters.search = e.target.value.trim(); paint(); };
    Util.$('#f-arch', root).onchange = e => { filters.arch = e.target.checked; paint(); };

    function pass(t) {
      if (!filters.arch && t.archived) return false;
      if (filters.platform !== '全部' && t.platform !== filters.platform) return false;
      if (filters.play !== '全部') {
        const min = { '100w': 1e6, '10w': 1e5, '1w': 1e4 }[filters.play];
        if (t.play < min) return false;
      }
      if (filters.time !== '全部') {
        const days = Number(filters.time);
        if (Util.daysBetween(t.publishDate, Util.today()) > days) return false;
      }
      if (filters.status === 'fav' && !t.fav) return false;
      if (['灵感', '待拍摄', '已拍摄'].includes(filters.status) && t.status !== filters.status) return false;
      if (filters.search && !(t.title + t.hot + t.pain + t.idea).includes(filters.search)) return false;
      return true;
    }

    function paint() {
      const all = load().filter(pass);
      if (!all.length) {
        listEl.innerHTML = '<div class="empty"><span class="em">🔍</span>没有匹配的选题，换个筛选或先采集</div>';
        return;
      }
      listEl.innerHTML = all.map(t => `
        <div class="card" data-id="${t.id}" style="margin-bottom:12px">
          <div class="row spread" style="margin-bottom:6px">
            <span class="tag ${t.platform === '抖音' ? 'rose' : t.platform === '小红书' ? 'lav' : 'blue'}">${t.platform}</span>
            <span style="font-size:11.5px;color:var(--ink-soft)">▶ ${fmtPlay(t.play)} · ${t.publishDate}</span>
          </div>
          <div style="font-weight:600;margin-bottom:8px">${Util.escape(t.title)}</div>
          <div class="seg"><div class="seg-h">① 爆火核心</div><div class="seg-b">${Util.escape(t.hot || '—')}</div></div>
          <div class="seg rose"><div class="seg-h">② 观众痛点</div><div class="seg-b">${Util.escape(t.pain || '—')}</div></div>
          <div class="seg lav"><div class="seg-h">③ 原创创作思路</div><div class="seg-b">${Util.escape(t.idea || '—')}</div></div>
          <div class="row wrap" style="margin-top:8px;gap:6px">
            <a class="btn btn-sm" href="${Util.escape(t.url)}" target="_blank" rel="noopener" style="text-decoration:none">🔗 看原视频</a>
            <button class="btn btn-sm ${t.fav ? 'btn-rose' : 'btn-ghost'}" data-act="fav">${t.fav ? '★ 已收藏' : '☆ 收藏'}</button>
            <button class="btn btn-sm btn-ghost" data-act="status">${t.status === '已拍摄' ? '✅ 已拍摄' : t.status === '待拍摄' ? '🎥 待拍摄' : '标记拍摄'}</button>
            <button class="btn btn-sm btn-ghost" data-act="arch">${t.archived ? '↩ 取消归档' : '📥 归档'}</button>
            <button class="btn btn-sm btn-ghost" data-act="del" style="color:var(--rose)">删除</button>
          </div>
        </div>
      `).join('');
      bindCards();
    }

    function bindCards() {
      Util.$$('#insp-list .card', root).forEach(card => {
        const id = card.dataset.id;
        const list = load();
        const t = list.find(x => x.id === id);
        if (!t) return;
        card.querySelector('[data-act="fav"]').onclick = () => { t.fav = !t.fav; save(list); paint(); };
        card.querySelector('[data-act="status"]').onclick = () => {
          t.status = t.status === '已拍摄' ? '待拍摄' : t.status === '待拍摄' ? '已拍摄' : '待拍摄';
          save(list); paint();
        };
        card.querySelector('[data-act="arch"]').onclick = () => { t.archived = !t.archived; save(list); paint(); toast(t.archived ? '已归档' : '已取消归档'); };
        card.querySelector('[data-act="del"]').onclick = () => { save(list.filter(x => x.id !== id)); paint(); toast('已删除'); };
      });
    }

    function paintHistory() {
      const all = load();
      const byDate = {};
      all.forEach(t => { (byDate[t.collectedAt] = byDate[t.collectedAt] || []).push(t); });
      const dates = Object.keys(byDate).sort().reverse();
      const box = Util.$('#insp-history', root);
      if (!dates.length) { box.innerHTML = '<div class="empty" style="padding:14px">还没有采集记录</div>'; return; }
      box.innerHTML = dates.map(dt => `
        <div class="item" style="margin-bottom:8px">
          <button class="row spread btn-ghost" data-date="${dt}" style="width:100%">
            <b>${dt}</b><span style="font-size:12px;color:var(--ink-soft)">${byDate[dt].length} 条 ▾</span>
          </button>
          <div data-body="${dt}" style="display:none;margin-top:8px"></div>
        </div>
      `).join('');
      Util.$$('[data-date]', box).forEach(b => b.onclick = () => {
        const dt = b.dataset.date;
        const body = box.querySelector(`[data-body="${dt}"]`);
        if (body.style.display === 'none') {
          body.style.display = 'block';
          body.innerHTML = byDate[dt].map(t => `<div style="font-size:12.5px;padding:5px 0;border-bottom:1px dashed var(--line)">• <b>${Util.escape(t.title)}</b> <span style="color:var(--ink-soft)">[${t.platform}]</span></div>`).join('');
        } else body.style.display = 'none';
      });
    }

    Util.$('#insp-history-toggle', root).onclick = () => {
      const h = Util.$('#insp-history', root);
      const open = h.style.display === 'none';
      h.style.display = open ? 'block' : 'none';
      if (open) paintHistory();
    };

    function refresh() { paint(); }

    paint();
  }

  function fmtPlay(n) {
    if (n >= 1e8) return (n / 1e8).toFixed(1) + '亿';
    if (n >= 1e4) return (n / 1e4).toFixed(1) + 'w';
    return String(n);
  }

  return { render };
})();
