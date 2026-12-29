/* ==========================================================================
   《跨年夜史记》核心游戏主控引擎 (V2: 高清DOM名牌层 + 电影开场卡 + 双人像素表情包)
   ========================================================================== */

window.GameEngine = (function () {
  const SAVE_KEY = 'ny_shiji_pixel_save_v2';

  const state = {
    started: false,
    chapterId: 'prologue',
    stepIdx: 0,
    currentSpeaker: null,
    currentPovId: 'wyq',
    completedChapters: new Set(),
    unlockedPhotos: new Set(),
    scene: {
      bg: 'subway',
      actors: [],
      saturation: 1,
      taxiNear: false,
      confetti: false,
      fireworks: false,
      shake: false,
      snakeSticker: false
    },
    typing: { fullText: '', shownLen: 0, timer: null, done: true },
    waitingChoice: false,
    wxQueue: null,
    wxIndex: 0,
    partyCount: 2,
    shutterCount: 0,
    foundHotspots: new Set(),
    fxList: [],
    actorBounce: {},
    poseTimer: 0,
    t: 0,
    lastFrame: 0
  };

  // Interactive tap lines for every character when poked on stage!
  const POKE_LINES = {
    yc: ['「绿色羽绒服？我觉得是灰绿…」', '「别用语音绑架我哈哈」', '「C\'est la vie.」', '「新年就该大步向前！」'],
    wyq: ['「M2快门声真的好大啊！」', '「拯救型人格熊熊燃烧！」', '「今年一定要上岸！！」'],
    xgjy: ['「我发誓它真的是绿色的！」', '「我方向感真没那么差吧…」', '「给你留了两块披萨哦！」'],
    xjy: ['「看我 iPhone 15 镜头比耶！」', '「主播你快一点系嘛！(长沙口音)」', '「我真不是故意在八王坟北下车的！」'],
    lz: ['「儿化音很重要儿！」', '「我和男神在网易云一起听呢♪」', '「我收藏了杨宸的公众号小作文！」'],
    dsk: ['「播子妈咪罩着你们！」', '「啤酒还稳稳揣在大衣兜里！」', '「杨！实！隆！！」'],
    myf: ['「让我们说谢谢蚂蚁飞奶奶！」', '「孩子你管我呢！(填验证码)」', '「我是无辜摇粒绒~」'],
    ljh: ['「别、别拿choker拴我南京锁///」', '「我不知道那块披萨是留给雨乔的啊…」', '「地铁开小火车社恐犯了…」'],
    lzx: ['「（广东人错愕）别乱说撞号！」', '「海南跨年真能在街上睡吗？」', '「我帮你盯着披萨呢！」'],
    ss: ['「姐姐真漂亮！！」', '「杨宸别走嘛~跟我们跨年！」', '「Happy New Year!!」'],
    wzr: ['「遗憾没穿胸前爱心镂空衣！」', '「我打到车啦！！(震耳欲聋)」', '「老板男生女生还能接多少？」'],
    boss: ['「你们已经迟到了！碎碎平安！」'],
    waitress: ['「谢谢…我已经对夸奖脱敏了🥰」']
  };

  // Interactive clickable hotspots per scene (with coordinates on 300x360 canvas)
  const SCENE_HOTSPOTS = {
    subway: [
      { id: 'sub_win', x: 150, y: 102, msg: '🚆 地铁飞驰！虽然错过了内场票，但还是要碰碰运气！', fx: 'spark' },
      { id: 'sub_strap', x: 98, y: 62, msg: '💡 摇晃的车厢里，突然冒出骚扰 yc 的念头！', fx: 'spark' }
    ],
    street798: [
      { id: '798_sign', x: 195, y: 104, msg: '❄️ 2°C 的北京寒风，感觉 798 有整个北京那么大！', fx: 'spark' },
      { id: '798_lamp', x: 120, y: 118, msg: '💡 橘黄色路灯下，两个人为了留住谁拼了命狂奔！', fx: 'heat' }
    ],
    bench751: [
      { id: '751_sign', x: 195, y: 104, msg: '☕ 751街角咖啡店外场长凳，遗落街头的低落人类拾取点！', fx: 'spark' },
      { id: '751_taxi', x: 42, y: 276, msg: '🚕 网约车喇叭“嘀嘀！”——快让 yc 取消订单！', fx: 'spark', sfx: 'hit' }
    ],
    luckin: [
      { id: 'luckin_sign', x: 73, y: 112, msg: '☕ 捧着当天最后一杯瑞幸咖啡被下班赶出来了！', fx: 'heat' },
      { id: 'book_sign', x: 225, y: 112, msg: '📚 书店法则：进来左翻翻右看看，立刻显得略有文化！', fx: 'spark' }
    ],
    heytea: [
      { id: 'heytea_dog', x: 34, y: 292, msg: '🐶 汪汪♥！和小夏尖叫着冲过马路疯狂撸狗！', fx: 'spark', sfx: 'star' },
      { id: 'heytea_sign', x: 73, y: 112, msg: '🧋 电信无信号苹果变板砖，全靠中国移动安卓机在喜茶会师！', fx: 'spark' }
    ],
    market751: [
      { id: 'm751_sun', x: 150, y: 142, msg: '🔥 小太阳暖爆了！11个人22只手烤到发烫，广角仰拍！', fx: 'heat', sfx: 'star' },
      { id: 'm751_gr', x: 225, y: 112, msg: '🎵 GR展馆开业！一群摄影生坐沙发当自己家听 BigBang！', fx: 'spark' }
    ],
    taxi: [
      { id: 'taxi_wheel', x: 66, y: 154, msg: '🚕 司机大哥的手默默捏紧了方向盘……', fx: 'spark', sfx: 'hit' },
      { id: 'taxi_snake', x: 251, y: 49, msg: '🐍 2025 蛇年红色窗花！新年快乐！', fx: 'firework', sfx: 'star' }
    ],
    convenience711: [
      { id: '711_juice', x: 147, y: 124, msg: '🥕 9块钱“上岸”胡萝卜混合果汁！艺考生最迷信这个！', fx: 'spark', sfx: 'success' }
    ],
    bar_rooftop: [
      { id: 'bar_pizza', x: 149, y: 266, msg: '🍕 热气在飘，香肠片在飘…可惜我是肠胃炎蠢蛋！', fx: 'heat' },
      { id: 'bar_sun', x: 252, y: 148, msg: '🔥 天台呼呼吹冷风，还好小太阳烤得心里暖暖的！', fx: 'heat' },
      { id: 'bar_sky', x: 150, y: 58, msg: '🎆 点击天台夜空任意处，可以亲手燃放2025像素烟花！', fx: 'firework', sfx: 'newYear' }
    ],
    bus_stop: [
      { id: 'stop_sign', x: 254, y: 130, msg: '🚌 滴滴排队200+！夜班公交是今晚最后的诺亚方舟！', fx: 'spark' }
    ],
    bus_inside: [
      { id: 'bus_banner', x: 150, y: 36, msg: '★ 平安回家 ★ 全车人都在背对背拥抱！', fx: 'spark', sfx: 'star' },
      { id: 'bus_pole', x: 68, y: 140, msg: '📷 七八只横七竖八抓栏杆的手，M2快门咔擦记录！', fx: 'spark', sfx: 'camera' }
    ],
    wandong_stars: [
      { id: 'star_dorm', x: 30, y: 252, msg: '🪟 万东海鸥宿舍亮着一盏灯——@王梓诚 你睡了吗哈哈！', fx: 'spark' },
      { id: 'star_tripod', x: 150, y: 254, msg: '📷 35mm微单拧上转接环架三脚架…拍完发现还是手机夜景香！', fx: 'spark', sfx: 'camera' },
      { id: 'star_moon', x: 236, y: 46, msg: '🌠 点击凌晨清澈夜空任意处，可以召唤万东许愿流星！', fx: 'shooting_star', sfx: 'star' }
    ]
  };

  const $ = (id) => document.getElementById(id);

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        chapterId: state.chapterId,
        stepIdx: state.stepIdx,
        completedChapters: Array.from(state.completedChapters),
        unlockedPhotos: Array.from(state.unlockedPhotos),
        partyCount: state.partyCount
      }));
    } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function showToast(icon, title, desc) {
    const box = $('toast-box');
    $('toast-icon').textContent = icon;
    $('toast-title').textContent = title;
    $('toast-desc').textContent = desc;
    box.classList.remove('hidden');
    clearTimeout(box._t);
    box._t = setTimeout(() => box.classList.add('hidden'), 2800);
  }

  function showChapterCard(chapterId) {
    const ch = window.GameData.CHAPTERS.find((c) => c.id === chapterId);
    if (!ch) return;
    const card = $('chapter-card');
    $('cc-num').textContent = ch.num;
    $('cc-title').textContent = ch.title;
    $('cc-sub').textContent = ch.sub;
    card.classList.remove('hidden');
    // Restart animation cleanly
    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = '';
    clearTimeout(card._t);
    card._t = setTimeout(() => card.classList.add('hidden'), 2050);
  }

  function unlockPhoto(photoId) {
    if (!photoId || state.unlockedPhotos.has(photoId)) return;
    state.unlockedPhotos.add(photoId);
    $('hud-photos').textContent = state.unlockedPhotos.size;
    const info = window.GameData.POLAROIDS.find((p) => p.id === photoId);
    window.RetroAudio.sfx.camera();
    if (info) showToast('📷', `获得史记拍立得：${info.title}`, info.desc);
    saveProgress();
  }

  function setMood(val) {
    const wrap = $('mood-bar-wrap');
    if (val === null || val === undefined) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    $('mood-val').textContent = `${val}%`;
    $('mood-fill').style.width = `${val}%`;
  }

  function setPov(pov) {
    const el = $('pov-banner');
    if (!pov) {
      el.classList.add('hidden');
      return;
    }
    $('pov-icon').textContent = pov.icon || '🎬';
    $('pov-text').textContent = pov.text;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 3600);
  }

  function updateHud() {
    $('hud-party').textContent = `${state.partyCount}/11`;
    $('hud-photos').textContent = state.unlockedPhotos.size;
  }

  function stageToScreen(x, y) {
    const canvas = $('game-canvas');
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return { sx: 0, sy: 0, cw: 0, ch: 0, scale: 1, offX: 0, offY: 0 };
    const scale = Math.max(cw / canvas.width, ch / canvas.height);
    const offX = (cw - canvas.width * scale) / 2;
    const offY = (ch - canvas.height * scale) / 2;
    return { sx: offX + x * scale, sy: offY + y * scale, cw, ch, scale, offX, offY };
  }

  function spawnStageBubble(x, y, text, isHotspot = false) {
    const layer = $('bubbles-layer');
    if (!layer) return;
    const pos = stageToScreen(x, y);
    if (!pos.cw) return;
    const el = document.createElement('div');
    el.className = 'stage-bubble' + (isHotspot ? ' hotspot-bubble' : '');
    el.textContent = text;
    el.style.left = `${Math.max(82, Math.min(pos.cw - 82, pos.sx))}px`;
    el.style.top = `${Math.max(46, Math.min(pos.ch - 36, pos.sy))}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2250);
  }

  function spawnFX(kind, x, y, color) {
    const maxLife = kind === 'firework' ? 0.95 : (kind === 'shooting_star' ? 0.75 : 0.55);
    state.fxList.push({ kind, x, y, life: maxLife, maxLife, color, seed: Math.random() * 6 });
  }

  function getActiveHotspots() {
    const list = SCENE_HOTSPOTS[state.scene.bg] || [];
    return list
      .filter((h) => !(h.id === 'taxi_snake' && !state.scene.snakeSticker))
      .filter((h) => !(h.id === '751_taxi' && !state.scene.taxiNear))
      .map((h) => ({ ...h, found: state.foundHotspots.has(h.id) }));
  }

  function triggerShutter() {
    if (!state.started || window.MiniGames.isActive()) return;
    state.shutterCount++;
    state.poseTimer = 1.6;
    window.RetroAudio.sfx.camera();
    const fl = $('camera-flash');
    fl.classList.remove('hidden');
    fl.style.animation = 'none';
    void fl.offsetWidth;
    fl.style.animation = '';
    setTimeout(() => fl.classList.add('hidden'), 400);

    // Everyone poses happily!
    state.scene.actors.forEach((a) => {
      state.actorBounce[a.id] = 0.45;
      spawnFX('spark', a.x, a.y - 36, '#ffe066');
    });
    const quips = [
      'M2 快门声实在太大啦！全员瞬间比耶！',
      '咔擦！定格2024→2025跨年夜独家底片！',
      '一生要强的摄影生绝不放过任何合影机会！'
    ];
    showToast('📷', `M2 抓拍成功 (#${state.shutterCount})`, quips[state.shutterCount % quips.length]);
  }

  function handleStageInteraction(mx, my) {
    // 1. Check character sprite hit first (poke any character!)
    for (let i = state.scene.actors.length - 1; i >= 0; i--) {
      const a = state.scene.actors[i];
      const hitH = 44 * (a.scale || 2) * 0.55;
      if (Math.abs(mx - a.x) < 28 && my > a.y - hitH - 18 && my < a.y + 12) {
        state.actorBounce[a.id] = 0.42;
        const lines = POKE_LINES[a.id] || ['「新年快乐！」'];
        const line = lines[Math.floor(Math.random() * lines.length)];
        a.emote = a.id === 'ljh' ? 'blush' : (a.id === 'lzx' ? 'shock' : 'happy');
        window.RetroAudio.sfx.blip();
        spawnFX('spark', a.x, a.y - 44, '#62e6eb');
        spawnStageBubble(a.x, a.y - 58, line, false);
        $('stage-tip').classList.add('hidden');
        return;
      }
    }

    // 2. Check scene hotspots
    const hotspots = getActiveHotspots();
    for (const h of hotspots) {
      if (Math.hypot(mx - h.x, my - h.y) < 34) {
        state.foundHotspots.add(h.id);
        window.RetroAudio.sfx[h.sfx || 'click']();
        spawnFX(h.fx || 'spark', h.x, h.y);
        spawnStageBubble(h.x, h.y - 10, h.msg, true);
        $('stage-tip').classList.add('hidden');
        return;
      }
    }

    // 3. Special sky interactions: fireworks at Gulou rooftop, shooting stars at Wandong!
    if (state.scene.bg === 'bar_rooftop' && my < 135) {
      window.RetroAudio.sfx.star();
      spawnFX('firework', mx, my);
      $('stage-tip').classList.add('hidden');
      return;
    }
    if (state.scene.bg === 'wandong_stars' && my < 220) {
      window.RetroAudio.sfx.star();
      spawnFX('shooting_star', mx, my);
      $('stage-tip').classList.add('hidden');
      return;
    }

    // 4. Tactile sparkle anywhere on stage
    window.RetroAudio.sfx.click();
    spawnFX('spark', mx, my, '#ffe066');
  }

  // Render crisp DOM nameplates aligned to actor positions on the 300x360 canvas
  function syncNameplates() {
    const layer = $('nameplates-layer');
    if (!layer) return;
    const hideStageUI = !state.started || window.MiniGames.isActive() || !$('wechat-overlay').classList.contains('hidden');
    $('btn-shutter').classList.toggle('hidden', hideStageUI);
    if (hideStageUI) {
      layer.innerHTML = '';
      $('stage-tip').classList.add('hidden');
      return;
    }
    const canvas = $('game-canvas');
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return;

    const srcW = canvas.width;
    const srcH = canvas.height;
    const scale = Math.max(cw / srcW, ch / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const offX = (cw - drawW) / 2;
    const offY = (ch - drawH) / 2;

    layer.innerHTML = '';
    state.scene.actors.forEach((a) => {
      const charInfo = window.GameData.CHARACTERS[a.id];
      const name = a.id === 'wyq'
        ? '我'
        : (charInfo ? charInfo.name : (a.id === 'boss' ? '老外老板' : (a.id === 'waitress' ? '哪吒头姐姐' : '')));
      if (!name) return;
      const sx = offX + a.x * scale;
      const sy = offY + (a.y + 4) * scale;
      const tag = document.createElement('div');
      tag.className = 'actor-tag' + (state.currentSpeaker === a.id ? ' speaking' : '');
      tag.textContent = name;
      tag.style.left = `${Math.max(28, Math.min(cw - 28, sx))}px`;
      tag.style.top = `${Math.max(12, Math.min(ch - 22, sy))}px`;
      layer.appendChild(tag);
    });
  }

  // -------------------------------------------------------------------------
  // STORY EXECUTION
  // -------------------------------------------------------------------------
  function startChapter(chapterId, stepIdx = 0) {
    window.RetroAudio.unlock();
    state.started = true;
    state.chapterId = chapterId;
    state.stepIdx = stepIdx;
    state.currentSpeaker = null;
    $('screen-title').classList.add('hidden');
    $('modal-chapters').classList.add('hidden');
    $('screen-ending').classList.add('hidden');
    $('hud').classList.remove('hidden');
    $('dialogue-panel').classList.remove('hidden');
    $('wechat-overlay').classList.add('hidden');
    setMood(null);
    updateHud();
    if (stepIdx === 0) {
      showChapterCard(chapterId);
      if (state.foundHotspots.size === 0) {
        $('stage-tip').classList.remove('hidden');
      }
    }
    runStep();
  }

  function runStep() {
    const script = window.GameData.SCRIPTS[state.chapterId];
    if (!script || state.stepIdx >= script.length) return;
    saveProgress();
    const step = script[state.stepIdx];

    if (step.type === 'scene') {
      state.scene.bg = step.bg || state.scene.bg;
      state.scene.actors = step.actors || [];
      state.scene.saturation = step.saturation !== undefined ? step.saturation : 1;
      state.scene.taxiNear = !!step.taxiNear;
      state.scene.confetti = !!step.confetti;
      state.scene.fireworks = !!step.fireworks;
      state.scene.shake = !!step.shake;
      state.scene.snakeSticker = !!step.snakeSticker;
      if (step.bgm) window.RetroAudio.playBgm(step.bgm);
      if (step.time) $('hud-time').textContent = step.time;
      if (step.loc) $('hud-loc').textContent = step.loc;
      if (step.party !== undefined) {
        state.partyCount = step.party;
        updateHud();
      }
      if (step.mood !== undefined) setMood(step.mood);
      if (step.povId) state.currentPovId = step.povId;
      if (step.pov) setPov(step.pov);
      syncNameplates();
      state.stepIdx++;
      runStep();
      return;
    }

    if (step.type === 'say' || step.type === 'nar') {
      state.currentSpeaker = step.type === 'nar' ? null : step.who;
      if (step.photo) unlockPhoto(step.photo);
      if (step.sfx && window.RetroAudio.sfx[step.sfx]) window.RetroAudio.sfx[step.sfx]();
      showDialogue(step);
      syncNameplates();
      return;
    }

    if (step.type === 'wechat') {
      state.currentSpeaker = null;
      openWeChat(step);
      syncNameplates();
      return;
    }

    if (step.type === 'minigame') {
      setPov(null);
      state.currentSpeaker = null;
      $('chapter-card').classList.add('hidden');
      $('dialogue-panel').classList.add('hidden');
      syncNameplates();
      window.MiniGames.start(step.game, (summaryMsg) => {
        $('dialogue-panel').classList.remove('hidden');
        if (summaryMsg) showToast('🎉', '事件达成！', summaryMsg);
        state.stepIdx++;
        runStep();
      });
      return;
    }

    if (step.type === 'goto') {
      state.completedChapters.add(state.chapterId);
      saveProgress();
      startChapter(step.chapter, 0);
      return;
    }

    if (step.type === 'ending') {
      state.completedChapters.add(state.chapterId);
      saveProgress();
      openEnding();
      return;
    }
  }

  // -------------------------------------------------------------------------
  // GALGAME DIALOGUE & PURE FIRST-PERSON NARRATION (YOU = 王雨乔)
  // -------------------------------------------------------------------------
  function showDialogue(step) {
    const panel = $('dialogue-panel');
    panel.classList.remove('hidden');
    const isNar = step.type === 'nar';
    const isRecount = !!step.recount;
    panel.classList.toggle('mode-narration', isNar);
    panel.classList.toggle('mode-recount', isRecount);

    if (!isNar) {
      const portraitId = step.who;
      const c = window.GameData.CHARACTERS[step.who];
      const speakerName = step.who === 'wyq'
        ? '我'
        : (c ? c.name : ({
            boss: '鼓楼酒吧老外老板',
            waitress: '哪吒头服务员姐姐',
            customer: '旁桌热心顾客'
          }[step.who] || '路人'));
      const aliasText = step.recount
        ? `📻 ${step.recount}`
        : (step.who === 'wyq' ? '王雨乔' : (c ? c.aliases.slice(0, 2).join(' · ') : '跨年夜NPC'));

      $('dlg-speaker').textContent = speakerName;
      $('dlg-alias').textContent = aliasText;
      window.PixelArt.drawPortrait($('portrait-canvas'), portraitId === 'customer' ? 'dsk' : portraitId, {
        grayscale: step.grayscale,
        emote: step.emote
      });

      if (step.emote) {
        const act = state.scene.actors.find((a) => a.id === step.who);
        if (act) act.emote = step.emote;
      }
    }

    clearInterval(state.typing.timer);
    state.typing.fullText = isNar ? step.text : `「${step.text}」`;
    state.typing.shownLen = 0;
    state.typing.done = false;
    state.waitingChoice = false;
    $('dlg-text').textContent = '';
    $('dlg-choices').innerHTML = '';
    $('dlg-choices').classList.add('hidden');
    $('dlg-next-hint').classList.add('hidden');

    state.typing.timer = setInterval(() => {
      state.typing.shownLen += 2;
      if (state.typing.shownLen >= state.typing.fullText.length) {
        finishTyping(step);
      } else {
        $('dlg-text').textContent = state.typing.fullText.slice(0, state.typing.shownLen);
        if (state.typing.shownLen % 6 === 0) window.RetroAudio.sfx.blip();
      }
    }, 24);
  }

  function finishTyping(step) {
    clearInterval(state.typing.timer);
    state.typing.done = true;
    $('dlg-text').textContent = state.typing.fullText;

    if (step && step.choices && step.choices.length > 0 && !step._choicePicked) {
      state.waitingChoice = true;
      const box = $('dlg-choices');
      box.innerHTML = '';
      box.classList.remove('hidden');
      $('dlg-next-hint').classList.add('hidden');
      step.choices.forEach((ch) => {
        const b = document.createElement('button');
        b.className = 'px-btn full';
        b.textContent = ch.label;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          window.RetroAudio.sfx.click();
          state.waitingChoice = false;
          box.classList.add('hidden');
          if (ch.reply) {
            const isReplyNar = !ch.replyWho;
            $('dialogue-panel').classList.toggle('mode-narration', isReplyNar);
            $('dialogue-panel').classList.remove('mode-recount');
            if (ch.replyWho) {
              const rc = window.GameData.CHARACTERS[ch.replyWho];
              $('dlg-speaker').textContent = ch.replyWho === 'wyq' ? '我' : (rc ? rc.name : ch.replyWho);
              $('dlg-alias').textContent = ch.replyWho === 'wyq' ? '王雨乔' : (rc ? rc.aliases.slice(0, 2).join(' · ') : '');
              window.PixelArt.drawPortrait($('portrait-canvas'), ch.replyWho);
              state.currentSpeaker = ch.replyWho;
              syncNameplates();
              state.typing.fullText = `「${ch.reply}」`;
            } else {
              state.currentSpeaker = null;
              syncNameplates();
              state.typing.fullText = ch.reply;
            }
            $('dlg-text').textContent = state.typing.fullText;
            $('dlg-next-hint').classList.remove('hidden');
            step._choicePicked = true;
          } else {
            advanceDialogue();
          }
        });
        box.appendChild(b);
      });
    } else {
      $('dlg-next-hint').classList.remove('hidden');
    }
  }

  function advanceDialogue() {
    if (window.MiniGames.isActive()) return;
    if (!$('wechat-overlay').classList.contains('hidden')) return;
    const script = window.GameData.SCRIPTS[state.chapterId];
    const step = script && script[state.stepIdx];
    if (!step || (step.type !== 'say' && step.type !== 'nar')) return;

    if (!state.typing.done) {
      finishTyping(step);
      return;
    }
    if (state.waitingChoice) return;

    window.RetroAudio.sfx.click();
    delete step._choicePicked;
    state.stepIdx++;
    runStep();
  }

  // -------------------------------------------------------------------------
  // WECHAT SIMULATOR (With Pixel Dual-Portrait Meme Card!)
  // -------------------------------------------------------------------------
  function openWeChat(step) {
    $('dialogue-panel').classList.add('hidden');
    $('wechat-overlay').classList.remove('hidden');
    $('wx-title').textContent = step.title;
    $('wx-signal').textContent = step.signal || '中国移动 5G';
    $('wx-messages').innerHTML = '';
    state.wxQueue = step;
    state.wxIndex = 0;
    pushNextWeChat();
  }

  function pushNextWeChat() {
    const step = state.wxQueue;
    if (!step) return;
    if (state.wxIndex >= step.messages.length) {
      $('wechat-overlay').classList.add('hidden');
      $('dialogue-panel').classList.remove('hidden');
      if (step.photo) unlockPhoto(step.photo);
      state.wxQueue = null;
      state.stepIdx++;
      runStep();
      return;
    }

    const msg = step.messages[state.wxIndex++];
    const list = $('wx-messages');
    window.RetroAudio.sfx.wechat();

    if (msg.side === 'sys') {
      const div = document.createElement('div');
      div.className = 'wx-system';
      div.textContent = msg.text;
      list.appendChild(div);
    } else if (msg.side === 'poll') {
      const div = document.createElement('div');
      div.className = 'wx-poll';
      div.innerHTML = `<div style="color:#ffe066;font-weight:900;margin-bottom:4px;">📋 群接龙：陪杨宸在海鸥打地铺</div>` +
        msg.lines.map((l) => `<div>${l}</div>`).join('');
      list.appendChild(div);
    } else {
      const row = document.createElement('div');
      row.className = 'wx-msg ' + (msg.side === 'me' ? 'me' : 'other');

      const av = document.createElement('canvas');
      av.className = 'wx-avatar';
      av.width = 40;
      av.height = 40;
      window.PixelArt.drawPortrait(av, msg.avatar || (msg.side === 'me' ? 'wyq' : 'yc'));

      const bw = document.createElement('div');
      bw.className = 'wx-bubble-wrap';
      bw.innerHTML = `<div class="wx-sender">${msg.sender}</div>`;
      const bub = document.createElement('div');
      bub.className = 'wx-bubble';

      if (msg.meme) {
        const memeBox = document.createElement('div');
        memeBox.className = 'wx-meme';
        const pair = document.createElement('div');
        pair.className = 'wx-meme-pair';
        const c1 = document.createElement('canvas'); c1.width = 44; c1.height = 44;
        const c2 = document.createElement('canvas'); c2.width = 44; c2.height = 44;
        window.PixelArt.drawPortrait(c1, 'xgjy');
        window.PixelArt.drawPortrait(c2, 'wyq');
        pair.appendChild(c1);
        pair.appendChild(c2);
        memeBox.appendChild(pair);
        const tag = document.createElement('div');
        tag.className = 'wx-meme-tag';
        tag.textContent = msg.meme;
        memeBox.appendChild(tag);
        bub.appendChild(memeBox);
        if (msg.text) {
          const tdiv = document.createElement('div');
          tdiv.style.marginTop = '6px';
          tdiv.textContent = msg.text;
          bub.appendChild(tdiv);
        }
      } else {
        bub.textContent = msg.text;
      }
      bw.appendChild(bub);
      row.appendChild(av);
      row.appendChild(bw);
      list.appendChild(row);
    }

    list.scrollTop = list.scrollHeight;
    $('wx-next-btn').textContent = state.wxIndex >= step.messages.length ? '收起手机，继续剧情 ▸' : `下一条消息 (${state.wxIndex}/${step.messages.length}) ▸`;
  }

  // -------------------------------------------------------------------------
  // CHAPTERS & ENDING
  // -------------------------------------------------------------------------
  function renderChapters() {
    const list = $('chapter-list');
    list.innerHTML = '';
    window.GameData.CHAPTERS.forEach((ch) => {
      const done = state.completedChapters.has(ch.id);
      const btn = document.createElement('button');
      btn.className = 'chapter-item' + (done ? ' done' : '');
      btn.innerHTML = `
        <div>
          <div class="ch-num">${ch.num} ${done ? '✓ 已通关' : ''}</div>
          <div class="ch-title">${ch.title}</div>
          <div class="ch-sub">${ch.sub}</div>
        </div>
        <span style="color:#ffe066;font-weight:900;">▶</span>
      `;
      btn.addEventListener('click', () => {
        window.RetroAudio.sfx.click();
        startChapter(ch.id, 0);
      });
      list.appendChild(btn);
    });
  }

  function openEnding() {
    $('dialogue-panel').classList.add('hidden');
    $('screen-ending').classList.remove('hidden');
    syncNameplates();
    window.RetroAudio.sfx.newYear();
    const photoCount = state.unlockedPhotos.size;
    const totalPhotos = window.GameData.POLAROIDS.length;
    $('ending-stats').innerHTML = `
      <div class="stat-box"><div class="stat-num">11 / 11</div><div class="stat-lbl">集结跨年伙伴</div></div>
      <div class="stat-box"><div class="stat-num">${photoCount} / ${totalPhotos}</div><div class="stat-lbl">收集史记拍立得</div></div>
      <div class="stat-box"><div class="stat-num">${state.foundHotspots.size}</div><div class="stat-lbl">发掘场景交互彩蛋</div></div>
      <div class="stat-box"><div class="stat-num">${state.shutterCount} 张</div><div class="stat-lbl">M2 微单随手抓拍</div></div>
    `;
    $('ending-rank').textContent = photoCount >= 10
      ? '🏆 称号：鸟倍大首席史官 · 王八坟东守护神'
      : '🌟 称号：拯救灰姑娘的 05 后摄影生';
  }

  // -------------------------------------------------------------------------
  // ANIMATION LOOP
  // -------------------------------------------------------------------------
  function loop(ts) {
    const dt = state.lastFrame ? Math.min(0.05, (ts - state.lastFrame) / 1000) : 0.016;
    state.lastFrame = ts;
    state.t += dt;

    if (!$('screen-title').classList.contains('hidden')) {
      const tc = $('title-canvas');
      window.PixelArt.drawScene(tc.getContext('2d'), 'title', state.t);
    }

    if (state.started) {
      const gc = $('game-canvas');
      const ctx = gc.getContext('2d');
      // Update bounce & interactive FX timers
      if (state.poseTimer > 0) state.poseTimer -= dt;
      Object.keys(state.actorBounce).forEach((k) => {
        state.actorBounce[k] = Math.max(0, state.actorBounce[k] - dt);
      });
      state.fxList.forEach((fx) => { fx.life -= dt; });
      state.fxList = state.fxList.filter((fx) => fx.life > 0);

      if (window.MiniGames.isActive()) {
        window.MiniGames.update(dt);
        window.MiniGames.draw(ctx, state.t);
      } else {
        window.PixelArt.drawScene(ctx, state.scene.bg, state.t, state.scene);
        state.scene.actors.forEach((a, idx) => {
          const b = state.actorBounce[a.id] || 0;
          const jumpY = b > 0 ? Math.sin((b / 0.45) * Math.PI) * 14 : 0;
          window.PixelArt.drawCharacter(ctx, a.id, a.x, a.y - jumpY, {
            scale: a.scale || 2,
            flip: a.flip,
            walk: state.t * 2.2 + idx * 1.3,
            emote: state.poseTimer > 0 ? 'happy' : a.emote,
            crouch: a.crouch,
            grayscale: a.grayscale,
            mask: a.mask
          });
        });
        window.PixelArt.drawInteractiveFX(ctx, state.t, getActiveHotspots(), state.fxList);
      }
    }

    requestAnimationFrame(loop);
  }

  function init() {
    const saved = loadProgress();
    if (saved) {
      (saved.completedChapters || []).forEach((c) => state.completedChapters.add(c));
      (saved.unlockedPhotos || []).forEach((p) => state.unlockedPhotos.add(p));
      $('btn-continue').classList.remove('hidden');
      $('btn-continue').addEventListener('click', () => {
        window.RetroAudio.sfx.click();
        state.partyCount = saved.partyCount || 2;
        startChapter(saved.chapterId || 'prologue', 0);
      });
    }

    $('btn-start').addEventListener('click', () => {
      window.RetroAudio.unlock();
      window.RetroAudio.sfx.click();
      startChapter('prologue', 0);
    });
    $('btn-title-chapters').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      renderChapters();
      $('modal-chapters').classList.remove('hidden');
    });
    $('btn-title-codex').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      window.CodexUI.openCodex('graph');
    });
    $('btn-chapters').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      renderChapters();
      $('modal-chapters').classList.remove('hidden');
    });
    $('btn-codex').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      window.CodexUI.openCodex('graph');
    });
    $('btn-album').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      window.CodexUI.renderAlbum(state.unlockedPhotos);
      $('modal-album').classList.remove('hidden');
    });
    $('btn-audio').addEventListener('click', () => {
      const on = window.RetroAudio.toggle();
      $('btn-audio').textContent = on ? '🔊' : '🔇';
    });

    $('dialogue-panel').addEventListener('click', advanceDialogue);
    $('wx-next-btn').addEventListener('click', pushNextWeChat);
    $('btn-shutter').addEventListener('click', (e) => {
      e.stopPropagation();
      triggerShutter();
    });

    $('game-canvas').addEventListener('click', (e) => {
      const rect = e.target.getBoundingClientRect();
      const scale = Math.max(rect.width / e.target.width, rect.height / e.target.height);
      const offX = (rect.width - e.target.width * scale) / 2;
      const offY = (rect.height - e.target.height * scale) / 2;
      const mx = (e.clientX - rect.left - offX) / scale;
      const my = (e.clientY - rect.top - offY) / scale;
      if (window.MiniGames.isActive()) {
        window.MiniGames.handleCanvasTap(mx, my);
      } else if (state.started) {
        handleStageInteraction(mx, my);
      }
    });

    document.querySelectorAll('.close-modal').forEach((b) => {
      b.addEventListener('click', () => {
        window.RetroAudio.sfx.click();
        $(b.dataset.close).classList.add('hidden');
      });
    });
    document.querySelectorAll('#modal-codex .tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        window.RetroAudio.sfx.click();
        window.CodexUI.switchTab(b.dataset.tab);
      });
    });

    $('btn-back-title').addEventListener('click', () => {
      window.RetroAudio.sfx.click();
      window.RetroAudio.stopBgm();
      $('modal-chapters').classList.add('hidden');
      $('hud').classList.add('hidden');
      $('dialogue-panel').classList.add('hidden');
      $('nameplates-layer').innerHTML = '';
      $('bubbles-layer').innerHTML = '';
      $('btn-shutter').classList.add('hidden');
      $('stage-tip').classList.add('hidden');
      setMood(null);
      $('screen-title').classList.remove('hidden');
    });

    $('btn-reset-save').addEventListener('click', () => {
      localStorage.removeItem(SAVE_KEY);
      state.completedChapters.clear();
      state.unlockedPhotos.clear();
      updateHud();
      renderChapters();
      showToast('🗑️', '存档已清除', '可以重新体验完整的跨年夜史记！');
    });

    $('btn-end-codex').addEventListener('click', () => window.CodexUI.openCodex('graph'));
    $('btn-end-album').addEventListener('click', () => {
      window.CodexUI.renderAlbum(state.unlockedPhotos);
      $('modal-album').classList.remove('hidden');
    });
    $('btn-end-replay').addEventListener('click', () => {
      $('screen-ending').classList.add('hidden');
      renderChapters();
      $('modal-chapters').classList.remove('hidden');
    });

    window.addEventListener('resize', syncNameplates);
    window.addEventListener('keydown', (e) => {
      if (window.MiniGames.isActive()) {
        window.MiniGames.handleKey(e.key);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (!$('wechat-overlay').classList.contains('hidden')) pushNextWeChat();
        else if (state.started) advanceDialogue();
      }
    });

    requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', init);

  return { startChapter, setMood };
})();
