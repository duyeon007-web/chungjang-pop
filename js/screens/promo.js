// 홍보 화면: 인스타그램 포스터(1080×1350)와 게시글 문구를 만들어줘요
// 포스터는 세 가지 방법으로 만들어요
//  1. 기본: 색(레드·화이트·다크)만 골라요
//  2. 시안 만들기: 분위기와 한 줄 문구를 고르면 서로 다른 시안 3개가 나와요
//     (시연용: 미리 만든 디자인 틀 3개에 팝업 정보와 프로필 그림을 채워요.
//      실제 서비스에서는 이미지 생성 서비스를 연결할 자리예요. 화면에는 'AI'라고 쓰지 않아요 - 작업기록 참고)
//  3. 내 포스터 올리기: 직접 만든 사진을 4:5로 맞추고, 원하면 아래에 충장팝 정보 띠를 붙여요
SCREENS.promo = {
  render: function (el) {
    const popups = PLACES.filter(function (p) { return p.type !== 'empty'; });
    // 처음 고를 팝업: 주소에 ?id= 가 있으면 그 팝업, 청년 창업자는 내 팝업, 나머지는 첫 번째
    const qid = (location.hash.split('id=')[1] || '').split('&')[0];
    const first = popups.some(function (p) { return p.id === qid; }) ? qid
      : (getRole() === 'youth' ? ME.youth.popupId : popups[0].id);
    const state = { id: first, mode: 'basic', style: 'red', tone: 'info', mood: 'warm', keyword: '', drafts: false, draft: 0, img: null, band: true, insta: false };

    const MODES = { basic: '기본', auto: '시안 만들기', upload: '내 포스터 올리기' };
    const STYLES = { red: '레드', light: '화이트', dark: '다크' };
    const TONES = { info: '정보 위주', friendly: '친근하게' };
    const MOODS = { warm: '따뜻한', minimal: '깔끔한', retro: '레트로' };
    const DRAFT_NAMES = ['프로필 크게', '패턴 배경', '글자 크게'];
    const F = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">홍보물 만들기</div><h1>인스타 포스터</h1></div></div>' +
      '<div style="background:var(--card);padding:0 16px 14px">' +
        '<div class="chips scroll" id="pops">' +
          popups.map(function (p) { return '<button class="chip' + (p.id === state.id ? ' on' : '') + '" data-v="' + p.id + '">' + p.name + '</button>'; }).join('') +
        '</div>' +
        '<div class="seg" id="modes" style="margin-top:12px">' +
          Object.keys(MODES).map(function (k) { return '<button class="' + (k === state.mode ? 'on' : '') + '" data-v="' + k + '">' + MODES[k] + '</button>'; }).join('') +
        '</div>' +
      '</div>' +

      '<div class="section"><div class="card">' +
        '<div class="poster-wrap"><canvas id="poster" width="1080" height="1350"></canvas></div>' +

        // 1. 기본: 색 고르기
        '<div data-panel="basic">' +
          '<div class="chips" id="styles" style="margin-top:14px;justify-content:center">' +
            Object.keys(STYLES).map(function (k) { return '<button class="chip' + (k === state.style ? ' on' : '') + '" data-v="' + k + '">' + STYLES[k] + '</button>'; }).join('') +
          '</div>' +
        '</div>' +

        // 2. 시안 만들기
        '<div data-panel="auto" hidden>' +
          '<div class="drafts" id="drafts" hidden></div>' +
          '<div class="field" style="margin-top:16px"><label>분위기</label>' +
            '<div class="chips" id="moods">' +
              Object.keys(MOODS).map(function (k) { return '<button class="chip' + (k === state.mood ? ' on' : '') + '" data-v="' + k + '">' + MOODS[k] + '</button>'; }).join('') +
            '</div></div>' +
          '<div class="field"><label for="kw">포스터에 넣을 한 줄</label>' +
            '<input class="input" id="kw" maxlength="18" placeholder="예) 겨울 한정 굿즈 입고"></div>' +
          '<div class="gen" id="gen" hidden></div>' +
          '<button class="btn" id="make" style="margin-top:16px">시안 3개 만들기</button>' +
        '</div>' +

        // 3. 내 포스터 올리기
        '<div data-panel="upload" hidden>' +
          '<input type="file" id="file" accept="image/*" hidden>' +
          '<div class="btn-row" style="margin-top:14px">' +
            '<button class="btn gray" id="pickImg"><span class="ico" data-icon="plus"></span>사진 고르기</button>' +
          '</div>' +
          '<label class="switch-row"><span>아래에 충장팝 정보 띠 넣기</span><input type="checkbox" id="band" checked><i></i></label>' +
        '</div>' +

        '<div style="margin-top:16px"><button class="btn gray" id="save"><span class="ico" data-icon="download"></span>이미지 저장</button></div>' +
        '<label class="switch-row"><span>충장팝 인스타에 소개받기<small>골라 주시면 게시 전에 먼저 연락드려요</small></span><input type="checkbox" id="insta"><i></i></label>' +
      '</div></div>' +

      '<div class="section"><div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
          '<div class="card-title">게시글 문구</div>' +
          '<div class="chips" id="tones">' +
            Object.keys(TONES).map(function (k) { return '<button class="chip' + (k === state.tone ? ' on' : '') + '" data-v="' + k + '" style="padding:6px 10px;font-size:13px">' + TONES[k] + '</button>'; }).join('') +
          '</div>' +
        '</div>' +
        '<div class="copy-box" id="copy"></div>' +
        '<div style="margin-top:12px"><button class="btn" id="copyBtn"><span class="ico" data-icon="copy"></span>문구 복사</button></div>' +
      '</div></div>';

    const canvas = el.querySelector('#poster');
    const place = function () { return PLACES.find(function (x) { return x.id === state.id; }); };

    // ---------- 칩·탭 고르기 ----------
    function pick(groupId, key, after) {
      el.querySelectorAll('#' + groupId + ' [data-v]').forEach(function (c) {
        c.addEventListener('click', function () {
          state[key] = c.dataset.v;
          el.querySelectorAll('#' + groupId + ' [data-v]').forEach(function (x) { x.classList.toggle('on', x === c); });
          if (after) after();
          draw();
        });
      });
    }
    pick('pops', 'id', function () {
      // 팝업을 바꾸면 그 팝업의 오늘 소식을 한 줄 문구 예시로, 시안은 다시 만들어요
      state.drafts = false;
      el.querySelector('#drafts').hidden = true;
      el.querySelector('#kw').placeholder = place().news || '예) 겨울 한정 굿즈 입고';
    });
    pick('modes', 'mode', function () {
      el.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== state.mode; });
    });
    pick('styles', 'style');
    pick('tones', 'tone');
    pick('moods', 'mood', function () { if (state.drafts) drawDrafts(); });
    el.querySelector('#kw').placeholder = place().news || '예) 겨울 한정 굿즈 입고';
    el.querySelector('#kw').addEventListener('input', function (e) {
      state.keyword = e.target.value.trim();
      if (state.drafts) { drawDrafts(); draw(); }
    });

    // ---------- 프로필 그림을 포스터에 쓰려고 이미지로 바꿔 둬요 ----------
    const logoImg = {};
    popups.forEach(function (p) {
      if (typeof LOGOS === 'undefined' || !LOGOS[p.id]) return;
      const img = new Image();
      img.onload = function () { if (state.mode === 'auto') { draw(); if (state.drafts) drawDrafts(); } };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="480" height="480">' + LOGOS[p.id] + '</svg>');
      logoImg[p.id] = img;
    });
    function drawLogo(g, p, x, y, r) {
      const img = logoImg[p.id];
      g.save();
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.closePath(); g.clip();
      if (img && img.complete && img.naturalWidth) g.drawImage(img, x - r, y - r, r * 2, r * 2);
      else { g.fillStyle = p.color || '#333D4B'; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.restore();
    }

    // 글자가 너무 길면 줄여요
    function fitText(g, text, maxW, size, weight) {
      let s = size;
      g.font = weight + ' ' + s + 'px ' + F;
      while (g.measureText(text).width > maxW && s > 40) { s -= 6; g.font = weight + ' ' + s + 'px ' + F; }
      return s;
    }
    function roundRect(g, x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    }
    function footer(g, color, sub, y) {
      g.fillStyle = sub; g.fillRect(90, y, 900, 2);
      g.fillStyle = color; g.font = '800 40px ' + F; g.textAlign = 'left';
      g.fillText('충장팝', 90, y + 65);
      g.font = '500 32px ' + F; g.fillStyle = sub; g.textAlign = 'right';
      g.fillText('매일 11:00 – 21:00', 990, y + 65); g.textAlign = 'left';
    }

    // ---------- 1. 기본 포스터 ----------
    function drawBasic(g, p) {
      const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      const theme = {
        red:   { bg: brand, fg: '#FFFFFF', sub: 'rgba(255,255,255,0.75)', accent: '#FFFFFF' },
        light: { bg: '#FFFFFF', fg: '#191F28', sub: '#6B7684', accent: brand },
        dark:  { bg: '#191F28', fg: '#FFFFFF', sub: 'rgba(255,255,255,0.6)', accent: brand },
      }[state.style];

      g.fillStyle = theme.bg; g.fillRect(0, 0, 1080, 1350);
      g.fillStyle = theme.accent; g.fillRect(90, 110, 64, 8);
      g.fillStyle = theme.sub; g.font = '600 38px ' + F;
      g.fillText('CHUNGJANG POP-UP', 90, 190);

      g.fillStyle = theme.fg; g.font = '800 150px ' + F;
      const words = p.name.split(' ');
      let y = 560;
      if (words.length > 1 && g.measureText(p.name).width > 900) {
        g.fillText(words[0], 82, y); y += 170;
        g.fillText(words.slice(1).join(' '), 82, y);
      } else {
        if (g.measureText(p.name).width > 900) g.font = '800 120px ' + F;
        g.fillText(p.name, 82, y);
      }
      g.font = '500 52px ' + F; g.fillStyle = theme.sub;
      g.fillText(p.cat + ' 팝업스토어', 90, y + 100);

      g.fillStyle = theme.fg; g.font = '700 84px ' + F;
      g.fillText(p.period, 90, 1080);
      g.font = '500 42px ' + F; g.fillStyle = theme.sub;
      g.fillText('광주 동구 ' + p.addr + ' · 충장로 팝업 거리', 90, 1150);
      footer(g, theme.fg, theme.sub, 1220);
    }

    // ---------- 2. 시안 3개 (분위기마다 색이 달라요) ----------
    function palette(p) {
      return {
        warm:    { bg: '#F6E7C8', fg: '#3B2A1A', sub: 'rgba(59,42,26,0.6)', accent: '#C9773B', card: '#FFFCF5' },
        minimal: { bg: '#FFFFFF', fg: '#191F28', sub: '#8B95A1', accent: p.color || '#333D4B', card: '#F2F4F6' },
        retro:   { bg: p.color || '#2F5D50', fg: '#FFF6E5', sub: 'rgba(255,246,229,0.7)', accent: '#F5B83D', card: '#1F2329' },
      }[state.mood];
    }
    function line(p) { return state.keyword || p.news || '충장로에서 만나요'; }

    function drawDraft(g, p, kind) {
      const c = palette(p);
      g.textAlign = 'left';
      if (kind === 0) {
        // 프로필 크게: 가운데 큰 동그라미 그림
        g.fillStyle = c.bg; g.fillRect(0, 0, 1080, 1350);
        g.fillStyle = c.sub; g.font = '600 40px ' + F; g.textAlign = 'center';
        g.fillText(line(p), 540, 150);
        g.strokeStyle = c.accent; g.lineWidth = 10;
        g.beginPath(); g.arc(540, 480, 272, 0, Math.PI * 2); g.stroke();
        drawLogo(g, p, 540, 480, 250);
        g.fillStyle = c.fg; fitText(g, p.name, 900, 120, 800);
        g.fillText(p.name, 540, 905);
        g.fillStyle = c.sub; g.font = '500 46px ' + F;
        g.fillText(p.cat + ' 팝업스토어', 540, 978);
        g.fillStyle = c.fg; g.font = '700 80px ' + F;
        g.fillText(p.period, 540, 1110);
        g.textAlign = 'left';
        footer(g, c.fg, c.sub, 1200);
      } else if (kind === 1) {
        // 패턴 배경: 작은 그림을 반복하고 아래에 카드
        g.fillStyle = c.bg; g.fillRect(0, 0, 1080, 1350);
        g.globalAlpha = 0.22;
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 5; col++) {
            drawLogo(g, p, 110 + col * 215 + (row % 2) * 107, 100 + row * 150, 58);
          }
        }
        g.globalAlpha = 1;
        g.fillStyle = c.card; roundRect(g, 60, 640, 960, 650, 44); g.fill();
        const onCard = state.mood === 'retro' ? '#FFF6E5' : c.fg;
        const onCardSub = state.mood === 'retro' ? 'rgba(255,246,229,0.65)' : c.sub;
        g.fillStyle = c.accent; g.font = '700 42px ' + F;
        g.fillText(line(p), 120, 740);
        g.fillStyle = onCard; fitText(g, p.name, 840, 116, 800);
        g.fillText(p.name, 114, 880);
        g.fillStyle = onCardSub; g.font = '500 44px ' + F;
        g.fillText(p.cat + ' · 광주 동구 ' + p.addr, 120, 950);
        g.fillStyle = onCard; g.font = '700 76px ' + F;
        g.fillText(p.period, 120, 1080);
        g.fillStyle = onCardSub; g.fillRect(120, 1150, 840, 2);
        g.fillStyle = onCard; g.font = '800 38px ' + F; g.fillText('충장팝', 120, 1220);
        g.fillStyle = onCardSub; g.font = '500 30px ' + F; g.textAlign = 'right';
        g.fillText('충장로 팝업 거리', 960, 1220); g.textAlign = 'left';
      } else {
        // 글자 크게: 이름을 크게 쌓고, 오른쪽 위에 작은 그림, 기간은 띠 위에
        g.fillStyle = c.bg; g.fillRect(0, 0, 1080, 1350);
        drawLogo(g, p, 880, 200, 110);
        g.fillStyle = c.sub; g.font = '600 38px ' + F;
        g.fillText('CHUNGJANG POP-UP', 90, 150);
        const words = p.name.split(' ');
        g.fillStyle = c.fg;
        let y = words.length > 1 ? 520 : 600;
        words.forEach(function (w) { fitText(g, w, 900, 200, 900); g.fillText(w, 82, y); y += 210; });
        g.fillStyle = c.sub; g.font = '600 48px ' + F;
        g.fillText(line(p), 90, y - 90);
        g.fillStyle = c.accent; g.fillRect(0, 980, 1080, 170);
        g.fillStyle = state.mood === 'minimal' ? '#FFFFFF' : c.fg === '#FFF6E5' ? '#1F2329' : '#FFFFFF';
        g.font = '800 84px ' + F; g.fillText(p.period, 90, 1095);
        g.fillStyle = c.sub; g.fillRect(90, 1220, 900, 2);
        g.fillStyle = c.fg; g.font = '800 40px ' + F; g.fillText('충장팝', 90, 1285);
        g.font = '500 32px ' + F; g.fillStyle = c.sub; g.textAlign = 'right';
        g.fillText('광주 동구 ' + p.addr, 990, 1285); g.textAlign = 'left';
      }
    }

    function drawDrafts() {
      const box = el.querySelector('#drafts');
      if (!box.children.length) {
        box.innerHTML = DRAFT_NAMES.map(function (n, i) {
          return '<button class="draft" data-i="' + i + '"><canvas width="1080" height="1350"></canvas><span>' + n + '</span></button>';
        }).join('');
        box.querySelectorAll('.draft').forEach(function (b) {
          b.addEventListener('click', function () { state.draft = Number(b.dataset.i); drawDrafts(); draw(); });
        });
      }
      box.querySelectorAll('.draft').forEach(function (b, i) {
        b.classList.toggle('on', i === state.draft);
        drawDraft(b.querySelector('canvas').getContext('2d'), place(), i);
      });
    }

    // "만드는 중" 단계를 차례로 보여주고 시안을 꺼내요 (시연용 연출)
    el.querySelector('#make').addEventListener('click', function () {
      const btn = this;
      const gen = el.querySelector('#gen');
      const steps = ['팝업 정보를 읽고 있어요', MOODS[state.mood] + ' 분위기에 맞추고 있어요', '시안 3개를 그리고 있어요'];
      btn.disabled = true;
      gen.hidden = false;
      let i = 0;
      function next() {
        gen.innerHTML = steps.map(function (s, k) {
          return '<div class="gen-step' + (k < i ? ' done' : (k === i ? ' now' : '')) + '"><span class="ico" data-icon="check"></span>' + s + '</div>';
        }).join('');
        fillIcons(gen);
        if (i < steps.length) { i++; setTimeout(next, 650); return; }
        setTimeout(function () {
          gen.hidden = true;
          btn.disabled = false;
          btn.textContent = '다시 만들기';
          state.drafts = true;
          state.draft = 0;
          el.querySelector('#drafts').hidden = false;
          drawDrafts();
          draw();
          toast('시안 3개를 만들었어요. 마음에 드는 걸 골라 보세요');
        }, 300);
      }
      next();
    });

    // ---------- 3. 내 포스터 올리기 ----------
    el.querySelector('#pickImg').addEventListener('click', function () { el.querySelector('#file').click(); });
    el.querySelector('#file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () { state.img = img; draw(); toast('포스터를 올렸어요'); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    el.querySelector('#band').addEventListener('change', function (e) { state.band = e.target.checked; draw(); });

    function drawUpload(g, p) {
      const img = state.img;
      // 4:5 칸을 꽉 채우도록 가운데를 잘라서 넣어요
      const s = Math.max(1080 / img.width, 1350 / img.height);
      const w = img.width * s, h = img.height * s;
      g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1350);
      g.drawImage(img, (1080 - w) / 2, (1350 - h) / 2, w, h);
      if (!state.band) return;
      g.fillStyle = 'rgba(25,31,40,0.88)'; g.fillRect(0, 1180, 1080, 170);
      g.fillStyle = '#FFFFFF'; fitText(g, p.name + '  ' + p.period, 760, 52, 800);
      g.fillText(p.name + '  ' + p.period, 60, 1258);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = '500 32px ' + F;
      g.fillText('광주 동구 ' + p.addr + ' · 충장로 팝업 거리', 60, 1310);
      g.fillStyle = '#FFFFFF'; g.font = '800 40px ' + F; g.textAlign = 'right';
      g.fillText('충장팝', 1020, 1285); g.textAlign = 'left';
    }

    function placeholder(g, title, sub) {
      g.fillStyle = '#F2F4F6'; g.fillRect(0, 0, 1080, 1350);
      g.strokeStyle = '#D1D6DB'; g.lineWidth = 6; g.setLineDash([24, 18]);
      roundRect(g, 60, 60, 960, 1230, 40); g.stroke(); g.setLineDash([]);
      g.textAlign = 'center';
      g.fillStyle = '#4E5968'; g.font = '700 60px ' + F; g.fillText(title, 540, 650);
      g.fillStyle = '#8B95A1'; g.font = '500 40px ' + F; g.fillText(sub, 540, 730);
      g.textAlign = 'left';
    }

    // ---------- 게시글 문구 ----------
    function caption(p) {
      const where = '광주 동구 ' + p.addr + ' 충장로 팝업 거리';
      const tag = '#충장팝 #충장로 #광주팝업 #' + p.name.replace(/\s/g, '') + ' #' + p.cat.split('·')[0];
      const head = state.mode === 'auto' && state.drafts ? line(p) + '\n\n' : '';
      if (state.tone === 'info') {
        return head + p.name + ' 팝업스토어가 광주에 처음 열려요.\n\n' +
          '기간  ' + p.period + '\n' +
          '장소  ' + where + '\n' +
          '시간  매일 11:00 – 21:00\n\n' +
          '현장에서만 만날 수 있는 ' + p.cat + ' 제품과 한정 굿즈를 준비했어요.\n\n' + tag;
      }
      return head + '광주에서도 ' + p.name + ' 볼 수 있어요.\n' +
        '서울까지 안 가도 돼요, 충장로로 오세요.\n\n' +
        p.period + ' 동안만 열어요.\n' +
        '친구랑 같이 오면 작은 선물도 있어요.\n\n' +
        where + '\n\n' + tag;
    }

    // ---------- 큰 포스터 그리기 ----------
    function draw() {
      const p = place();
      const g = canvas.getContext('2d');
      g.textAlign = 'left';
      g.globalAlpha = 1;
      if (state.mode === 'basic') drawBasic(g, p);
      else if (state.mode === 'auto') {
        if (state.drafts) drawDraft(g, p, state.draft);
        else placeholder(g, '분위기를 고르고', '시안 3개 만들기를 눌러 보세요');
      } else {
        if (state.img) drawUpload(g, p);
        else placeholder(g, '사진을 골라 주세요', '4:5 (1080×1350) 사진이 가장 잘 맞아요');
      }
      el.querySelector('#copy').textContent = caption(p);
      el.querySelector('#save').disabled = (state.mode === 'auto' && !state.drafts) || (state.mode === 'upload' && !state.img);
    }

    // ---------- 저장, 인스타 소개 신청, 복사 ----------
    el.querySelector('#save').addEventListener('click', function () {
      const p = place();
      const a = document.createElement('a');
      a.download = '충장팝_' + p.name + '_포스터.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      toast('포스터 이미지를 저장했어요');
    });

    // 충장팝 인스타 소개 신청 (작업기록: '우선 해 보고 확정'. 시연용이라 신청 내용은 저장하지 않아요)
    el.querySelector('#insta').addEventListener('change', function (e) {
      state.insta = e.target.checked;
      toast(state.insta ? '충장팝 인스타 소개 신청을 받았어요' : '소개 신청을 취소했어요');
    });

    el.querySelector('#copyBtn').addEventListener('click', function () {
      const text = el.querySelector('#copy').textContent;
      function fallback() {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove();
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(fallback);
      else fallback();
      toast('문구를 복사했어요');
    });

    // 고른 팝업 칩이 옆으로 숨어 있으면 보이게 옮겨요 (글씨체가 바뀌면 칩 너비도 바뀌어서 한 번 더)
    function showChip() {
      const chip = el.querySelector('#pops .chip.on');
      const box = el.querySelector('#pops');
      if (!chip || !box) return;
      const left = chip.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
      box.scrollLeft = Math.max(0, left - 16);
    }

    // 글씨체가 다 받아진 뒤에 그려야 포스터 글씨가 예쁘게 나와요
    draw();
    showChip();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(); if (state.drafts) drawDrafts(); showChip(); });
  },
};
