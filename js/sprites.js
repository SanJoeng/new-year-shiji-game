/* ==========================================================================
   Enhanced 16-Bit Indie Pixel Art Renderer for 《跨年夜史记》
   Inspired by Eastward / A Space for the Unbound / Coffee Talk
   Stage logical resolution: 300 x 360 (crisp pixel grid + warm lighting)
   ========================================================================== */

window.PixelArt = (function () {
  const CHAR_STYLES = {
    yc: {
      skin: '#f6d4bc', skinShade: '#dcb096', hair: '#201e29', hairHi: '#3d394f',
      hairStyle: 'tall_messy', glasses: 'round',
      coat: '#8c9c6b', coatHi: '#a7b884', coatShade: '#5d6b43', // 著名色盲之争“绿色羽绒服”
      inner: '#e8e4d8', pants: '#232736', shoes: '#d8dce8',
      tall: true, maskColor: '#f5f7fc', prop: 'dslr'
    },
    wyq: {
      skin: '#fae0ca', skinShade: '#dfb99e', hair: '#1d1b26', hairHi: '#38344a',
      hairStyle: 'bob', hat: 'beret',
      coat: '#282c3d', coatHi: '#3b4159', coatShade: '#171a26',
      inner: '#d94862', choker: true, pants: '#191c26', shoes: '#2c3040', prop: 'm2'
    },
    xgjy: {
      skin: '#f8dac3', skinShade: '#dbb499', hair: '#26202b', hairHi: '#42384a',
      hairStyle: 'medium', glasses: 'tortoise',
      coat: '#346db8', coatHi: '#528cd9', coatShade: '#20487d',
      inner: '#eef3ff', pants: '#222638', shoes: '#e2e6f0'
    },
    xjy: {
      skin: '#fbe2cd', skinShade: '#e0ba9f', hair: '#2c2226', hairHi: '#4d3b42',
      hairStyle: 'long', hat: 'fluffy', scarf: '#c42b38', scarfShade: '#8c1b25',
      coat: '#cfa97a', coatHi: '#e6c395', coatShade: '#96744c',
      inner: '#fff6e8', pants: '#2e2a36', shoes: '#e8dfd3', prop: 'iphone'
    },
    lz: {
      skin: '#f9ddc6', skinShade: '#ddb79b', hair: '#24212e', hairHi: '#403b52',
      hairStyle: 'medium_wave', glasses: 'thin', headphones: true,
      coat: '#4f5a78', coatHi: '#6b789c', coatShade: '#323a52',
      inner: '#8de0a8', pants: '#232736', shoes: '#dfe5f2'
    },
    dsk: {
      skin: '#f2cba9', skinShade: '#d4a682', hair: '#1d1c24', hairHi: '#383647',
      hairStyle: 'short_spiky', glasses: 'thin',
      coat: '#32394f', coatHi: '#4a5370', coatShade: '#1c2030',
      inner: '#ffad42', pants: '#1a1e2b', shoes: '#363c52', tall: true, prop: 'beer'
    },
    myf: {
      skin: '#fbe2ce', skinShade: '#deb99e', hair: '#2b242d', hairHi: '#493d4d',
      hairStyle: 'long_fluffy',
      coat: '#262a38', coatHi: '#3b4054', coatShade: '#14161f', // 双胞胎黑羽绒服
      inner: '#f2e3c9', pants: '#1e212e', shoes: '#e8e2d5'
    },
    ljh: {
      skin: '#f5d2b6', skinShade: '#d6ae90', hair: '#201e2b', hairHi: '#3b374d',
      hairStyle: 'curly', glasses: 'thin',
      coat: '#262a38', coatHi: '#3b4054', coatShade: '#14161f', // 双胞胎黑羽绒服
      inner: '#d4d9e8', lockNecklace: true, pants: '#1a1c26', shoes: '#cfd6e6'
    },
    lzx: {
      skin: '#f6d6be', skinShade: '#d9b196', hair: '#262433', hairHi: '#444059',
      hairStyle: 'curtain',
      coat: '#4b5269', coatHi: '#656e8c', coatShade: '#2e3345',
      inner: '#dce3f5', collarUp: true, pants: '#222636', shoes: '#d9e0f0'
    },
    ss: {
      skin: '#f9dec9', skinShade: '#ddb79e', hair: '#2e232c', hairHi: '#4d3b49',
      hairStyle: 'ponytail',
      coat: '#865f82', coatHi: '#a67ca1', coatShade: '#593d57',
      inner: '#fce0ef', pants: '#242333', shoes: '#ebe4f0'
    },
    wzr: {
      skin: '#f7d9c4', skinShade: '#dab49c', hair: '#33263b', hairHi: '#554163',
      hairStyle: 'stylish', glasses: 'round',
      coat: '#3d3354', coatHi: '#564975', coatShade: '#241e33',
      inner: '#ff70a6', pants: '#1f1c2e', shoes: '#e0d6eb', prop: 'phone'
    },
    boss: {
      skin: '#f6cfb8', skinShade: '#d6a990', hair: '#c98842', hairHi: '#e6a965',
      hairStyle: 'short_spiky', coat: '#632c2c', coatHi: '#853f3f', coatShade: '#3d1919',
      inner: '#f2e8d5', pants: '#1e1f26', shoes: '#2e201b', beard: true
    },
    waitress: {
      skin: '#fce4d2', skinShade: '#e0bca4', hair: '#221b2e', hairHi: '#45365e',
      hairStyle: 'nezha', coat: '#29243b', coatHi: '#42395e', coatShade: '#161321',
      inner: '#ff5ea8', pants: '#1a1726', shoes: '#2c253b'
    }
  };

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Soft pixel-stepped warm light halo
  function drawHalo(ctx, x, y, r, colorStr) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, colorStr);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Detailed 16-bit outlined pixel character (approx 18x30 logical pixels at scale=1)
  function drawCharacter(ctx, id, x, y, opts = {}) {
    const s = CHAR_STYLES[id] || CHAR_STYLES.wyq;
    const scale = opts.scale || 2;
    const walk = opts.walk || 0;
    const crouch = opts.crouch ? 5 : 0;
    const bob = Math.round(Math.abs(Math.sin(walk)) * 1.2);
    const legShift = opts.still ? 0 : Math.round(Math.sin(walk) * 1.6);
    const hBonus = s.tall ? 2 : 0;
    const blink = Math.sin(walk * 0.45 + (id.charCodeAt(0) % 7)) > 0.96;

    ctx.save();
    if (opts.grayscale) {
      ctx.filter = 'grayscale(100%) brightness(0.84) contrast(1.05)';
    }
    ctx.translate(Math.round(x), Math.round(y));
    if (opts.flip) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    // Soft pixel ground shadow
    px(ctx, -7, -1, 14, 3, 'rgba(4,6,16,0.45)');
    px(ctx, -5, 1, 10, 1, 'rgba(4,6,16,0.28)');

    const bodyH = 10 + hBonus - Math.floor(crouch * 0.45);
    const bodyY = -6 - bodyH + Math.floor(crouch * 0.4) - bob;
    const headY = bodyY - 10;
    const OL = '#12101c'; // Crisp dark pixel outline!

    // Legs & sneakers (outlined)
    const lLegY = -7 + Math.min(0, legShift);
    const rLegY = -7 + Math.min(0, -legShift);
    px(ctx, -5, lLegY, 5, 7, OL);
    px(ctx, 0, rLegY, 5, 7, OL);
    px(ctx, -4, lLegY + 1, 3, 4, s.pants);
    px(ctx, 1, rLegY + 1, 3, 4, s.pants);
    px(ctx, -4, lLegY + 5, 3, 1, s.shoes || '#dfe4f2');
    px(ctx, 1, rLegY + 5, 3, 1, s.shoes || '#dfe4f2');

    // Coat outer silhouette (dark pixel outline)
    px(ctx, -8, bodyY - 1, 16, bodyH + 2, OL);
    // Main coat fill
    px(ctx, -7, bodyY, 14, bodyH, s.coat);
    // Coat shading & highlights (puffer quilt bands)
    px(ctx, -7, bodyY, 2, bodyH, s.coatShade);
    px(ctx, 5, bodyY, 2, bodyH, s.coatShade);
    px(ctx, -5, bodyY + 1, 3, 1, s.coatHi);
    px(ctx, -6, bodyY + 3, 12, 1, s.coatShade);
    if (bodyH > 7) px(ctx, -6, bodyY + 6, 12, 1, s.coatShade);
    // Inner shirt / zipper strip
    px(ctx, -1, bodyY, 2, bodyH, s.inner || '#eaeef8');
    px(ctx, 0, bodyY, 1, bodyH, 'rgba(0,0,0,0.18)');

    // Arms & hands
    px(ctx, -9, bodyY + 1, 2, 7, OL);
    px(ctx, 7, bodyY + 1, 2, 7, OL);
    px(ctx, -8, bodyY + 2, 2, 5, s.coatShade);
    px(ctx, 6, bodyY + 2, 2, 5, s.coatShade);
    px(ctx, -8, bodyY + 7, 2, 1, s.skin);
    px(ctx, 6, bodyY + 7, 2, 1, s.skin);

    // Accessories (Scarf / Choker / Nanjing Lock / Collar)
    if (s.scarf) {
      px(ctx, -6, bodyY - 1, 12, 3, s.scarf);
      px(ctx, -5, bodyY + 1, 10, 1, s.scarfShade);
      px(ctx, 2, bodyY + 2, 3, 5, s.scarf);
      px(ctx, 3, bodyY + 2, 1, 5, s.scarfShade);
    }
    if (s.choker) {
      px(ctx, -3, bodyY - 1, 6, 1, '#14121f');
      px(ctx, 0, bodyY - 1, 1, 1, '#f2f6ff');
    }
    if (s.lockNecklace) {
      px(ctx, -3, bodyY - 1, 6, 1, '#cfd8ea');
      px(ctx, -1, bodyY, 2, 2, '#ffd95e');
      px(ctx, 0, bodyY + 1, 1, 1, '#d99a2b');
    }
    if (s.collarUp) {
      px(ctx, -6, bodyY - 2, 12, 2, s.coatShade);
      px(ctx, -5, bodyY - 2, 10, 1, s.coatHi);
    }

    // Props
    if (s.prop === 'm2') {
      px(ctx, -3, bodyY + 3, 6, 4, OL);
      px(ctx, -2, bodyY + 4, 4, 2, '#2a2e3d');
      px(ctx, -1, bodyY + 4, 2, 2, '#6ce0ff');
    } else if (s.prop === 'dslr' && !opts.noProp) {
      px(ctx, 6, bodyY + 4, 6, 4, OL);
      px(ctx, 7, bodyY + 5, 4, 2, '#262936');
      px(ctx, 9, bodyY + 5, 2, 2, '#8ea4e8');
    } else if (s.prop === 'iphone') {
      px(ctx, 7, bodyY - 2, 3, 5, OL);
      px(ctx, 8, bodyY - 1, 1, 3, '#c8e4ff');
    } else if (s.prop === 'beer') {
      px(ctx, 3, bodyY + 4, 3, 4, OL);
      px(ctx, 4, bodyY + 5, 1, 2, '#6be585');
    } else if (s.prop === 'phone') {
      px(ctx, -9, bodyY + 3, 3, 4, OL);
      px(ctx, -8, bodyY + 4, 1, 2, '#ffd95e');
    }

    // Back long hair
    if (s.hairStyle === 'long' || s.hairStyle === 'long_fluffy' || s.hairStyle === 'medium_wave') {
      px(ctx, -7, headY + 2, 14, 10, OL);
      px(ctx, -6, headY + 3, 12, 8, s.hair);
    }

    // Head outline + skin + cheek shade
    px(ctx, -6, headY - 1, 12, 11, OL);
    px(ctx, -5, headY, 10, 9, s.skin);
    px(ctx, -5, headY + 7, 10, 2, s.skinShade);

    // Hair bangs & top silhouette
    px(ctx, -6, headY - 2, 12, 4, OL);
    px(ctx, -5, headY - 1, 10, 3, s.hair);
    px(ctx, -4, headY - 1, 5, 1, s.hairHi); // hair shine!
    px(ctx, -5, headY + 1, 2, 5, s.hair);
    px(ctx, 3, headY + 1, 2, 5, s.hair);
    if (s.hairStyle === 'curly') {
      px(ctx, -7, headY - 2, 14, 4, OL);
      px(ctx, -6, headY - 1, 12, 3, s.hair);
      px(ctx, -6, headY + 1, 2, 4, s.hair);
      px(ctx, 4, headY + 1, 2, 4, s.hair);
    } else if (s.hairStyle === 'tall_messy' || s.hairStyle === 'short_spiky') {
      px(ctx, -4, headY - 3, 3, 2, s.hair);
      px(ctx, 1, headY - 3, 3, 2, s.hair);
    } else if (s.hairStyle === 'curtain') {
      px(ctx, -5, headY + 1, 3, 3, s.hair);
      px(ctx, 2, headY + 1, 3, 3, s.hair);
    } else if (s.hairStyle === 'ponytail') {
      px(ctx, 5, headY + 1, 4, 7, OL);
      px(ctx, 5, headY + 2, 3, 5, s.hair);
    } else if (s.hairStyle === 'nezha') {
      px(ctx, -8, headY - 4, 4, 4, OL);
      px(ctx, 4, headY - 4, 4, 4, OL);
      px(ctx, -7, headY - 3, 2, 2, s.hair);
      px(ctx, 5, headY - 3, 2, 2, s.hair);
      px(ctx, -6, headY - 2, 1, 1, '#ff5ea8');
      px(ctx, 5, headY - 2, 1, 1, '#ff5ea8');
    }

    // Hats / Headphones
    if (s.hat === 'fluffy') {
      px(ctx, -7, headY - 5, 14, 6, OL);
      px(ctx, -6, headY - 4, 12, 4, '#f7eedc');
      px(ctx, -5, headY - 5, 10, 2, '#fffaf0');
      px(ctx, -1, headY - 4, 2, 2, '#5ca8ff'); // little blue emblem
    } else if (s.hat === 'beret') {
      px(ctx, -7, headY - 4, 13, 4, OL);
      px(ctx, -6, headY - 3, 11, 2, '#222638');
      px(ctx, -4, headY - 4, 7, 1, '#3b425e');
    }
    if (s.headphones) {
      px(ctx, -7, headY + 2, 2, 4, OL);
      px(ctx, 5, headY + 2, 2, 4, OL);
      px(ctx, -6, headY + 3, 1, 2, '#82e6a5');
      px(ctx, 5, headY + 3, 1, 2, '#82e6a5');
    }

    // Expressive eyes
    if (blink || opts.emote === 'happy') {
      px(ctx, -3, headY + 4, 2, 1, '#1b1826');
      px(ctx, 1, headY + 4, 2, 1, '#1b1826');
    } else {
      px(ctx, -3, headY + 3, 2, 2, '#1b1826');
      px(ctx, 1, headY + 3, 2, 2, '#1b1826');
      px(ctx, -3, headY + 3, 1, 1, '#ffffff'); // eye catchlight!
      px(ctx, 1, headY + 3, 1, 1, '#ffffff');
    }

    // Glasses with tiny lens gleam
    if (s.glasses === 'round' || s.glasses === 'tortoise' || s.glasses === 'thin') {
      const gc = s.glasses === 'tortoise' ? '#633920' : (s.glasses === 'round' ? '#2c3042' : '#7b8fb5');
      px(ctx, -4, headY + 2, 4, 1, gc);
      px(ctx, -4, headY + 5, 4, 1, gc);
      px(ctx, 0, headY + 2, 4, 1, gc);
      px(ctx, 0, headY + 5, 4, 1, gc);
      px(ctx, -4, headY + 3, 1, 2, gc);
      px(ctx, 3, headY + 3, 1, 2, gc);
    }

    // Subtle rosy cheeks / blush / tears / mask
    if (opts.emote === 'blush') {
      px(ctx, -4, headY + 5, 2, 2, '#ff6183');
      px(ctx, 2, headY + 5, 2, 2, '#ff6183');
    } else {
      px(ctx, -4, headY + 6, 1, 1, 'rgba(255,110,130,0.45)');
      px(ctx, 3, headY + 6, 1, 1, 'rgba(255,110,130,0.45)');
    }
    if (opts.emote === 'cry') {
      px(ctx, -3, headY + 5, 1, 3, '#7ce3ff');
      px(ctx, 2, headY + 5, 1, 3, '#7ce3ff');
    }
    if (opts.mask) {
      px(ctx, -4, headY + 5, 8, 4, s.maskColor || '#f2f5ff');
      px(ctx, -3, headY + 6, 6, 1, '#d7dfed');
    }
    if (s.beard) {
      px(ctx, -4, headY + 7, 8, 2, '#9c6330');
    }

    // Compact pixel emote icon (no clunky big box!)
    if (opts.emote) {
      const ey = headY - 9;
      const bounce = Math.round(Math.sin(walk * 2) * 1);
      if (opts.emote === 'heart') {
        px(ctx, -3, ey + bounce, 2, 2, '#ff5983');
        px(ctx, 1, ey + bounce, 2, 2, '#ff5983');
        px(ctx, -2, ey + 1 + bounce, 4, 2, '#ff5983');
        px(ctx, -1, ey + 3 + bounce, 2, 1, '#ff5983');
      } else if (opts.emote === 'sweat') {
        px(ctx, 5, headY - 1, 2, 3, '#6ce0ff');
        px(ctx, 5, headY, 1, 1, '#ffffff');
      } else if (opts.emote === 'music') {
        px(ctx, 4, ey + bounce, 2, 4, '#6be585');
        px(ctx, 6, ey + bounce, 2, 1, '#6be585');
        px(ctx, 3, ey + 3 + bounce, 2, 2, '#6be585');
      } else if (opts.emote === 'shock' || opts.emote === 'question') {
        const col = opts.emote === 'shock' ? '#ffd95e' : '#5ce1e6';
        px(ctx, -1, ey - 1 + bounce, 2, 4, col);
        px(ctx, -1, ey + 4 + bounce, 2, 1, col);
      } else if (opts.emote === 'angry') {
        px(ctx, 4, ey + bounce, 4, 1, '#ff4d5a');
        px(ctx, 5, ey - 1 + bounce, 1, 4, '#ff4d5a');
      } else if (opts.emote === 'happy') {
        px(ctx, -4, ey + 1 + bounce, 2, 1, '#ffd95e');
        px(ctx, 2, ey + 1 + bounce, 2, 1, '#ffd95e');
        px(ctx, -1, ey - 1 + bounce, 2, 2, '#ffd95e');
      }
    }

    ctx.restore();
  }

  // Crisp 56x56 portrait for dialogue & codex
  function drawPortrait(canvas, id, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const bgGrad = {
      yc: ['#273b2e', '#17241c'], wyq: ['#292d52', '#171933'], xgjy: ['#203861', '#14233d'],
      xjy: ['#4f2a30', '#2e181c'], lz: ['#223b38', '#142422'], dsk: ['#473322', '#291c12'],
      myf: ['#332847', '#1d1729'], ljh: ['#22304d', '#141c2e'], lzx: ['#2e3754', '#1a2033'],
      ss: ['#472b45', '#291727'], wzr: ['#472442', '#291426'], boss: ['#4d2020', '#2b1111'],
      waitress: ['#45214a', '#261229']
    }[id] || ['#242c4d', '#14192e'];

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bgGrad[0]);
    g.addColorStop(1, bgGrad[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle pixel stars in portrait bg
    px(ctx, 6, 7, 2, 2, 'rgba(255,255,255,0.22)');
    px(ctx, w - 9, 10, 2, 2, 'rgba(255,217,94,0.28)');

    drawCharacter(ctx, id, w / 2, h + 19, {
      scale: w / 22,
      grayscale: opts.grayscale,
      emote: opts.emote,
      mask: opts.mask,
      still: true
    });
  }

  // =========================================================================
  // ATMOSPHERIC PIXEL SCENES (300 x 360)
  // =========================================================================
  function drawSky(ctx, W, H, topCol, midCol, botCol, t, starCount = 42, maxY = 160) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, topCol);
    g.addColorStop(0.55, midCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Pixel dither stars
    for (let i = 0; i < starCount; i++) {
      const sx = ((i * 79 + 23) % (W - 12)) + 6;
      const sy = ((i * 43 + 11) % maxY) + 6;
      const phase = Math.sin(t * 2.4 + i * 1.9);
      const col = i % 7 === 0 ? '#ffe58f' : (i % 5 === 0 ? '#a8d8ff' : '#eef4ff');
      if (phase > 0.45) {
        px(ctx, sx, sy, 2, 2, col);
        px(ctx, sx - 1, sy, 4, 1, 'rgba(255,255,255,0.35)');
      } else {
        px(ctx, sx, sy, 1, 1, col);
      }
    }
  }

  function drawWinterAir(ctx, W, H, t) {
    // Subtle Beijing 2°C winter wind streaks & distant dust/snow motes
    for (let i = 0; i < 14; i++) {
      const x = (W + 40 - ((t * (55 + (i % 3) * 20) + i * 61) % (W + 60)));
      const y = 30 + ((i * 41) % (H - 80));
      px(ctx, x, y, i % 2 ? 12 : 2, 1, i % 2 ? 'rgba(190,220,255,0.14)' : 'rgba(255,245,220,0.3)');
    }
  }

  function drawScene(ctx, sceneId, t, state = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.imageSmoothingEnabled = false;

    if (sceneId === 'title') {
      drawSky(ctx, W, H, '#070a1c', '#151e42', '#2b1e3b', t, 52, 185);
      // Crescent moon with soft halo
      drawHalo(ctx, 244, 46, 36, 'rgba(255, 240, 175, 0.22)');
      px(ctx, 236, 38, 16, 16, '#fff4bf');
      px(ctx, 241, 35, 14, 14, '#0c122e');

      // Distant city silhouette layer
      for (let i = 0; i < 10; i++) {
        const bx = i * 32 - 6;
        const bh = 48 + ((i * 29) % 44);
        px(ctx, bx, 215 - bh, 28, bh, '#0f142b');
        // Tiny warm lit windows
        for (let wy = 215 - bh + 8; wy < 200; wy += 10) {
          if ((i + wy) % 3 !== 0) px(ctx, bx + 5, wy, 4, 4, 'rgba(255, 210, 125, 0.45)');
          if ((i + wy) % 2 === 0) px(ctx, bx + 15, wy, 4, 4, 'rgba(255, 170, 95, 0.35)');
        }
      }

      // Foreground 798 industrial sawtooth roof + Drum Tower (鼓楼)
      px(ctx, 10, 166, 78, 66, '#261a2e');
      px(ctx, 24, 130, 10, 38, '#1e1629'); // 798 chimney
      px(ctx, 24, 128, 10, 3, '#ff6b9d');
      // 798 neon sign
      drawHalo(ctx, 48, 184, 28, 'rgba(255, 107, 157, 0.24)');
      px(ctx, 26, 174, 44, 16, '#1a1026');
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(26, 174, 44, 16);
      ctx.fillStyle = '#ff8cb3';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('798', 48, 186);

      // Gulou tower silhouette right
      px(ctx, 198, 166, 84, 66, '#211c36');
      px(ctx, 190, 160, 100, 7, '#33294d');
      px(ctx, 208, 146, 64, 14, '#292242');
      px(ctx, 200, 140, 80, 6, '#3d315c');
      // Warm glowing lantern dots under eaves
      for (let lx = 204; lx <= 274; lx += 14) {
        px(ctx, lx, 168, 4, 5, '#ff8e47');
      }

      // Warm streetlamps & cobblestone promenade
      [88, 150, 246].forEach((lx) => {
        px(ctx, lx, 182, 3, 52, '#3d456b');
        px(ctx, lx - 5, 179, 13, 4, '#ffe285');
        drawHalo(ctx, lx + 1, 188, 34, 'rgba(255, 200, 100, 0.24)');
      });

      px(ctx, 0, 232, W, H - 232, '#181c30');
      px(ctx, 0, 232, W, 3, '#4e5b8c');
      // Subtle tile lines
      for (let gx = 0; gx < W; gx += 24) {
        px(ctx, gx, 235, 1, 30, 'rgba(255,255,255,0.05)');
      }

      // All 11 friends standing together under winter streetlamps!
      const line = ['dsk', 'myf', 'ljh', 'lzx', 'wyq', 'yc', 'xgjy', 'xjy', 'lz', 'ss', 'wzr'];
      line.forEach((cid, idx) => {
        const cx = 25 + idx * 25;
        const cy = 248 + (idx % 2) * 10;
        drawCharacter(ctx, cid, cx, cy, { scale: 1.5, walk: t * 2.6 + idx * 0.9 });
      });
      drawWinterAir(ctx, W, H, t);
      return;
    }

    if (sceneId === 'subway') {
      // Cozy Beijing Line 1 Subway Car
      px(ctx, 0, 0, W, H, '#1c233d');
      px(ctx, 0, 0, W, 42, '#2d375c');
      px(ctx, 62, 12, 176, 18, '#0f1426');
      ctx.strokeStyle = '#4e6199';
      ctx.strokeRect(62, 12, 176, 18);
      ctx.fillStyle = '#6be585';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LINE 1  双桥 >>> 798', 150, 24);

      // Large subway window with moving tunnel lights
      px(ctx, 20, 56, 260, 102, '#0a0e1f');
      ctx.strokeStyle = '#6273a8';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 56, 260, 102);
      for (let i = 0; i < 8; i++) {
        const lx = W - ((t * 210 + i * 52) % (W + 60));
        px(ctx, lx, 84, 22, 4, '#ffd95e');
        px(ctx, lx + 18, 122, 14, 3, '#5ce1e6');
      }
      // Subtle window reflection stripes
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(46, 58, 18, 98);
      ctx.fillRect(190, 58, 12, 98);

      // Swinging hand straps
      for (let i = 0; i < 5; i++) {
        const hx = 46 + i * 52 + Math.sin(t * 2.8 + i) * 3;
        px(ctx, hx, 32, 2, 26, '#8b9cc9');
        px(ctx, hx - 4, 58, 10, 10, '#e2e9ff');
        px(ctx, hx - 2, 60, 6, 6, '#0a0e1f');
      }

      // Metallic subway seats & floor
      px(ctx, 0, 212, W, 28, '#3b4d82');
      px(ctx, 0, 212, W, 4, '#6a82c4');
      px(ctx, 0, 240, W, H - 240, '#232a45');
      px(ctx, 0, 242, W, 2, '#14192b');
      return;
    }

    if (sceneId === 'street798' || sceneId === 'bench751') {
      const sat = state.saturation !== undefined ? state.saturation : 1;
      ctx.save();
      if (sat < 0.99) ctx.filter = `saturate(${Math.round(sat * 100)}%) brightness(${0.86 + sat * 0.14})`;

      drawSky(ctx, W, 165, '#0b1029', '#19224a', '#262445', t, 28, 115);

      // Left 798 red-brick art building with brick texture
      px(ctx, 0, 96, 118, 118, '#54303b');
      for (let by = 102; by < 210; by += 8) {
        px(ctx, 0, by, 118, 1, 'rgba(0,0,0,0.2)');
      }
      // Glowing café windows
      [14, 56].forEach((wx) => {
        px(ctx, wx, 116, 30, 38, '#211521');
        px(ctx, wx + 2, 118, 26, 34, '#ffcf7d');
        px(ctx, wx + 14, 118, 2, 34, '#4a2b34');
        px(ctx, wx + 2, 134, 26, 2, '#4a2b34');
        drawHalo(ctx, wx + 15, 135, 28, 'rgba(255, 200, 110, 0.22)');
      });

      // Right 751 steel industrial wall & overhead pipes
      px(ctx, 126, 82, 174, 132, '#28304d');
      px(ctx, 122, 122, 178, 8, '#58658c');
      px(ctx, 122, 124, 178, 2, '#7d8db8');
      px(ctx, 172, 62, 12, 64, '#444f73');
      // Neon Sign
      px(ctx, 146, 94, 98, 20, '#14192e');
      ctx.strokeStyle = '#ff9d47';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(146, 94, 98, 20);
      ctx.fillStyle = '#ffb56b';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sceneId === 'bench751' ? '751 CORNER CAFE' : '798 ART DISTRICT', 195, 107);

      // Streetlamp with warm pool
      px(ctx, 118, 110, 4, 104, '#3e486e');
      px(ctx, 110, 108, 20, 5, '#ffe58f');
      drawHalo(ctx, 120, 124, 44, 'rgba(255, 215, 125, 0.24)');

      // Sidewalk & asphalt road
      px(ctx, 0, 214, W, 50, '#363e5e');
      px(ctx, 0, 214, W, 3, '#5c6896');
      px(ctx, 0, 264, W, H - 264, '#1b1f33');
      for (let i = 0; i < 6; i++) px(ctx, i * 54 + 10, 306, 28, 4, '#6874a1');

      if (sceneId === 'bench751') {
        // Detailed street corner wooden bench
        px(ctx, 162, 208, 86, 10, '#855538');
        px(ctx, 162, 220, 86, 8, '#a36b48');
        px(ctx, 162, 210, 86, 2, '#b87d56');
        px(ctx, 168, 228, 5, 12, '#2a2f42');
        px(ctx, 238, 228, 5, 12, '#2a2f42');
        if (state.taxiNear) {
          const tx = 18 + Math.sin(t * 2.2) * 4;
          px(ctx, tx, 272, 46, 20, '#e3ad3b');
          px(ctx, tx + 8, 265, 28, 9, '#f0c45d');
          px(ctx, tx + 11, 267, 22, 6, '#263452');
          px(ctx, tx + 42, 278, 6, 5, '#fff9bd');
          drawHalo(ctx, tx + 52, 280, 24, 'rgba(255, 245, 160, 0.35)');
        }
      }
      drawWinterAir(ctx, W, H, t);
      ctx.restore();

      if (state.confetti) {
        const colors = ['#ff6b9d', '#ffd95e', '#6be585', '#5ce1e6', '#ff9d47'];
        for (let i = 0; i < 36; i++) {
          const cx = (i * 41 + t * 28 * (i % 2 ? 1 : -1) + 3000) % W;
          const cy = (i * 31 + t * 62) % (H - 40);
          px(ctx, cx, cy, 4, 4, colors[i % colors.length]);
        }
      }
      return;
    }

    if (sceneId === 'luckin' || sceneId === 'heytea' || sceneId === 'market751') {
      drawSky(ctx, W, 125, '#0d132e', '#1b244a', '#242747', t, 22, 95);
      // Two cozy storefronts
      px(ctx, 0, 92, 146, 126, sceneId === 'luckin' ? '#1c3a75' : '#2d314d');
      px(ctx, 152, 92, 148, 126, sceneId === 'heytea' ? '#2c2b3b' : '#3d2f4d');
      // Glowing shop interiors
      px(ctx, 14, 130, 118, 66, '#ffd89c');
      px(ctx, 166, 130, 118, 66, '#ffe5b8');
      drawHalo(ctx, 73, 162, 56, 'rgba(255, 208, 130, 0.16)');
      drawHalo(ctx, 225, 162, 56, 'rgba(255, 208, 130, 0.16)');
      // Signs
      px(ctx, 16, 102, 114, 20, '#121830');
      px(ctx, 168, 102, 114, 20, '#121830');
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = sceneId === 'luckin' ? '#73ccff' : '#ffd95e';
      ctx.fillText(sceneId === 'luckin' ? 'LUCKIN 瑞幸咖啡' : sceneId === 'heytea' ? 'HEYTEA 喜茶' : '751 跨年集市', 73, 115);
      ctx.fillStyle = '#ff9d47';
      ctx.fillText(sceneId === 'luckin' ? '798 独立书店' : sceneId === 'heytea' ? '798 艺术广场' : 'GR 摄影展馆', 225, 115);

      // Pavement
      px(ctx, 0, 218, W, H - 218, '#282f4c');
      px(ctx, 0, 218, W, 3, '#525f91');

      // Cute wagging pixel dog across Heytea street! (Interactive!)
      if (sceneId === 'heytea') {
        const wag = Math.sin(t * 10) > 0 ? 1 : -1;
        px(ctx, 22, 294, 18, 10, '#d99b52');
        px(ctx, 36, 286, 10, 10, '#e8b06b');
        px(ctx, 37, 283, 3, 4, '#9c6327'); // ear
        px(ctx, 43, 289, 2, 2, '#14121f'); // eye
        px(ctx, 46, 291, 2, 2, '#14121f'); // nose
        px(ctx, 24, 304, 3, 5, '#b87d39');
        px(ctx, 35, 304, 3, 5, '#b87d39');
        px(ctx, 18, 291 + wag, 4, 3, '#e8b06b'); // wagging tail!
      }

      if (sceneId === 'market751') {
        // Iconic glowing orange 小太阳 heater lamp!
        px(ctx, 148, 142, 4, 86, '#4c5578');
        const pulse = 38 + Math.sin(t * 5) * 5;
        drawHalo(ctx, 150, 148, pulse, 'rgba(255, 115, 45, 0.42)');
        px(ctx, 134, 136, 32, 14, '#d94c1a');
        px(ctx, 138, 140, 24, 6, '#ffe582');
      }
      drawWinterAir(ctx, W, H, t);
      return;
    }

    if (sceneId === 'taxi') {
      // Rich Beijing Taxi Interior
      px(ctx, 0, 0, W, H, '#121629');
      // Car roof & pillars
      px(ctx, 0, 0, W, 22, '#1d223b');
      // Windshield
      px(ctx, 18, 22, W - 36, 126, '#0a0f26');
      ctx.strokeStyle = '#3a4570';
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 22, W - 36, 126);
      // Glowing Beijing traffic & streetlights streaking by
      for (let i = 0; i < 14; i++) {
        const lx = (i * 53 + t * 65) % (W - 50) + 24;
        const ly = 56 + (i % 4) * 20;
        px(ctx, lx, ly, 10, 4, i % 3 === 0 ? '#ffd95e' : (i % 2 ? '#ff8b47' : '#ff4d64'));
      }
      // Rearview mirror
      px(ctx, 124, 22, 52, 14, '#252b45');
      px(ctx, 127, 25, 46, 8, '#121830');

      // Red Snake-Year paper-cut sticker (Act 5)
      if (state.snakeSticker) {
        px(ctx, 236, 34, 30, 30, '#c92a35');
        ctx.strokeStyle = '#ffd95e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(238, 36, 26, 26);
        ctx.fillStyle = '#ffd95e';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('蛇', 251, 54);
      }

      // Dashboard + vibrating steering wheel
      px(ctx, 0, 148, W, 52, '#222840');
      px(ctx, 0, 148, W, 3, '#424e7a');
      const shake = state.shake ? Math.sin(t * 48) * 2.5 : 0;
      px(ctx, 44 + shake, 140, 44, 28, '#111524');
      px(ctx, 51 + shake, 147, 30, 14, '#222840');
      // Glowing green taxi meter
      px(ctx, 118, 156, 34, 14, '#102418');
      px(ctx, 122, 160, 26, 6, '#6be585');

      // Front seats & cozy backseat cabin
      px(ctx, 0, 200, W, H - 200, '#181d33');
      px(ctx, 24, 208, 252, 110, '#232b4a');
      px(ctx, 24, 208, 252, 6, '#394675');
      return;
    }

    if (sceneId === 'convenience711') {
      px(ctx, 0, 0, W, H, '#1c263d');
      // Iconic 7-Eleven tri-color stripes
      px(ctx, 0, 0, W, 16, '#ff7b29');
      px(ctx, 0, 16, W, 14, '#25a85b');
      px(ctx, 0, 30, W, 10, '#e33b44');
      // Bright glowing beverage cooler
      px(ctx, 28, 56, 244, 148, '#dff3ff');
      px(ctx, 34, 62, 232, 136, '#1f3352');
      drawHalo(ctx, 150, 130, 110, 'rgba(180, 235, 255, 0.14)');
      for (let r = 0; r < 3; r++) {
        px(ctx, 38, 102 + r * 38, 224, 3, '#a6c2e6');
        for (let c = 0; c < 7; c++) {
          const isTarget = r === 1 && c === 3;
          const col = isTarget ? '#ff8c2b' : (c % 2 ? '#6be585' : '#ff6b9d');
          px(ctx, 48 + c * 30, 76 + r * 38, 16, 25, col);
          px(ctx, 51 + c * 30, 72 + r * 38, 10, 4, '#ffffff');
        }
      }
      // Highlighted "上岸" bottle
      px(ctx, 136, 110, 22, 30, '#ff9d47');
      ctx.strokeStyle = '#ffe58f';
      ctx.strokeRect(135, 109, 24, 32);
      ctx.fillStyle = '#1f0d02';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('上岸', 147, 128);
      px(ctx, 0, 214, W, H - 214, '#28304d');
      return;
    }

    if (sceneId === 'bar_rooftop') {
      drawSky(ctx, W, 136, '#080d22', '#131b3d', '#241e3b', t, 34, 116);

      // Midnight Fireworks!
      if (state.fireworks) {
        const fwCols = ['#ffd95e', '#ff6b9d', '#5ce1e6', '#6be585'];
        for (let f = 0; f < 3; f++) {
          const fx = 66 + f * 84;
          const fy = 44 + (f % 2) * 24;
          const rad = (t * 32 + f * 18) % 34;
          drawHalo(ctx, fx, fy, rad + 10, 'rgba(255,217,94,0.12)');
          for (let a = 0; a < 10; a++) {
            const ang = (a / 10) * Math.PI * 2;
            px(ctx, fx + Math.cos(ang) * rad, fy + Math.sin(ang) * rad, 3, 3, fwCols[(f + a) % 4]);
          }
        }
      }

      // Leafless winter tree silhouette
      px(ctx, 20, 70, 6, 86, '#1f1826');
      px(ctx, 8, 80, 16, 3, '#1f1826');
      px(ctx, 24, 88, 20, 3, '#1f1826');

      // Three-sided warm wooden plank walls
      px(ctx, 0, 128, W, 88, '#5e3c27');
      for (let y = 132; y < 214; y += 11) px(ctx, 0, y, W, 2, '#3d2416');

      // Glowing fairy string lights with halos
      for (let x = 14; x < W; x += 26) {
        const y = 134 + Math.sin(x * 0.06) * 6;
        const lit = (Math.floor(t * 2 + x) % 2) === 0;
        px(ctx, x, y, 4, 4, lit ? '#fff0a6' : '#ff9d47');
        if (lit) drawHalo(ctx, x + 2, y + 2, 14, 'rgba(255, 220, 120, 0.25)');
      }

      // Rooftop 小太阳 Heater
      px(ctx, 250, 144, 4, 68, '#3a3e54');
      drawHalo(ctx, 252, 152, 34 + Math.sin(t * 4) * 4, 'rgba(255, 110, 40, 0.35)');
      px(ctx, 238, 142, 28, 12, '#d94d1e');
      px(ctx, 242, 146, 20, 4, '#ffe582');

      // Floor & Long wooden table
      px(ctx, 0, 216, W, H - 216, '#2b1e22');
      px(ctx, 22, 240, 256, 54, '#855436');
      px(ctx, 22, 240, 256, 4, '#a66d49');
      px(ctx, 22, 294, 256, 10, '#4f2f1c');

      if (state.pizza !== false) {
        // Hot steaming pepperoni pizza!
        px(ctx, 130, 252, 38, 30, '#e39e3d');
        px(ctx, 135, 256, 28, 22, '#ffe073');
        px(ctx, 140, 260, 5, 5, '#d94338');
        px(ctx, 152, 266, 5, 5, '#d94338');
        px(ctx, 144, 270, 4, 4, '#d94338');
        // Steam wisps
        const sy = Math.sin(t * 4) * 3;
        px(ctx, 142, 244 + sy, 2, 6, 'rgba(255,255,255,0.45)');
        px(ctx, 154, 242 - sy, 2, 6, 'rgba(255,255,255,0.45)');
      }
      return;
    }

    if (sceneId === 'bus_stop') {
      drawSky(ctx, W, 165, '#070a1c', '#121836', '#1c213d', t, 28, 120);
      px(ctx, 0, 110, W, 106, '#1c2138');
      for (let i = 0; i < 4; i++) {
        px(ctx, 12 + i * 72, 130, 58, 78, '#2b3252');
        for (let r = 0; r < 7; r++) px(ctx, 14 + i * 72, 136 + r * 10, 54, 2, '#1a1f36');
      }
      // Bus Stop Sign
      px(ctx, 252, 122, 4, 96, '#8798c7');
      px(ctx, 230, 118, 48, 26, '#1f4ea6');
      ctx.strokeStyle = '#dbe8ff';
      ctx.strokeRect(230, 118, 48, 26);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('夜班车', 254, 134);
      px(ctx, 0, 216, W, H - 216, '#15192b');
      drawWinterAir(ctx, W, H, t);
      return;
    }

    if (sceneId === 'bus_inside') {
      const sway = Math.sin(t * 4.5) * 2.5;
      ctx.save();
      ctx.translate(sway, Math.abs(Math.cos(t * 4.5)) * 1.2);
      px(ctx, -10, -10, W + 20, H + 20, '#212845');
      // Fluorescent ceiling strip
      px(ctx, 48, 8, 204, 10, '#ebf6ff');
      drawHalo(ctx, 150, 18, 90, 'rgba(210, 235, 255, 0.16)');
      // Red "平安回家" banner
      px(ctx, 76, 26, 148, 20, '#c93636');
      ctx.strokeStyle = '#ffe58f';
      ctx.strokeRect(76, 26, 148, 20);
      ctx.fillStyle = '#ffe58f';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★  平 安 回 家  ★', 150, 40);

      // Night windows
      px(ctx, 16, 56, 268, 92, '#0a0f24');
      ctx.strokeStyle = '#5c6d9e';
      ctx.strokeRect(16, 56, 268, 92);
      for (let i = 0; i < 10; i++) {
        const lx = W - ((t * 150 + i * 42) % (W + 40));
        px(ctx, lx, 100, 16, 5, i % 2 ? '#ffd95e' : '#ff6b9d');
      }
      // Vertical grab poles
      [68, 150, 232].forEach((gx) => {
        px(ctx, gx, 18, 5, 280, '#a3b4de');
        px(ctx, gx + 1, 18, 1, 280, '#e3ecff');
      });
      px(ctx, -10, 254, W + 20, 120, '#2d3559');
      ctx.restore();
      return;
    }

    if (sceneId === 'wandong_stars') {
      drawSky(ctx, W, H, '#040714', '#0c1536', '#1c2447', t, 64, 225);
      // Bright glowing moon
      drawHalo(ctx, 236, 46, 44, 'rgba(255, 245, 195, 0.28)');
      px(ctx, 226, 36, 20, 20, '#fff7cc');
      px(ctx, 232, 33, 16, 16, '#080e24');

      // Wandong & Haiou dorm buildings
      px(ctx, 0, 228, 102, 84, '#11162e');
      px(ctx, 196, 218, 104, 94, '#11162e');
      // One warm dorm window (@王梓诚!)
      px(ctx, 24, 246, 12, 12, '#ffd95e');
      drawHalo(ctx, 30, 252, 18, 'rgba(255,217,94,0.22)');

      // Ground + detailed tripod with 35mm M2 camera
      px(ctx, 0, 282, W, H - 282, '#181e36');
      px(ctx, 0, 282, W, 2, '#3c4978');
      px(ctx, 149, 258, 3, 30, '#96abde');
      px(ctx, 139, 286, 10, 2, '#96abde');
      px(ctx, 152, 286, 10, 2, '#96abde');
      px(ctx, 143, 250, 14, 9, '#191d2e');
      px(ctx, 147, 252, 6, 5, '#5ce1e6');
      return;
    }

    drawSky(ctx, W, H, '#0b1026', '#161e40', '#232747', t, 28, 160);
  }

  // Draw pulsing interactive hotspot diamond markers + live user effects (fireworks, shooting stars, sparkles)
  function drawInteractiveFX(ctx, t, hotspots, fxList) {
    // Subtle golden pixel diamond indicators on clickable scene hotspots
    if (hotspots && hotspots.length) {
      hotspots.forEach((h, i) => {
        const bob = Math.sin(t * 4 + i * 1.4) * 2;
        const hx = Math.round(h.x);
        const hy = Math.round(h.y + bob);
        const col = h.found ? 'rgba(107, 229, 133, 0.75)' : '#ffe066';
        drawHalo(ctx, hx, hy, 11, h.found ? 'rgba(107,229,133,0.16)' : 'rgba(255,224,102,0.22)');
        px(ctx, hx - 1, hy - 4, 2, 8, col);
        px(ctx, hx - 4, hy - 1, 8, 2, col);
        px(ctx, hx - 2, hy - 2, 4, 4, '#ffffff');
      });
    }

    // Dynamic user-triggered FX particles (tap fireworks, shooting stars, heater pulses, tap sparks)
    if (fxList && fxList.length) {
      fxList.forEach((fx) => {
        const p = 1 - fx.life / fx.maxLife;
        if (fx.kind === 'firework') {
          const cols = ['#ffe066', '#ff6b9d', '#62e6eb', '#6be585', '#ffa34f'];
          const rad = p * 36;
          drawHalo(ctx, fx.x, fx.y, rad + 8, `rgba(255,224,102,${(1 - p) * 0.25})`);
          for (let a = 0; a < 12; a++) {
            const ang = (a / 12) * Math.PI * 2 + fx.seed;
            const pxX = fx.x + Math.cos(ang) * rad;
            const pxY = fx.y + Math.sin(ang) * rad + p * p * 14;
            px(ctx, pxX, pxY, 3, 3, cols[(a + Math.floor(fx.seed * 5)) % cols.length]);
          }
        } else if (fx.kind === 'shooting_star') {
          const sx = fx.x - p * 85;
          const sy = fx.y + p * 42;
          for (let k = 0; k < 7; k++) {
            px(ctx, sx + k * 5, sy - k * 2.4, 3 - Math.floor(k / 3), 2, k === 0 ? '#ffffff' : 'rgba(255,235,140,0.75)');
          }
        } else if (fx.kind === 'heat') {
          drawHalo(ctx, fx.x, fx.y, 18 + p * 44, `rgba(255,115,45,${(1 - p) * 0.45})`);
        } else if (fx.kind === 'spark') {
          const rad = p * 18;
          for (let a = 0; a < 6; a++) {
            const ang = (a / 6) * Math.PI * 2;
            px(ctx, fx.x + Math.cos(ang) * rad, fx.y + Math.sin(ang) * rad, 2, 2, fx.color || '#ffe066');
          }
        }
      });
    }
  }

  return {
    drawCharacter,
    drawPortrait,
    drawScene,
    drawHalo,
    drawInteractiveFX,
    CHAR_STYLES
  };
})();
