/* ===== 入口：导航切换 + 全局工具 ===== */
const PAGES = {
  daily: { title: '每日计划', sub: '今日待办 · 打卡推进', mod: DailyPlan },
  inspiration: { title: '选题灵感', sub: '爆款采集 · 原创思路', mod: Inspiration },
  creation: { title: '二创工作台', sub: '热点融入 · Vlog 文案', mod: Creation },
  review: { title: '内容复盘', sub: '数据分析 · 优化方案', mod: Review },
  swim: { title: '游泳计划', sub: '次数围度 · 目标追踪', mod: Swim }
};

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 1800);
}

function copyText(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('已复制')).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast('已复制'); } catch (e) { toast('复制失败，请手动选择'); }
  document.body.removeChild(ta);
}

let current = null;
function showPage(key) {
  const page = PAGES[key];
  if (!page) return;
  current = key;
  document.getElementById('page-title').textContent = page.title;
  document.getElementById('page-sub').textContent = page.sub;
  Util.$$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === key));
  const root = document.getElementById('page-root');
  root.scrollTop = 0;
  page.mod.render(root);
}

document.addEventListener('DOMContentLoaded', () => {
  Util.$$('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => showPage(btn.dataset.page));
  });
  showPage('daily');
});
