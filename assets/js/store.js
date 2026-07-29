/* 全局存储工具：基于 localStorage 的轻量封装 */
const Store = {
  prefix: 'wb_',
  get(key, def) {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw === null ? def : JSON.parse(raw);
    } catch (e) {
      return def;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(val));
    } catch (e) {
      console.warn('Store.set failed', e);
    }
  },
  remove(key) {
    localStorage.removeItem(this.prefix + key);
  }
};

/* 通用工具 */
const Util = {
  uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },
  today() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  },
  fmtDate(d) {
    const dt = d ? new Date(d) : new Date();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${dt.getFullYear()}-${m}-${day}`;
  },
  daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return this.fmtDate(d);
  },
  daysBetween(a, b) {
    const da = new Date(a), db = new Date(b);
    return Math.round((db - da) / 86400000);
  },
  escape(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },
  $(sel, root = document) {
    return root.querySelector(sel);
  },
  $$(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }
};
