// 둘러보기 화면 (방문객용 첫 화면): 덜 붐비는 팝업, 걸어서 도는 코스, 오시는 길
SCREENS.visit = {
  timer: null,

  render: function (el) {
    const self = this;
    const open = PLACES.filter(function (p) { return p.type !== 'empty' && !p.soon; });
    const course = TOUR.course.map(function (id) { return PLACES.find(function (p) { return p.id === id; }); });

    // 덜 붐비는 순서로 한 번만 정렬해요 (숫자가 바뀔 때마다 순서가 바뀌면 눈이 어지러워요)
    const calm = open.slice().sort(function (a, b) {
      return CROWD[a.id] / (a.type === 'brand' ? 40 : 12) - CROWD[b.id] / (b.type === 'brand' ? 40 : 12);
    });

    // 오늘 소식: 소식이 있는 팝업(빨간 테두리)을 앞에
    const stories = open.slice().sort(function (a, b) { return (b.news ? 1 : 0) - (a.news ? 1 : 0); });

    // 코스 길이: 지도 좌표 사이 거리를 더해요. 걷는 속도는 1분에 약 67m(시속 4km)로 잡았어요.
    let meters = 0;
    for (let i = 1; i < course.length; i++) meters += distance(course[i - 1], course[i]);
    meters = Math.round(meters / 10) * 10;
    const minutes = Math.max(1, Math.round(meters / 67));

    // 충장로 가운데로 길찾기 (카카오맵)
    const wayUrl = 'https://map.kakao.com/link/to/' + encodeURIComponent('충장로 팝업 거리') + ',' + MAP_CENTER[0] + ',' + MAP_CENTER[1];

    el.innerHTML =
      '<div class="top">' +
        '<div><div class="eyebrow">' + dateLabel(0) + ' · 광주 동구 충장로</div><h1>팝업 구경하기</h1></div>' +
        '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES.visitor + '</a>' +
      '</div>' +
      '<div class="stats">' +
        '<div><span class="label">열린 팝업</span><b>' + open.length + '곳</b></div>' +
        '<div><span class="label">운영 시간</span><b>11–21시</b></div>' +
        '<div><span class="label">내 스탬프</span><b>' + myStamps.length + '/' + TOUR.course.length + '</b></div>' +
      '</div>' +

      // 오늘 소식 (가로로 넘겨요)
      '<div class="stories">' + stories.map(function (p) {
        return '<div class="story tap" data-id="' + p.id + '">' + thumbHTML(p, 56) + '<span>' + p.name + '</span></div>';
      }).join('') + '</div>' +

      // 지금 덜 붐비는 곳 (출입 센서 인원)
      '<div class="section"><div class="card" style="padding-bottom:6px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div class="card-title">지금 덜 붐비는 곳</div>' +
          '<span class="label"><span class="live-dot pulse"></span>입구 센서</span>' +
        '</div>' +
        '<div style="margin-top:6px">' + calm.slice(0, 4).map(function (p) {
          return '<div class="list-item tap" data-id="' + p.id + '">' + thumbHTML(p, 44) +
            '<div class="list-body"><div class="name">' + p.name + '</div>' +
            '<div class="meta">' + (p.type === 'brand' ? '<span class="tag brand">브랜드</span>' : '<span class="tag youth">청년</span>') + ' ' + p.cat + '</div></div>' +
            '<div class="list-end"><span id="crowd-' + p.id + '"></span><div class="meta" id="level-' + p.id + '"></div></div>' +
          '</div>';
        }).join('') + '</div>' +
      '</div></div>' +

      // 추천 코스: 브랜드 팝업 → 바로 옆 청년 팝업
      '<div class="section"><div class="card">' +
        '<div class="card-title">걸어서 둘러보기</div>' +
        '<div class="card-sub">' + course.length + '곳 · 약 ' + fmt(meters) + 'm · 걸어서 ' + minutes + '분</div>' +
        '<div class="course">' + course.map(function (p, i) {
          const got = myStamps.indexOf(p.id) !== -1;
          return '<div class="stop tap ' + p.type + (got ? ' got' : '') + '" data-id="' + p.id + '">' +
            '<span class="no">' + (got ? '<span class="ico" data-icon="check"></span>' : (i + 1)) + '</span>' +
            '<div class="list-body"><div class="name">' + p.name + '</div>' +
            '<div class="meta">' + (p.type === 'youth' ? '바로 옆 청년 팝업 · ' : '') + p.cat + '</div></div>' +
            (got ? '<span class="label">스탬프</span>' : '') +
          '</div>';
        }).join('') + '</div>' +
        '<a class="btn" href="#/stamp" style="margin-top:16px"><span class="ico" data-icon="ticket"></span>스탬프 투어 하기</a>' +
      '</div></div>' +

      // 오시는 길
      '<div class="section"><div class="card">' +
        '<div class="card-title">오시는 길</div>' +
        '<dl class="rows" style="margin-top:8px">' +
          '<div><dt>지하철</dt><dd>1호선 금남로4가역 · 문화전당역</dd></div>' +
          '<div><dt>위치</dt><dd>광주 동구 충장로1가 – 5가</dd></div>' +
        '</dl>' +
        '<a class="btn gray" href="' + wayUrl + '" target="_blank" rel="noopener" style="margin-top:12px"><span class="ico" data-icon="mapPin"></span>카카오맵 길찾기</a>' +
      '</div></div>';

    el.querySelectorAll('[data-id]').forEach(function (row) {
      row.addEventListener('click', function () { openPlace(row.dataset.id); });
    });

    // ---------- 붐비는 정도 숫자 갱신 ----------
    function paint() {
      calm.slice(0, 4).forEach(function (p) {
        const lv = crowdLevel(p);
        el.querySelector('#crowd-' + p.id).textContent = CROWD[p.id] + '명';
        const lvEl = el.querySelector('#level-' + p.id);
        lvEl.textContent = lv.text;
        lvEl.style.color = lv.cls ? 'var(--brand)' : '';
      });
    }

    // 시연 모드: 몇 초마다 한두 명씩 들어오고 나가요.
    // 센서가 연결되면(SENSOR.url) 모노하우스는 실제 숫자(입장 누적 - 퇴장 누적)를 써요.
    function tick() {
      Object.keys(CROWD).forEach(function (id) {
        const p = PLACES.find(function (x) { return x.id === id; });
        const cap = p.type === 'brand' ? 40 : 12;
        const d = Math.round((Math.random() - 0.5) * (p.type === 'brand' ? 4 : 2));
        CROWD[id] = Math.min(cap + 4, Math.max(1, CROWD[id] + d));
      });
      if (SENSOR.url) {
        fetch(SENSOR.url, { cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (d) { CROWD[PERF.popupId] = Math.max(0, d.in - d.out); paint(); })
          .catch(function () {});
      }
      paint();
      self.timer = setTimeout(tick, 3000 + Math.random() * 2000);
    }

    paint();
    self.timer = setTimeout(tick, 3000);
  },

  leave: function () {
    clearTimeout(this.timer);
  },
};

// 두 장소 사이 거리(m): 지구를 공처럼 보고 좌표로 계산해요
function distance(a, b) {
  const R = 6371000;
  const toRad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toRad;
  const dLng = (b.lng - a.lng) * toRad;
  const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
