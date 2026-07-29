/* 轻量 SVG 折线图工具：不依赖任何外部库，自适应宽度 */
const Chart = {
  /**
   * 渲染多系列折线图
   * @param {HTMLElement} container 容器
   * @param {Object} opt {labels:[], series:[{name,color,data:[]}], height, unit, yMin, yMax}
   */
  line(container, opt) {
    const labels = opt.labels || [];
    const series = opt.series || [];
    const H = opt.height || 200;
    const W = 360;
    const padL = 38, padR = 12, padT = 14, padB = 26;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    if (labels.length === 0) {
      container.innerHTML = '<div class="chart-empty">暂无数据，先记录几条吧～</div>';
      return;
    }

    // 计算 y 轴范围
    let allVals = [];
    series.forEach(s => s.data.forEach(v => { if (v != null && !isNaN(v)) allVals.push(v); }));
    let yMin = opt.yMin != null ? opt.yMin : (allVals.length ? Math.min(...allVals) : 0);
    let yMax = opt.yMax != null ? opt.yMax : (allVals.length ? Math.max(...allVals) : 1);
    if (yMin === yMax) { yMax = yMin + 1; }
    // 留白
    const range = yMax - yMin;
    yMin = opt.yMin != null ? opt.yMin : Math.max(0, yMin - range * 0.15);
    yMax = opt.yMax != null ? opt.yMax : yMax + range * 0.15;

    const xAt = i => padL + (labels.length === 1 ? innerW / 2 : (innerW * i) / (labels.length - 1));
    const yAt = v => padT + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

    // y 轴网格（4 条）
    let grid = '';
    const ticks = 4;
    for (let t = 0; t <= ticks; t++) {
      const val = yMin + ((yMax - yMin) * t) / ticks;
      const y = yAt(val);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="grid"/>`;
      grid += `<text x="${padL - 5}" y="${(y + 3).toFixed(1)}" class="ytick">${this._fmt(val, opt.unit)}</text>`;
    }

    // x 轴标签（最多显示 6 个，避免拥挤）
    let xlabels = '';
    const step = Math.ceil(labels.length / 6);
    labels.forEach((lb, i) => {
      if (i % step === 0 || i === labels.length - 1) {
        xlabels += `<text x="${xAt(i).toFixed(1)}" y="${H - 8}" class="xtick">${lb}</text>`;
      }
    });

    // 折线 + 点
    let paths = '';
    series.forEach(s => {
      let pts = [];
      s.data.forEach((v, i) => {
        if (v == null || isNaN(v)) return;
        pts.push(`${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`);
      });
      if (pts.length) {
        paths += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
        s.data.forEach((v, i) => {
          if (v == null || isNaN(v)) return;
          paths += `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(v).toFixed(1)}" r="2.6" fill="${s.color}"/>`;
        });
      }
    });

    // 图例
    let legend = '';
    series.forEach(s => {
      legend += `<span class="legend-item"><i style="background:${s.color}"></i>${Util.escape(s.name)}</span>`;
    });

    container.innerHTML =
      `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" class="line-chart">${grid}${paths}${xlabels}</svg>` +
      (legend ? `<div class="legend">${legend}</div>` : '');
  },

  _fmt(v, unit) {
    if (v == null || isNaN(v)) return '-';
    let s;
    if (Math.abs(v) >= 10000) s = (v / 10000).toFixed(1) + 'w';
    else if (Math.abs(v) >= 1000) s = (v / 1000).toFixed(1) + 'k';
    else if (Number.isInteger(v)) s = String(v);
    else s = v.toFixed(1);
    return unit ? s + unit : s;
  }
};
