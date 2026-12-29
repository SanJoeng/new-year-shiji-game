/* ==========================================================================
   6 款像素互动小游戏模块 (适配 300 x 360 精致像素舞台)
   ========================================================================== */

window.MiniGames = (function () {
  let active = null;
  let onCompleteCb = null;

  const overlay = () => document.getElementById('minigame-overlay');
  const titleEl = () => document.getElementById('mg-title');
  const statEl = () => document.getElementById('mg-stat');
  const hintEl = () => document.getElementById('mg-hint');
  const ctrlEl = () => document.getElementById('mg-controls');

  function finish(summaryMsg) {
    if (!active) return;
    const cb = onCompleteCb;
    active = null;
    onCompleteCb = null;
    overlay().classList.add('hidden');
    ctrlEl().innerHTML = '';
    window.RetroAudio.sfx.success();
    if (cb) cb(summaryMsg);
  }

  function makeBtn(label, cls, onClick) {
    const b = document.createElement('button');
    b.className = 'px-btn ' + (cls || '');
    b.textContent = label;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  // -------------------------------------------------------------------------
  // 1. 798→751 2°C 极限跨园狂奔 (3-Lane Pixel Runner)
  // -------------------------------------------------------------------------
  function startSprint798() {
    const lanes = [72, 150, 228];
    const st = {
      type: 'sprint798',
      lane: 1,
      dist: 0,
      goal: 751,
      speed: 145,
      stumble: 0,
      items: [],
      spawnTimer: 0,
      banterTimer: 2.5
    };
    titleEl().textContent = '🏃 798→751 极限狂奔';
    hintEl().textContent = '左右移动避开绕路与人群，吃 ⚡ 抄近路奔向751！';
    ctrlEl().innerHTML = '';
    ctrlEl().appendChild(makeBtn('◀ 向左抄近路', 'secondary', () => {
      st.lane = Math.max(0, st.lane - 1);
      window.RetroAudio.sfx.click();
    }));
    ctrlEl().appendChild(makeBtn('向右抄近路 ▶', 'secondary', () => {
      st.lane = Math.min(2, st.lane + 1);
      window.RetroAudio.sfx.click();
    }));

    st.onKey = (k) => {
      if (k === 'ArrowLeft' || k === 'a') st.lane = Math.max(0, st.lane - 1);
      if (k === 'ArrowRight' || k === 'd') st.lane = Math.min(2, st.lane + 1);
    };
    st.onCanvasTap = (mx) => {
      if (mx < 105) st.lane = 0;
      else if (mx > 195) st.lane = 2;
      else st.lane = 1;
      window.RetroAudio.sfx.click();
    };

    const jokes = [
      '许高金羽：我强调一遍，yc的羽绒服真的是绿色的！',
      '王雨乔：我看不出一点颜色，说白色我都快信了！',
      '感觉798这个园区有整个北京那么大啊！',
      '在2°C的北京傍晚，你有没有为了谁拼过命？！！！'
    ];

    st.update = (dt) => {
      if (st.stumble > 0) st.stumble -= dt;
      const effSpeed = st.stumble > 0 ? 55 : st.speed;
      st.dist += effSpeed * dt;
      statEl().textContent = `${Math.min(751, Math.floor(st.dist))}m / 751m`;

      st.spawnTimer -= dt;
      if (st.spawnTimer <= 0) {
        st.spawnTimer = 0.72;
        st.items.push({ lane: Math.floor(Math.random() * 3), y: -18, boost: Math.random() < 0.4, hit: false });
      }

      st.banterTimer -= dt;
      if (st.banterTimer <= 0) {
        st.banterTimer = 2.6;
        hintEl().textContent = jokes[Math.floor(Math.random() * jokes.length)];
      }

      for (const it of st.items) {
        it.y += (st.stumble > 0 ? 105 : 175) * dt;
        if (!it.hit && it.lane === st.lane && it.y > 236 && it.y < 284) {
          it.hit = true;
          if (it.boost) {
            st.dist += 72;
            window.RetroAudio.sfx.star();
            hintEl().textContent = '⚡ 抄到一条近路！距离 +72m！';
          } else {
            st.stumble = 0.55;
            window.RetroAudio.sfx.hit();
            hintEl().textContent = '🚧 绕了条弯路！快闪开人群！';
          }
        }
      }
      st.items = st.items.filter((i) => i.y < 380 && !i.hit);

      if (st.dist >= st.goal) {
        finish('跨越整个798抵达751咖啡店外！');
      }
    };

    st.draw = (ctx, t) => {
      ctx.fillStyle = '#161c36';
      ctx.fillRect(0, 0, 300, 360);
      // 798 red brick sidewalk walls
      ctx.fillStyle = '#472834';
      ctx.fillRect(0, 0, 30, 360);
      ctx.fillRect(270, 0, 30, 360);
      ctx.fillStyle = '#6b3e4f';
      for (let y = (t * 175) % 24 - 24; y < 360; y += 24) {
        ctx.fillRect(4, y, 22, 3);
        ctx.fillRect(274, y, 22, 3);
      }
      // Scrolling lane markers
      ctx.fillStyle = '#5e6ea3';
      for (let y = (t * 185) % 36 - 36; y < 360; y += 36) {
        ctx.fillRect(110, y, 4, 16);
        ctx.fillRect(188, y, 4, 16);
      }
      if (st.dist > 620) {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(30, 48, 240, 18);
        ctx.fillStyle = '#141729';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★ 751 咖啡馆上车点就在前方 ★', 150, 61);
      }
      for (const it of st.items) {
        const ix = lanes[it.lane];
        if (it.boost) {
          window.PixelArt.drawHalo(ctx, ix, it.y, 18, 'rgba(107,229,133,0.35)');
          ctx.fillStyle = '#6be585';
          ctx.fillRect(ix - 12, it.y - 9, 24, 18);
          ctx.fillStyle = '#0e2416';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚡', ix, it.y + 4);
        } else {
          ctx.fillStyle = '#ff5964';
          ctx.fillRect(ix - 16, it.y - 10, 32, 20);
          ctx.strokeStyle = '#ffd9dc';
          ctx.strokeRect(ix - 16, it.y - 10, 32, 20);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('绕路', ix, it.y + 3);
        }
      }
      const px = lanes[st.lane];
      const wobble = st.stumble > 0 ? Math.sin(t * 42) * 3 : 0;
      window.PixelArt.drawCharacter(ctx, 'wyq', px - 13 + wobble, 276, { scale: 1.9, walk: t * 14 });
      window.PixelArt.drawCharacter(ctx, 'xgjy', px + 13 + wobble, 282, { scale: 1.9, walk: t * 14 + 1.5 });
    };

    return st;
  }

  // -------------------------------------------------------------------------
  // 2. 拯救黑白灰姑娘 (Undertale-Style Persuasion ACT Battle)
  // -------------------------------------------------------------------------
  function startRescueYC() {
    const st = {
      type: 'rescueYC',
      color: 15,
      used: { photo: false, voice: false, gossip: false },
      bubbles: [],
      doneTimer: -1
    };

    titleEl().textContent = '🧚 拯救黑白灰姑娘';
    statEl().textContent = '色彩 15% · 车剩2分钟';
    hintEl().textContent = '车还有2分钟就到了！快依次使出挽留大招让 yc 恢复色彩！';

    function refreshButtons() {
      ctrlEl().innerHTML = '';
      const actions = [
        {
          key: 'photo',
          label: st.used.photo ? '✓ 已合影' : '📸 先合张影',
          add: 25,
          msg: 'yc掏出手机东找角度西找角度，磨叽半天嫌角度不好，人已经活了一点！+25%',
          bubble: '📸 角度不好再找找'
        },
        {
          key: 'voice',
          label: st.used.voice ? '✓ 已轰炸' : '🎙️ 微信语音糖衣炮弹',
          add: 35,
          msg: '吕喆、夏菁悦、孙杉微信语音自动连播！太真挚让人心动，yc嘴硬说别绑架他！+35%',
          bubble: '🎙️ 杨宸别走嘛~'
        },
        {
          key: 'gossip',
          label: st.used.gossip ? '✓ 已取消' : '🤫 绝密八卦交易',
          add: 40,
          msg: '许高金羽：“你取消订单我就告诉你，我们一人讲一个绝密八卦！”——yc蹭地取消了订单！',
          bubble: '🤫 绝密八卦成交！'
        }
      ];

      actions.forEach((a) => {
        const b = makeBtn(a.label, a.key === 'gossip' && !st.used.gossip ? 'primary' : 'accent', () => {
          if (st.used[a.key] || st.doneTimer >= 0) return;
          st.used[a.key] = true;
          st.color = Math.min(100, st.color + a.add);
          hintEl().textContent = a.msg;
          statEl().textContent = `色彩 ${st.color}%`;
          if (window.GameEngine) window.GameEngine.setMood(st.color);
          window.RetroAudio.sfx.wechat();
          for (let i = 0; i < 4; i++) {
            st.bubbles.push({ x: 60 + Math.random() * 180, y: 190, text: a.bubble, vy: -30 - Math.random() * 16, life: 1.8 });
          }
          refreshButtons();
          if (st.color >= 100 || (st.used.photo && st.used.voice && st.used.gossip)) {
            st.color = 100;
            statEl().textContent = '色彩 100% · 已取消打车！';
            if (window.GameEngine) window.GameEngine.setMood(100);
            st.doneTimer = 1.5;
          }
        });
        if (st.used[a.key]) b.disabled = true;
        ctrlEl().appendChild(b);
      });
    }
    refreshButtons();

    st.update = (dt) => {
      st.bubbles.forEach((b) => { b.y += b.vy * dt; b.life -= dt; });
      st.bubbles = st.bubbles.filter((b) => b.life > 0);
      if (st.doneTimer >= 0) {
        st.doneTimer -= dt;
        if (st.doneTimer <= 0) finish('黑白电影变彩色，成功留住灰姑娘杨宸！');
      }
    };

    st.draw = (ctx, t) => {
      window.PixelArt.drawScene(ctx, 'bench751', t, {
        saturation: st.color / 100,
        taxiNear: st.color < 100,
        confetti: st.color >= 100
      });
      window.PixelArt.drawCharacter(ctx, 'wyq', 72, 256, { scale: 2.15, walk: t * 3 });
      window.PixelArt.drawCharacter(ctx, 'xgjy', 132, 256, { scale: 2.15, walk: t * 3 + 1 });
      window.PixelArt.drawCharacter(ctx, 'yc', 212, 236, {
        scale: 2.2,
        grayscale: st.color < 70,
        crouch: st.color < 50,
        emote: st.color >= 100 ? 'happy' : (st.color >= 40 ? 'question' : null)
      });

      st.bubbles.forEach((b) => {
        ctx.fillStyle = 'rgba(18, 24, 48, 0.92)';
        ctx.fillRect(b.x - 52, b.y - 12, 104, 16);
        ctx.strokeStyle = '#ffe066';
        ctx.strokeRect(b.x - 52, b.y - 12, 104, 16);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.text, b.x, b.y - 1);
      });
    };

    return st;
  }

  // -------------------------------------------------------------------------
  // 3. 751 催系鞋带社死节奏 (绿植视角)
  // -------------------------------------------------------------------------
  function startShoelace751() {
    const st = { type: 'shoelace751', count: 0, goal: 6, shouts: [], ycOffset: 0 };
    const lines = [
      '小夏(长沙口音): 主播你快一点系嘛！挡着别人过路了！',
      '绿植(戴单耳耳机超大声): 独生开你快一点系鞋带！',
      '绿植(儿化音): 不要那么墨迹，挡着旁边儿人过道儿了！',
      '妹妹 & 小虾: 火上浇油嗷嗷起哄！！',
      '路人们: （愈发不解的诡异眼神……）',
      '杨宸: 抱头鼠窜，想假装不认识你们！！'
    ];
    titleEl().textContent = '📢 751 催系鞋带社死现场';
    statEl().textContent = '社死音量 0 / 6';
    hintEl().textContent = '狂点按钮，帮戴一只耳机和男神一起听的绿植超大声催促独生开！';

    ctrlEl().innerHTML = '';
    ctrlEl().appendChild(makeBtn('📢 儿化音超大声催促！(点我)', 'primary', () => {
      st.count++;
      window.RetroAudio.sfx.click();
      const line = lines[(st.count - 1) % lines.length];
      hintEl().textContent = line;
      statEl().textContent = `社死音量 ${st.count} / ${st.goal}`;
      st.shouts.push({ text: line.split(': ')[1] || line, y: 175, life: 1.5 });
      st.ycOffset = Math.min(36, st.count * 6);
      if (st.count >= st.goal) {
        setTimeout(() => finish('主播站起来说：刚刚蹲下的那一刻仿佛跌入地狱……'), 450);
      }
    }));

    st.onKey = (k) => { if (k === ' ' || k === 'Enter') ctrlEl().querySelector('button')?.click(); };
    st.update = (dt) => {
      st.shouts.forEach((s) => { s.y -= 30 * dt; s.life -= dt; });
      st.shouts = st.shouts.filter((s) => s.life > 0);
    };

    st.draw = (ctx, t) => {
      window.PixelArt.drawScene(ctx, 'market751', t);
      window.PixelArt.drawCharacter(ctx, 'dsk', 82, 266, { scale: 2.05, crouch: true, emote: 'sweat' });
      window.PixelArt.drawCharacter(ctx, 'xjy', 136, 256, { scale: 2.0, walk: t * 4 });
      window.PixelArt.drawCharacter(ctx, 'lz', 184, 256, { scale: 2.05, emote: 'music', walk: t * 6 });
      window.PixelArt.drawCharacter(ctx, 'yc', 236 + st.ycOffset * 0.5, 262, {
        scale: 2.05, crouch: st.count >= 3, emote: st.count >= 2 ? 'sweat' : 'question'
      });
      st.shouts.forEach((s) => {
        ctx.fillStyle = 'rgba(255, 95, 145, 0.94)';
        ctx.fillRect(24, s.y - 12, 252, 18);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.text, 150, s.y);
      });
    };

    return st;
  }

  // -------------------------------------------------------------------------
  // 4. 鼓楼天台 · 留披萨大作战 (许高金羽 & 罗志薰视角)
  // -------------------------------------------------------------------------
  function startPizzaGuard() {
    const spots = [
      { x: 66, y: 224, id: 'dsk', name: '播子' },
      { x: 234, y: 224, id: 'wzr', name: '伍梓瑞' },
      { x: 66, y: 294, id: 'ss', name: '孙杉' },
      { x: 234, y: 294, id: 'ljh', name: '李佳航' }
    ];
    const st = { type: 'pizzaGuard', timeLeft: 10, saved: 0, raiders: [], spawnTimer: 0.3, finaleDone: false };

    titleEl().textContent = '🍕 天台留披萨大作战';
    statEl().textContent = '剩余 10s · 拦截 0';
    hintEl().textContent = '点击冒出来的饿狼同学，替肠胃炎王雨乔守住这两块披萨！';
    ctrlEl().innerHTML = '';
    ctrlEl().appendChild(makeBtn('🛡️ 许高×薰联手护食！', 'accent', () => {
      if (st.raiders.length > 0) {
        const r = st.raiders.shift();
        st.saved++;
        window.RetroAudio.sfx.click();
        hintEl().textContent = `拦住了${r.name}！“王雨乔还没吃呢，给她留两块！”`;
      }
    }));

    st.onCanvasTap = (mx, my) => {
      for (let i = st.raiders.length - 1; i >= 0; i--) {
        const r = st.raiders[i];
        if (Math.hypot(mx - r.x, my - (r.y - 20)) < 44) {
          st.raiders.splice(i, 1);
          st.saved++;
          window.RetroAudio.sfx.click();
          hintEl().textContent = `成功拦住${r.name}！“别抢，留给王雨乔的！”`;
          return;
        }
      }
    };

    st.update = (dt) => {
      st.timeLeft -= dt;
      statEl().textContent = `剩余 ${Math.max(0, Math.ceil(st.timeLeft))}s · 拦截 ${st.saved}`;
      st.spawnTimer -= dt;
      if (st.spawnTimer <= 0 && st.timeLeft > 1.2) {
        st.spawnTimer = 1.0;
        const sp = spots[Math.floor(Math.random() * spots.length)];
        if (!st.raiders.some((r) => r.id === sp.id)) st.raiders.push({ ...sp, life: 2.3 });
      }
      st.raiders.forEach((r) => { r.life -= dt; });
      st.raiders = st.raiders.filter((r) => r.life > 0);

      if (st.timeLeft <= 0 && !st.finaleDone) {
        st.finaleDone = true;
        finish(`成功拦截 ${st.saved} 次抢购！但一个没注意还是被李佳航吃了一块……`);
      }
    };

    st.draw = (ctx, t) => {
      window.PixelArt.drawScene(ctx, 'bar_rooftop', t, { pizza: true });
      window.PixelArt.drawCharacter(ctx, 'xgjy', 120, 246, { scale: 1.85 });
      window.PixelArt.drawCharacter(ctx, 'lzx', 180, 246, { scale: 1.85 });
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 2;
      ctx.strokeRect(126, 248, 46, 38);

      st.raiders.forEach((r) => {
        window.PixelArt.drawCharacter(ctx, r.id, r.x, r.y, { scale: 2.0, emote: 'happy' });
        ctx.fillStyle = '#ff5964';
        ctx.fillRect(r.x - 24, r.y - 52, 48, 14);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('点我拦截!', r.x, r.y - 42);
      });
    };

    return st;
  }

  // -------------------------------------------------------------------------
  // 5. 诺亚方舟挤公交 + 八王坟北极限拉回夏菁悦
  // -------------------------------------------------------------------------
  function startNightBus() {
    const st = { type: 'nightBus', phase: 1, progress: 12, qteTimer: 4.5, rescued: false };

    titleEl().textContent = '🚌 诺亚方舟挤夜班车';
    statEl().textContent = '挤车进度 12%';
    hintEl().textContent = '丧尸围城！狂点按钮让杨宸一手小夏一手你拽上夜班公交！';

    function setupPhase1() {
      ctrlEl().innerHTML = '';
      ctrlEl().appendChild(makeBtn('🙌 抓住杨宸的天使之手！(狂点)', 'primary', () => {
        st.progress = Math.min(100, st.progress + 11);
        window.RetroAudio.sfx.click();
        statEl().textContent = `挤车进度 ${Math.floor(st.progress)}%`;
        if (st.progress >= 100) {
          st.phase = 2;
          window.RetroAudio.sfx.success();
          setupPhase2();
        }
      }));
    }

    function setupPhase2() {
      titleEl().textContent = '⚠️ 突发：八王坟北站！';
      hintEl().textContent = '夏菁悦记错站提前下车“中场休息”了！！快让吕喆隔窗一把扯回！';
      ctrlEl().innerHTML = '';
      ctrlEl().appendChild(makeBtn('✋ 吕喆隔窗使劲扯回夏菁悦！', 'danger', () => {
        st.rescued = true;
        finish('极限拉回！全员平安抵达王八坟东！');
      }));
    }

    setupPhase1();
    st.onKey = (k) => { if (k === ' ' || k === 'Enter') ctrlEl().querySelector('button')?.click(); };

    st.update = (dt) => {
      if (st.phase === 1) {
        st.progress = Math.max(8, st.progress - 10 * dt);
        statEl().textContent = `挤车进度 ${Math.floor(st.progress)}%`;
      } else if (st.phase === 2 && !st.rescued) {
        st.qteTimer -= dt;
        statEl().textContent = `关门倒计时 ${Math.max(0, st.qteTimer).toFixed(1)}s`;
        if (st.qteTimer <= 0) {
          st.rescued = true;
          finish('千钧一发！吕喆最后零点一秒喊住司机把小夏扯了回来！');
        }
      }
    };

    st.draw = (ctx, t) => {
      if (st.phase === 1) {
        window.PixelArt.drawScene(ctx, 'bus_stop', t);
        ctx.fillStyle = '#2b4a8f';
        ctx.fillRect(24, 108, 252, 124);
        ctx.fillStyle = '#ffe58f';
        ctx.fillRect(24, 174, 252, 9);
        ctx.fillStyle = '#0d1329';
        ctx.fillRect(114, 124, 72, 108);
        const climb = (st.progress / 100) * 38;
        window.PixelArt.drawCharacter(ctx, 'yc', 150, 214 - climb * 0.4, { scale: 2.1, emote: 'happy' });
        window.PixelArt.drawCharacter(ctx, 'xjy', 102 + climb * 0.5, 256 - climb, { scale: 1.95 });
        window.PixelArt.drawCharacter(ctx, 'wyq', 198 - climb * 0.5, 256 - climb, { scale: 1.95 });
        window.PixelArt.drawCharacter(ctx, 'myf', 56, 276, { scale: 1.75 });
        window.PixelArt.drawCharacter(ctx, 'ljh', 244, 276, { scale: 1.75 });
        ctx.fillStyle = '#111629';
        ctx.fillRect(46, 296, 208, 14);
        ctx.fillStyle = '#6be585';
        ctx.fillRect(48, 298, (204 * st.progress) / 100, 10);
      } else {
        window.PixelArt.drawScene(ctx, 'bus_inside', t);
        ctx.fillStyle = '#ff5964';
        ctx.fillRect(88, 64, 124, 20);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠ 八王坟北(下错站!)', 150, 78);
        window.PixelArt.drawCharacter(ctx, 'lz', 106, 256, { scale: 2.2, emote: 'shock' });
        window.PixelArt.drawCharacter(ctx, 'xjy', 202 + Math.sin(t * 10) * 5, 266, { scale: 2.1, emote: 'question' });
      }
    };

    return st;
  }

  // -------------------------------------------------------------------------
  // 6. 凌晨三点万东拍星空
  // -------------------------------------------------------------------------
  function startStarPhoto() {
    const stars = [];
    for (let i = 0; i < 10; i++) {
      stars.push({
        x: 34 + ((i * 67 + 21) % 232),
        y: 44 + ((i * 41 + 15) % 156),
        captured: false
      });
    }
    const st = { type: 'starPhoto', stars, count: 0, goal: 8, flash: 0, nightMode: false };

    titleEl().textContent = '✨ 万东凌晨拍星空';
    statEl().textContent = '已捕捉 0 / 8 颗星';
    hintEl().textContent = '点击夜空中闪烁的金色星星，或按下方快门定格凌晨三点的万东！';

    function captureOne(targetStar) {
      if (!targetStar || targetStar.captured) return;
      targetStar.captured = true;
      st.count++;
      st.flash = 0.25;
      window.RetroAudio.sfx.camera();
      window.RetroAudio.sfx.star();
      statEl().textContent = `已捕捉 ${st.count} / ${st.goal} 颗星`;
      if (st.count === 4) {
        st.nightMode = true;
        hintEl().textContent = '相机拍出来还没手机好看！已切换【📱 手机夜景模式】！';
      }
      if (st.count >= st.goal) {
        setTimeout(() => finish('拍下凌晨三点最清澈的万东星空！'), 500);
      }
    }

    ctrlEl().innerHTML = '';
    ctrlEl().appendChild(makeBtn('📷 按下快门捕捉星光', 'primary', () => {
      captureOne(st.stars.find((s) => !s.captured));
    }));

    st.onCanvasTap = (mx, my) => {
      let best = null;
      let minD = 42;
      st.stars.forEach((s) => {
        if (s.captured) return;
        const d = Math.hypot(mx - s.x, my - s.y);
        if (d < minD) { minD = d; best = s; }
      });
      if (best) captureOne(best);
    };

    st.update = (dt) => { if (st.flash > 0) st.flash -= dt; };

    st.draw = (ctx, t) => {
      window.PixelArt.drawScene(ctx, 'wandong_stars', t);
      st.stars.forEach((s, idx) => {
        const pulse = Math.sin(t * 4 + idx) > 0 ? 1 : 0;
        if (s.captured) {
          window.PixelArt.drawHalo(ctx, s.x, s.y, 12, 'rgba(98,230,235,0.35)');
          ctx.fillStyle = '#62e6eb';
          ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
        } else {
          ctx.fillStyle = '#ffe066';
          ctx.fillRect(s.x - 2, s.y - 2, 5 + pulse, 5 + pulse);
          ctx.strokeStyle = 'rgba(255, 224, 102, 0.78)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(s.x - 10, s.y - 10, 20, 20);
        }
      });
      const caps = st.stars.filter((s) => s.captured);
      if (caps.length > 1) {
        ctx.strokeStyle = 'rgba(98, 230, 235, 0.45)';
        ctx.beginPath();
        caps.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
        ctx.stroke();
      }
      window.PixelArt.drawCharacter(ctx, 'wyq', 88, 286, { scale: 1.9, crouch: true });
      window.PixelArt.drawCharacter(ctx, 'yc', 142, 282, { scale: 1.95, crouch: true });
      window.PixelArt.drawCharacter(ctx, 'xjy', 194, 286, { scale: 1.9, crouch: true });
      window.PixelArt.drawCharacter(ctx, 'lz', 244, 286, { scale: 1.9, crouch: true });

      ctx.fillStyle = 'rgba(10,14,32,0.82)';
      ctx.fillRect(10, 10, 114, 16);
      ctx.fillStyle = st.nightMode ? '#6be585' : '#ffe066';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(st.nightMode ? '📱 手机夜景模式' : '📷 M2 35mm+转接环', 14, 21);

      if (st.flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${st.flash * 2.5})`;
        ctx.fillRect(0, 0, 300, 360);
      }
    };

    return st;
  }

  function start(name, onComplete) {
    onCompleteCb = onComplete;
    overlay().classList.remove('hidden');
    if (name === 'sprint798') active = startSprint798();
    else if (name === 'rescueYC') active = startRescueYC();
    else if (name === 'shoelace751') active = startShoelace751();
    else if (name === 'pizzaGuard') active = startPizzaGuard();
    else if (name === 'nightBus') active = startNightBus();
    else if (name === 'starPhoto') active = startStarPhoto();
    else finish('');
  }

  return {
    start,
    isActive: () => !!active,
    update: (dt) => active && active.update && active.update(dt),
    draw: (ctx, t) => active && active.draw && active.draw(ctx, t),
    handleKey: (k) => active && active.onKey && active.onKey(k),
    handleCanvasTap: (mx, my) => active && active.onCanvasTap && active.onCanvasTap(mx, my)
  };
})();
