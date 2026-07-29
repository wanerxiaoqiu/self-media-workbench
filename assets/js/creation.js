/* ===== 页面 3：爆款热点视频 / 二创工作台 ===== */
const Creation = (function () {
  function profile() {
    return Store.get('creation_profile', {
      year: 92, identity: '沪漂国企打工人',
      accounts: 'vlog日常 + 短视频带货', family: '和家人一起住在上海'
    });
  }
  function saveProfile(p) { Store.set('creation_profile', p); }

  // 角度文案库
  const ANGLE = {
    gentle: { name: '温和共情', hook: ['其实很多人跟你一样，', '你有没有那么一瞬间，', '最近刷到好多人在说，'], lead: '今天想跟你们聊聊，关于', close: '生活嘛，慢慢来，其实都还好。', tag: '#成年人的情绪' },
    roast: { name: '轻吐槽', hook: ['说个离谱的，', '今天又遇到个事儿，', '你们有没有这种经历，'], lead: '今天这事儿，', close: '行吧，打工人嘛，习惯了，明天继续搬砖。', tag: '#打工人的真实日常' },
    calm: { name: '松弛感悟', hook: ['不知道你们，反正我最近觉得，', '最近一直在想，', '慢慢发现一件事，'], lead: '最近一直在琢磨，', close: '不急，日子还长，先把今天过好。', tag: '#松弛感' }
  };

  function bestAngle(emotion) {
    const neg = /(累|烦|焦虑|崩溃|委屈|憋|卷|emo|丧|空虚)/.test(emotion || '');
    const pos = /(开心|幸福|治愈|满足|放松|舒服|暖)/.test(emotion || '');
    if (pos) return 'calm';
    if (neg) return 'roast';
    return 'gentle';
  }

  function snippet(scene) {
    const s = (scene || '').trim();
    if (!s) return '今天这件小事';
    const first = s.split(/[。\n！!]/)[0];
    return first.length > 16 ? first.slice(0, 16) : first;
  }

  function gen(inputs) {
    const { scene, emotion, hotspot, angle, style } = inputs;
    const A = ANGLE[angle];
    const kw = snippet(scene);
    const p = profile();
    const heal = style === 'heal';
    const funny = style === 'funny';

    // —— 双向分析 ——
    const hotspots = hotspot
      ? [hotspot]
      : ['反内卷 / 下班后属于自己的时间', '独居治愈 / 一个人也要好好生活', '沪漂真实生活 / 国企揭秘滤镜'];
    const analysis = `
      <div class="seg"><div class="seg-h">① 素材梳理</div><div class="seg-b">场景/事件：${Util.escape(scene || '（待补充）')}\n情绪/感悟：${Util.escape(emotion || '（待补充，建议补充以便文案更走心）')}</div></div>
      <div class="seg rose"><div class="seg-h">② 检索匹配热点</div><div class="seg-b">${hotspots.map(h => '· ' + Util.escape(h)).join('\n')}\n${hotspot ? '（已锁定你提供的关键词，发布前建议再确认该话题仍处上升期）' : '（未提供关键词，以上为 vlog 赛道常青热点，可任选其一融入）'}</div></div>
      <div class="seg lav"><div class="seg-h">③ 切入角度（标★为最适配）</div><div class="seg-b">${['gentle', 'roast', 'calm'].map(k => (k === angle ? '★ ' : '○ ') + ANGLE[k].name + (k === angle ? '（已选，最贴合本素材）' : '')).join('\n')}</div></div>
      <div class="seg"><div class="seg-h">④ 提醒</div><div class="seg-b">避开敏感/争议热点；与本素材无关的热点直接舍弃，不强行捆绑。热点只是情绪引子，主角永远是你真实的生活。</div></div>
    `;

    // —— 选题挖掘 ——
    const dig = `
      <div class="seg"><div class="seg-h">可延伸主题</div><div class="seg-b">· 「${Util.escape(kw)}」背后的普通人纪实\n· 沪漂/国企打工人的真实切面\n· 独居或小家庭的生活烟火气</div></div>
      <div class="seg lav"><div class="seg-h">标题方向</div><div class="seg-b">情绪向（共鸣）/ 反差向（揭秘）/ 治愈向（松弛），具体见下方 8 个标题。</div></div>
    `;

    // —— 全套文案 ——
    const hook = A.hook[0] + Util.escape(kw) + (heal ? '，原来慢下来这么舒服。' : funny ? '，笑死。' : '。');
    const sceneLine = scene ? Util.escape(scene.trim()) : '（补一段今天的画面/事件描述）';
    const emoLine = emotion ? ('说真的，' + Util.escape(emotion.trim())) : '（这里放你当下的真实感受，越具体越打动人）';
    const closeLine = heal ? '日子不用赶，把当下过好就够了。' : A.close;

    let script = `${hook}\n\n${sceneLine}\n\n${emoLine}\n\n${closeLine}`;
    if (funny) script += '\n\n（配合一个无奈摊手/翻白眼的小动作，节奏更轻松）';
    if (heal) script += '\n\n（画面留白 2 秒，配环境音，给观众呼吸感）';

    // 缩短口播（mode=short）
    if (inputs.short) {
      script = `${hook}\n\n${sceneLine}\n\n${closeLine}`;
    }
    // 增加感悟（mode=feel）
    if (inputs.feel) {
      script += `\n\n后来想想，${Util.escape(kw)}这种事，谁还不是一边硬撑一边热爱生活呢。普通人的日子，没什么大道理，就是认真过。`;
    }

    // 字幕短句
    const subs = [
      hook.replace(/。$/, ''),
      emoLine.slice(0, 18),
      heal ? '把生活调成 0.5 倍速' : (funny ? '打工人的快乐就是这么朴实' : '平凡日子也有光'),
      '你今天过得还好吗？评论区聊聊👇'
    ].filter(Boolean);

    // 双平台正文
    const xhs = `📍 ${Util.escape(kw)}\n\n${sceneLine}\n\n💡 一点小感悟：\n${emoLine}\n\n${closeLine}\n\n#沪漂 #国企打工人 #独居生活 #vlog日常 ${hotspot ? '#' + Util.escape(hotspot.replace(/[#\s]/g, '')) : ''} ${A.tag}`;
    const dy = `${hook}\n${emoLine}\n👉 关注我，记录普通人的上海日常。${hotspot ? ' #' + Util.escape(hotspot.replace(/[#\s]/g, '')) : ''}`;

    // 8 个标题
    const titles = [
      `92年沪漂打工人，今天${kw}`,
      `国企下班后的${kw}，才是属于我的时间`,
      `${kw}这件事，一个人住才懂`,
      heal ? `${kw}，原来幸福可以这么简单` : (funny ? `别卷了，${kw}就够了，笑死` : `关于${kw}，我想说点大实话`),
      `上海独居日记 EP. | ${kw}`,
      `当你${kw}，就会明白普通人的生活其实很贵`,
      `${kw} | 一个国企打工人的碎碎念`,
      `如果今晚你也在${kw}，那我们大概很像`
    ];

    // 话题标签
    const tags = ['#沪漂', '#国企打工人', '#独居生活', '#vlog日常', '#日常碎片', A.tag, hotspot ? '#' + hotspot.replace(/[#\s]/g, '') : '#打工人日常'].filter(Boolean);

    return { analysis, dig, hook, script, subs, xhs, dy, titles, tags };
  }

  function render(root) {
    const p = profile();
    root.innerHTML = `
      <div class="card">
        <div class="card-title">我的账号人设 <span class="hint">长期固定，可改</span></div>
        <div class="row" style="gap:8px">
          <div class="grow field" style="margin:0"><input class="input" id="c-year" value="${p.year}" style="width:70px;text-align:center" /> <span style="font-size:12px;color:var(--ink-soft)">年</span></div>
          <div class="grow field" style="margin:0"><input class="input" id="c-identity" value="${Util.escape(p.identity)}" placeholder="身份" /></div>
        </div>
        <div class="field" style="margin:10px 0 0"><input class="input" id="c-accounts" value="${Util.escape(p.accounts)}" placeholder="账号定位" /></div>
        <div class="field" style="margin:0"><input class="input" id="c-family" value="${Util.escape(p.family)}" placeholder="家庭情况" /></div>
        <button class="btn btn-lav btn-sm btn-block" id="c-save-profile" style="margin-top:10px">保存人设</button>
      </div>

      <div class="card">
        <div class="card-title">🎬 我的日常素材</div>
        <div class="field"><label>今日场景 / 事件描述（画面、发生了什么）</label><textarea class="textarea" id="c-scene" placeholder="例：今晚下班顺路去菜场买了块豆腐，回家一个人煮了汤，窗外是上海的路灯。"></textarea></div>
        <div class="field"><label>情绪 / 感悟（想传达的心情）</label><textarea class="textarea" id="c-emotion" placeholder="例：一个人住久了，反而更会照顾自己了，有点小骄傲。"></textarea></div>
        <div class="field"><label>想融入的热点关键词（可选）</label><input class="input" id="c-hot" placeholder="例：反内卷 / 独居治愈 / 国企揭秘" /></div>
        <div class="field"><label>切入角度</label>
          <div class="chip-row" id="c-angle">
            <span class="chip" data-v="gentle">温和共情</span>
            <span class="chip" data-v="roast">轻吐槽</span>
            <span class="chip" data-v="calm">松弛感悟</span>
            <span class="chip active lav" data-v="auto">🤖 智能推荐</span>
          </div>
        </div>
        <div class="field" style="margin:0"><label>风格微调</label>
          <div class="chip-row" id="c-style">
            <span class="chip active" data-v="default">默认</span>
            <span class="chip" data-v="heal">安静治愈</span>
            <span class="chip" data-v="funny">轻松搞笑</span>
          </div>
        </div>
        <button class="btn btn-primary btn-block" id="c-gen" style="margin-top:12px">✨ 生成全套文案</button>
      </div>

      <div id="c-output"></div>
      <div class="card" style="background:var(--surface-2);font-size:12px;color:var(--ink-soft)">
        说明：本工作台提供「素材&热点双向分析框架 + 模板化文案生成」。生成结果为可直接使用的草稿，可继续用下方按钮改写/缩短/换风；如需更深度 AI 润色，把生成结果粘贴给助手即可。
      </div>
    `;

    Util.$('#c-save-profile', root).onclick = () => {
      saveProfile({
        year: Util.$('#c-year', root).value.trim() || 92,
        identity: Util.$('#c-identity', root).value.trim(),
        accounts: Util.$('#c-accounts', root).value.trim(),
        family: Util.$('#c-family', root).value.trim()
      });
      toast('人设已保存');
    };

    let angle = 'auto';
    let style = 'default';
    Util.$$('#c-angle .chip', root).forEach(c => c.onclick = () => {
      Util.$$('#c-angle .chip', root).forEach(x => x.classList.remove('active'));
      c.classList.add('active'); angle = c.dataset.v;
    });
    Util.$$('#c-style .chip', root).forEach(c => c.onclick = () => {
      Util.$$('#c-style .chip', root).forEach(x => x.classList.remove('active'));
      c.classList.add('active'); style = c.dataset.v;
    });

    let last = null;
    Util.$('#c-gen', root).onclick = () => doGen({ short: false, feel: false });
    function doGen(mode) {
      const scene = Util.$('#c-scene', root).value.trim();
      if (!scene) { toast('请先描述今日场景/事件'); Util.$('#c-scene', root).focus(); return; }
      const emotion = Util.$('#c-emotion', root).value.trim();
      const hotspot = Util.$('#c-hot', root).value.trim();
      const realAngle = angle === 'auto' ? bestAngle(emotion) : angle;
      last = { scene, emotion, hotspot, angle: realAngle, style, short: mode.short, feel: mode.feel };
      const r = gen(last);
      paintOutput(r);
    }

    function paintOutput(r) {
      const out = Util.$('#c-output', root);
      out.innerHTML = `
        <div class="card">
          <div class="card-title">📐 素材 & 热点双向分析</div>
          ${r.analysis}
          ${r.dig}
        </div>
        <div class="card">
          <div class="card-title">📝 Vlog 全套文案 <button class="copy-btn" data-copy="all">复制全部</button></div>
          <div class="seg"><div class="seg-h">开篇 3 秒钩子</div><div class="seg-b" id="o-hook">${r.hook} <button class="copy-btn" data-copy="hook">复制</button></div></div>
          <div class="seg rose"><div class="seg-h">自然口语口播脚本</div><div class="seg-b" id="o-script">${r.script.replace(/\n/g, '<br>')} <button class="copy-btn" data-copy="script">复制</button></div></div>
          <div class="seg lav"><div class="seg-h">精简内嵌字幕短句</div><div class="seg-b" id="o-subs">${r.subs.map(s => '· ' + s).join('<br>')} <button class="copy-btn" data-copy="subs">复制</button></div></div>
          <div class="seg"><div class="seg-h">小红书正文</div><div class="seg-b" id="o-xhs">${r.xhs.replace(/\n/g, '<br>')} <button class="copy-btn" data-copy="xhs">复制</button></div></div>
          <div class="seg"><div class="seg-h">抖音正文</div><div class="seg-b" id="o-dy">${r.dy.replace(/\n/g, '<br>')} <button class="copy-btn" data-copy="dy">复制</button></div></div>
          <div class="seg lav"><div class="seg-h">8 个差异化标题</div><div class="seg-b" id="o-titles">${r.titles.map((t, i) => `${i + 1}. ${t}`).join('<br>')} <button class="copy-btn" data-copy="titles">复制</button></div></div>
          <div class="seg"><div class="seg-h">话题标签</div><div class="seg-b" id="o-tags">${r.tags.join(' ')} <button class="copy-btn" data-copy="tags">复制</button></div></div>
        </div>
        <div class="card">
          <div class="card-title">继续调整</div>
          <div class="chip-row">
            <span class="chip" data-act="rewrite">🔁 改写文案</span>
            <span class="chip" data-act="short">✂️ 缩短口播</span>
            <span class="chip" data-act="feel">💭 增加感悟</span>
            <span class="chip" data-act="heal">🌿 改安静治愈风</span>
            <span class="chip" data-act="funny">😆 改轻松搞笑风</span>
          </div>
        </div>
      `;
      out.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => {
        const map = {
          all: collectAll(r), hook: r.hook, script: r.script, subs: r.subs.join('\n'),
          xhs: r.xhs, dy: r.dy, titles: r.titles.join('\n'), tags: r.tags.join(' ')
        };
        copyText(map[b.dataset.copy] || '');
      });
      out.querySelector('[data-act="rewrite"]').onclick = () => { if (last) { last.short = false; last.feel = false; paintOutput(gen(last)); toast('已重新改写'); } };
      out.querySelector('[data-act="short"]').onclick = () => { if (last) { last.short = true; paintOutput(gen(last)); toast('口播已缩短'); } };
      out.querySelector('[data-act="feel"]').onclick = () => { if (last) { last.feel = true; paintOutput(gen(last)); toast('已增加感悟'); } };
      out.querySelector('[data-act="heal"]').onclick = () => { if (last) { last.style = 'heal'; last.short = false; paintOutput(gen(last)); toast('已切安静治愈风'); } };
      out.querySelector('[data-act="funny"]').onclick = () => { if (last) { last.style = 'funny'; last.short = false; paintOutput(gen(last)); toast('已切轻松搞笑风'); } };
    }

    function collectAll(r) {
      return `【开篇3秒钩子】\n${r.hook}\n\n【口播脚本】\n${r.script}\n\n【字幕短句】\n${r.subs.join('\n')}\n\n【小红书正文】\n${r.xhs}\n\n【抖音正文】\n${r.dy}\n\n【8个标题】\n${r.titles.map((t, i) => (i + 1) + '. ' + t).join('\n')}\n\n【话题标签】\n${r.tags.join(' ')}`;
    }
  }

  return { render };
})();
