// 매칭 화면: 조건을 고르면 빈 상가를 적합도 순으로 추천해요
SCREENS.match = {
  render: function (el) {
    const want = { area: 'mid', period: 14, budget: 18, near: '패션' };

    const AREA = { small: [0, 40, '40㎡ 이하'], mid: [40, 70, '40~70㎡'], large: [70, 100, '70~100㎡'], xl: [100, 999, '100㎡ 이상'] };

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">빈 상가 매칭</div><h1>어떤 공간이 필요하세요?</h1></div></div>' +
      '<div class="section"><div class="card">' +
        '<div class="field"><label>면적</label><div class="chips" data-k="area">' +
          Object.keys(AREA).map(function (k) { return '<button class="chip' + (k === want.area ? ' on' : '') + '" data-v="' + k + '">' + AREA[k][2] + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label>운영 기간</label><div class="chips" data-k="period">' +
          [[7, '1주'], [14, '2주'], [30, '한 달']].map(function (p) { return '<button class="chip' + (p[0] === want.period ? ' on' : '') + '" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label>하루 임대 예산</label>' +
          '<div class="range-val" id="budgetVal"></div>' +
          '<input class="range" type="range" min="8" max="30" step="1" value="' + want.budget + '" id="budget">' +
          '<div class="hint"><span>8만원</span><span>30만원</span></div>' +
        '</div>' +
        '<div class="field"><label>함께 있으면 좋은 업종</label><div class="chips" data-k="near">' +
          ['패션', '카페', '문화', '상관없음'].map(function (n) { return '<button class="chip' + (n === want.near ? ' on' : '') + '" data-v="' + n + '">' + n + '</button>'; }).join('') +
        '</div></div>' +
      '</div></div>' +
      '<div class="bottom-cta"><button class="btn" id="find">추천 상가 보기</button></div>' +
      '<div id="result"></div>';

    const budgetVal = el.querySelector('#budgetVal');
    function showBudget() { budgetVal.textContent = want.budget + '만원'; }
    showBudget();

    el.querySelector('#budget').addEventListener('input', function (e) {
      want.budget = Number(e.target.value);
      showBudget();
    });

    el.querySelectorAll('.chips[data-k]').forEach(function (group) {
      group.querySelectorAll('.chip').forEach(function (c) {
        c.addEventListener('click', function () {
          const k = group.dataset.k;
          want[k] = k === 'period' ? Number(c.dataset.v) : c.dataset.v;
          group.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        });
      });
    });

    // ---------- 적합도 점수 계산 (100점 만점) ----------
    // 면적 35점 + 예산 30점 + 주변 업종 20점 + 유동인구 15점
    function score(p) {
      const a = AREA[want.area];
      let areaS;
      if (p.area >= a[0] && p.area < a[1]) areaS = 35;
      else { const gap = Math.min(Math.abs(p.area - a[0]), Math.abs(p.area - a[1])); areaS = Math.max(0, 35 - gap * 0.6); }

      const budgetS = p.rent <= want.budget ? 30 : Math.max(0, 30 - (p.rent - want.budget) * 5);
      const nearS = want.near === '상관없음' ? 16 : (p.near.indexOf(want.near) !== -1 ? 20 : 6);
      const trafficS = Math.min(15, p.traffic / 10400 * 15);
      const floorPenalty = p.floor > 1 ? 4 : 0;

      const total = Math.round(areaS + budgetS + nearS + trafficS - floorPenalty);
      const reasons = [];
      if (areaS >= 35) reasons.push('면적 딱 맞음');
      if (p.rent <= want.budget) reasons.push('예산 안');
      else reasons.push('예산 ' + (p.rent - want.budget) + '만원 초과');
      if (want.near !== '상관없음' && p.near.indexOf(want.near) !== -1) reasons.push(want.near + ' 인근');
      if (p.traffic >= 9000) reasons.push('유동인구 많음');
      if (p.floor > 1) reasons.push(p.floor + '층');
      return { total: Math.max(0, Math.min(99, total)), reasons: reasons };
    }

    el.querySelector('#find').addEventListener('click', function () {
      const list = PLACES.filter(function (p) { return p.type === 'empty'; })
        .map(function (p) { const s = score(p); return { p: p, s: s }; })
        .sort(function (a, b) { return b.s.total - a.s.total; });

      el.querySelector('#result').innerHTML =
        '<div class="section" style="margin-top:4px"><div style="font-size:17px;font-weight:700;padding:8px 4px 4px">추천 상가 ' + list.length + '곳</div>' +
        '<div style="font-size:13px;color:var(--muted);padding:0 4px 8px">' + want.period + '일 기준 예상 임대료를 함께 보여드려요</div>' +
        list.map(function (x, i) {
          const p = x.p;
          return '<div class="card tap" data-id="' + p.id + '" style="' + (i === 0 ? 'border:1.5px solid var(--brand)' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
              '<div><div style="font-size:16px;font-weight:600">' + p.name + '</div>' +
              '<div class="card-sub">' + p.cat + ' · 하루 ' + p.rent + '만원</div></div>' +
              '<div class="score">' + x.s.total + '<small>점</small></div>' +
            '</div>' +
            '<div class="reasons">' + x.s.reasons.map(function (r) { return '<span class="tag' + (r.indexOf('초과') !== -1 ? '' : ' brand') + '">' + r + '</span>'; }).join('') + '</div>' +
            '<div style="display:flex;justify-content:space-between;margin-top:14px;padding-top:14px;border-top:1px solid var(--line);font-size:14px">' +
              '<span style="color:var(--sub)">' + want.period + '일 임대료</span><b>' + fmt(p.rent * want.period) + '만원</b>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>' +
        '<div class="bottom-cta"><button class="btn" id="ask">1순위 상가 문의하기</button></div>';

      el.querySelector('#ask').addEventListener('click', function () { toast('건물주에게 문의를 보냈어요'); });
      // 추천 카드를 누르면 그 상가의 상세 창이 올라와요
      el.querySelectorAll('#result .card[data-id]').forEach(function (c) {
        c.addEventListener('click', function () { openPlace(c.dataset.id); });
      });
      el.querySelector('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  },
};
