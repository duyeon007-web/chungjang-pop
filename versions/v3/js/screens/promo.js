// 홍보 화면: 팝업을 고르면 인스타그램 포스터(1080×1350)와 소개 문구를 만들어줘요
SCREENS.promo = {
  render: function (el) {
    const popups = PLACES.filter(function (p) { return p.type !== 'empty'; });
    // 처음 고를 팝업: 주소에 ?id= 가 있으면 그 팝업, 청년 창업자는 내 팝업, 나머지는 첫 번째
    const qid = (location.hash.split('id=')[1] || '').split('&')[0];
    const first = popups.some(function (p) { return p.id === qid; }) ? qid
      : (getRole() === 'youth' ? ME.youth.popupId : popups[0].id);
    const state = { id: first, style: 'red', tone: 'info' };

    const STYLES = { red: '레드', light: '화이트', dark: '다크' };
    const TONES = { info: '정보 위주', friendly: '친근하게' };

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">홍보물 만들기</div><h1>인스타 포스터</h1></div></div>' +
      '<div style="background:var(--card);padding:0 16px 14px">' +
        '<div class="chips scroll" id="pops">' +
          popups.map(function (p) { return '<button class="chip' + (p.id === state.id ? ' on' : '') + '" data-v="' + p.id + '">' + p.name + '</button>'; }).join('') +
        '</div>' +
      '</div>' +
      '<div class="section"><div class="card">' +
        '<div class="poster-wrap"><canvas id="poster" width="1080" height="1350"></canvas></div>' +
        '<div class="chips" id="styles" style="margin-top:14px;justify-content:center">' +
          Object.keys(STYLES).map(function (k) { return '<button class="chip' + (k === state.style ? ' on' : '') + '" data-v="' + k + '">' + STYLES[k] + '</button>'; }).join('') +
        '</div>' +
        '<div style="margin-top:16px"><button class="btn gray" id="save"><span class="ico" data-icon="download"></span>이미지 저장</button></div>' +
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

    function pick(groupId, key) {
      el.querySelectorAll('#' + groupId + ' .chip').forEach(function (c) {
        c.addEventListener('click', function () {
          state[key] = c.dataset.v;
          el.querySelectorAll('#' + groupId + ' .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
          draw();
        });
      });
    }
    pick('pops', 'id'); pick('styles', 'style'); pick('tones', 'tone');

    // ---------- 게시글 문구 ----------
    function caption(p) {
      const where = '광주 동구 ' + p.addr + ' 충장로 팝업 거리';
      const tag = '#충장팝 #충장로 #광주팝업 #' + p.name.replace(/\s/g, '') + ' #' + p.cat.split('·')[0];
      if (state.tone === 'info') {
        return p.name + ' 팝업스토어가 광주에 처음 열려요.\n\n' +
          '기간  ' + p.period + '\n' +
          '장소  ' + where + '\n' +
          '시간  매일 11:00 – 21:00\n\n' +
          '현장에서만 만날 수 있는 ' + p.cat + ' 제품과 한정 굿즈를 준비했어요.\n\n' + tag;
      }
      return '광주에서도 ' + p.name + ' 볼 수 있어요.\n' +
        '서울까지 안 가도 돼요, 충장로로 오세요.\n\n' +
        p.period + ' 동안만 열어요.\n' +
        '친구랑 같이 오면 작은 선물도 있어요.\n\n' +
        where + '\n\n' + tag;
    }

    // ---------- 포스터 그리기 ----------
    function draw() {
      const p = PLACES.find(function (x) { return x.id === state.id; });
      const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      const theme = {
        red:   { bg: brand, fg: '#FFFFFF', sub: 'rgba(255,255,255,0.75)', accent: '#FFFFFF' },
        light: { bg: '#FFFFFF', fg: '#191F28', sub: '#6B7684', accent: brand },
        dark:  { bg: '#191F28', fg: '#FFFFFF', sub: 'rgba(255,255,255,0.6)', accent: brand },
      }[state.style];

      const c = el.querySelector('#poster');
      const g = c.getContext('2d');
      const F = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';

      g.fillStyle = theme.bg; g.fillRect(0, 0, 1080, 1350);

      // 위: 작은 머리글
      g.fillStyle = theme.accent; g.fillRect(90, 110, 64, 8);
      g.fillStyle = theme.sub; g.font = '600 38px ' + F;
      g.fillText('CHUNGJANG POP-UP', 90, 190);

      // 가운데: 팝업 이름 (길면 두 줄)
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

      // 아래: 기간, 장소
      g.fillStyle = theme.fg; g.font = '700 84px ' + F;
      g.fillText(p.period, 90, 1080);
      g.font = '500 42px ' + F; g.fillStyle = theme.sub;
      g.fillText('광주 동구 ' + p.addr + ' · 충장로 팝업 거리', 90, 1150);

      // 맨 아래 선 + 로고 글자
      g.fillStyle = theme.sub; g.fillRect(90, 1220, 900, 2);
      g.fillStyle = theme.fg; g.font = '800 40px ' + F;
      g.fillText('충장팝', 90, 1285);
      g.font = '500 32px ' + F; g.fillStyle = theme.sub;
      g.textAlign = 'right'; g.fillText('매일 11:00 – 21:00', 990, 1285); g.textAlign = 'left';

      el.querySelector('#copy').textContent = caption(p);
    }

    // ---------- 저장, 복사 ----------
    el.querySelector('#save').addEventListener('click', function () {
      const p = PLACES.find(function (x) { return x.id === state.id; });
      const a = document.createElement('a');
      a.download = '충장팝_' + p.name + '_포스터.png';
      a.href = el.querySelector('#poster').toDataURL('image/png');
      a.click();
      toast('포스터 이미지를 저장했어요');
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(); showChip(); });
  },
};
