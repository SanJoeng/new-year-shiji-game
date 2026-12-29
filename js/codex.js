/* ==========================================================================
   人物关系图谱 (Interactive Pixel Graph) + 人物图鉴 + 拍立得相册
   ========================================================================== */

window.CodexUI = (function () {
  let selectedChar = 'yc';
  let graphBound = false;

  const GROUP_COLORS = {
    teacher: '#6be585',
    duo: '#ff9d47',
    core: '#5ce1e6',
    guest: '#ff6b9d'
  };

  function renderGraph() {
    const canvas = document.getElementById('graph-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.imageSmoothingEnabled = false;

    // Background grid
    ctx.fillStyle = '#0d1226';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(90, 110, 170, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const chars = window.GameData.CHARACTERS;
    const rels = window.GameData.RELATIONSHIPS;

    // Draw relationship lines
    rels.forEach((r) => {
      const ca = chars[r.a];
      const cb = chars[r.b];
      if (!ca || !cb) return;
      const isActive = r.a === selectedChar || r.b === selectedChar;
      ctx.beginPath();
      ctx.moveTo(ca.graphPos.x, ca.graphPos.y);
      ctx.lineTo(cb.graphPos.x, cb.graphPos.y);
      ctx.strokeStyle = isActive ? '#ffd95e' : 'rgba(130, 150, 210, 0.22)';
      ctx.lineWidth = isActive ? 2.5 : 1;
      ctx.stroke();
    });

    // Draw character nodes
    Object.values(chars).forEach((c) => {
      const { x, y } = c.graphPos;
      const isSelected = c.id === selectedChar;
      const isNeighbor = rels.some(
        (r) => (r.a === selectedChar && r.b === c.id) || (r.b === selectedChar && r.a === c.id)
      );
      const radius = isSelected ? 22 : 17;
      const col = GROUP_COLORS[c.group] || '#5ce1e6';

      // Glow ring
      if (isSelected) {
        ctx.fillStyle = 'rgba(255, 217, 94, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, radius + 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Square retro node frame
      ctx.fillStyle = isSelected ? '#293566' : (isNeighbor ? '#1d274c' : '#131933');
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      ctx.strokeStyle = isSelected ? '#ffd95e' : (isNeighbor ? col : '#4a598a');
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeRect(x - radius, y - radius, radius * 2, radius * 2);

      // Draw pixel sprite inside node
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - radius + 2, y - radius + 2, radius * 2 - 4, radius * 2 - 4);
      ctx.clip();
      window.PixelArt.drawCharacter(ctx, c.id, x, y + radius + 4, { scale: isSelected ? 1.55 : 1.3 });
      ctx.restore();

      // Name pill
      ctx.font = isSelected ? 'bold 11px sans-serif' : 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(c.name).width + 8;
      ctx.fillStyle = isSelected ? '#ffd95e' : 'rgba(13, 18, 38, 0.9)';
      ctx.fillRect(x - tw / 2, y + radius + 2, tw, 14);
      ctx.fillStyle = isSelected ? '#141729' : (isNeighbor ? '#ffffff' : '#aeb9df');
      ctx.fillText(c.name, x, y + radius + 13);
    });

    renderGraphDetail();
  }

  function renderGraphDetail() {
    const box = document.getElementById('graph-detail');
    if (!box) return;
    const c = window.GameData.CHARACTERS[selectedChar];
    if (!c) return;
    const rels = window.GameData.RELATIONSHIPS.filter((r) => r.a === c.id || r.b === c.id);

    box.innerHTML = `
      <div class="gd-header">
        <canvas class="gd-portrait" id="gd-p-canvas" width="40" height="40"></canvas>
        <div>
          <div class="gd-name">${c.name} <span class="role-tag">${c.role}</span></div>
          <div class="gd-aliases">别称：${c.aliases.join(' / ')}</div>
        </div>
      </div>
      <div style="color:#dbe4ff;font-size:11.5px;">${c.bio}</div>
      <div class="gd-rels">
        ${rels.map((r) => {
          const otherId = r.a === c.id ? r.b : r.a;
          const other = window.GameData.CHARACTERS[otherId];
          return `<div class="gd-rel-item"><strong>↔ ${other.name}</strong>：${r.label}</div>`;
        }).join('')}
      </div>
    `;
    window.PixelArt.drawPortrait(document.getElementById('gd-p-canvas'), c.id);
  }

  function bindGraphClick() {
    if (graphBound) return;
    const canvas = document.getElementById('graph-canvas');
    if (!canvas) return;
    graphBound = true;
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const chars = Object.values(window.GameData.CHARACTERS);
      let closest = null;
      let minDist = 34;
      chars.forEach((c) => {
        const d = Math.hypot(c.graphPos.x - mx, c.graphPos.y - my);
        if (d < minDist) {
          minDist = d;
          closest = c;
        }
      });
      if (closest) {
        selectedChar = closest.id;
        window.RetroAudio.sfx.click();
        renderGraph();
      }
    });
  }

  function renderRoster() {
    const list = document.getElementById('roster-list');
    if (!list) return;
    list.innerHTML = '';
    Object.values(window.GameData.CHARACTERS).forEach((c) => {
      const card = document.createElement('div');
      card.className = 'char-card' + (c.group === 'teacher' ? ' teacher-card' : '');
      const cv = document.createElement('canvas');
      cv.width = 40;
      cv.height = 40;
      window.PixelArt.drawPortrait(cv, c.id);
      const info = document.createElement('div');
      info.className = 'char-info';
      info.innerHTML = `
        <h4>${c.name} <span class="role-tag">${c.role}</span></h4>
        <div class="char-aliases">别称：${c.aliases.join(' / ')}</div>
        <p class="char-desc">${c.bio}</p>
        <p class="char-desc" style="color:#ffd95e;margin-top:4px;">${c.quote}</p>
      `;
      card.appendChild(cv);
      card.appendChild(info);
      list.appendChild(card);
    });
  }

  function renderExtras() {
    const list = document.getElementById('extra-list');
    if (!list) return;
    list.innerHTML = window.GameData.EXTRAS.map((ex) => `
      <div class="char-card">
        <div class="char-info">
          <h4>🌟 ${ex.name} <span class="role-tag">${ex.tag}</span></h4>
          <p class="char-desc" style="margin-top:4px;">${ex.desc}</p>
        </div>
      </div>
    `).join('');
  }

  function renderAlbum(unlockedPhotos) {
    const grid = document.getElementById('album-grid');
    if (!grid) return;
    grid.innerHTML = '';
    window.GameData.POLAROIDS.forEach((p) => {
      const has = unlockedPhotos.has(p.id);
      const el = document.createElement('div');
      el.className = 'polaroid' + (has ? '' : ' locked');

      const imgWrap = document.createElement('div');
      imgWrap.className = 'polaroid-img';
      if (has) {
        const cv = document.createElement('canvas');
        cv.width = 150;
        cv.height = 112;
        const ctx = cv.getContext('2d');
        const off = document.createElement('canvas');
        off.width = 300;
        off.height = 240;
        const octx = off.getContext('2d');
        window.PixelArt.drawScene(octx, p.scene, 1.2, { fireworks: p.id === 'cest_la_vie' });
        p.actors.forEach((aid, i) => {
          const ax = p.actors.length === 1 ? 150 : 62 + i * (176 / (p.actors.length - 1));
          window.PixelArt.drawCharacter(octx, aid, ax, 218, { scale: 2.1, still: true });
        });
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(off, 0, 0, 300, 240, 0, 0, 150, 112);
        imgWrap.appendChild(cv);
      } else {
        imgWrap.textContent = '🔒';
      }

      const title = document.createElement('div');
      title.className = 'polaroid-title';
      title.textContent = has ? p.title : '未解锁史记瞬间';
      const desc = document.createElement('div');
      desc.className = 'polaroid-desc';
      desc.textContent = has ? p.desc : '继续推进跨年夜剧情解锁此拍立得。';

      el.appendChild(imgWrap);
      el.appendChild(title);
      el.appendChild(desc);
      grid.appendChild(el);
    });
  }

  function openCodex(defaultTab = 'graph') {
    const modal = document.getElementById('modal-codex');
    modal.classList.remove('hidden');
    bindGraphClick();
    switchTab(defaultTab);
    renderGraph();
    renderRoster();
    renderExtras();
  }

  function switchTab(tabName) {
    document.querySelectorAll('#modal-codex .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.querySelectorAll('#modal-codex .tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'tab-' + tabName);
    });
    if (tabName === 'graph') renderGraph();
  }

  return {
    openCodex,
    switchTab,
    renderAlbum
  };
})();
