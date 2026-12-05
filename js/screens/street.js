// 거리 화면 (홈): 지도 + 팝업·빈 상가 목록
SCREENS.street = {
  map: null,

  render: function (el) {
    const self = this;
    const role = getRole();
    let filter = 'all';
    // 방문객에게는 빈 상가가 필요 없어서 숨겨요
    const showEmpty = role !== 'visitor';
    const shown = PLACES.filter(function (p) { return showEmpty || p.type !== 'empty'; });

    const brands = PLACES.filter(function (p) { return p.type === 'brand' && !p.soon; });
    const youths = PLACES.filter(function (p) { return p.type === 'youth'; });
    const empties = PLACES.filter(function (p) { return p.type === 'empty'; });
    const todayTotal = PLACES.reduce(function (s, p) { return s + (p.today || 0); }, 0);

    // 역할에 따라 위쪽 안내 버튼이 달라져요
    const cta = {
      brand: { text: '내 브랜드에 맞는 상가 찾기', href: '#/match' },
      youth: { text: '청년 팝업 신청하기', href: '#/apply' },
      owner: { text: '내 상가 등록하기', href: '#/apply?owner' },
      visitor: { text: '스탬프 모으고 쿠폰 받기', href: '#/stamp' },
    }[role];
    const soonCount = PLACES.filter(function (p) { return p.soon; }).length;

    el.innerHTML =
      '<div class="top">' +
        '<div><div class="eyebrow">' + dateLabel(0) + ' · 광주 동구 충장로</div><h1>팝업 거리</h1></div>' +
        '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES[role] + '</a>' +
      '</div>' +
      '<div class="stats">' +
        '<div><span class="label">운영 중 팝업</span><b>' + (brands.length + youths.length) + '곳</b></div>' +
        (showEmpty ? '<div><span class="label">빈 상가</span><b>' + empties.length + '곳</b></div>'
                   : '<div><span class="label">오픈 예정</span><b>' + soonCount + '곳</b></div>') +
        '<div><span class="label">오늘 방문</span><b data-count="' + todayTotal + '">' + fmt(todayTotal) + '</b></div>' +
      '</div>' +
      '<div class="map" id="map"></div>' +
      '<div class="legend">' +
        '<span><i style="background:var(--brand)"></i>브랜드 팝업</span>' +
        '<span><i style="background:var(--dark)"></i>청년 팝업</span>' +
        (showEmpty ? '<span><i style="background:#fff;border:2px solid #8B95A1"></i>빈 상가</span>' : '') +
      '</div>' +
      '<div class="section">' +
        '<a class="card" href="' + cta.href + '" style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px">' +
          '<b style="font-size:15px">' + cta.text + '</b><span class="ico" data-icon="right" style="color:var(--muted)"></span>' +
        '</a>' +
      '</div>' +
      '<div class="section">' +
        '<div class="chips scroll" id="chips">' +
          '<button class="chip on" data-f="all">전체</button>' +
          '<button class="chip" data-f="brand">브랜드 팝업 ' + PLACES.filter(function (p) { return p.type === 'brand'; }).length + '</button>' +
          '<button class="chip" data-f="youth">청년 팝업 ' + youths.length + '</button>' +
          (showEmpty ? '<button class="chip" data-f="empty">빈 상가 ' + empties.length + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="section"><div class="card" style="padding:4px 20px" id="list"></div></div>';

    // ---------- 목록 ----------
    function drawList() {
      const items = shown.filter(function (p) { return filter === 'all' || p.type === filter; });
      el.querySelector('#list').innerHTML = items.map(function (p) {
        let tag, end;
        if (p.type === 'empty') {
          tag = '<span class="tag">빈 상가</span>';
          end = '하루 ' + p.rent + '만원<div class="meta">' + p.cat + '</div>';
        } else {
          tag = p.type === 'brand' ? '<span class="tag brand">브랜드</span>' : '<span class="tag youth">청년</span>';
          end = p.soon ? '<span style="color:var(--muted)">오픈 예정</span><div class="meta">' + p.period + '</div>'
                       : fmt(p.today) + '명<div class="meta">오늘 방문</div>';
        }
        return '<div class="list-item tap" data-id="' + p.id + '">' + thumbHTML(p) +
          '<div class="list-body"><div class="name">' + p.name + '</div>' +
          '<div class="meta">' + tag + ' ' + (p.type === 'empty' ? p.near.join('·') + ' 인근' : p.cat + ' · ' + p.period) + '</div></div>' +
          '<div class="list-end">' + end + '</div></div>';
      }).join('');
      fillIcons(el.querySelector('#list'));

      // 목록을 누르면: 지도가 그 위치로 이동하고, 상세 창이 올라와요
      el.querySelectorAll('.list-item').forEach(function (row) {
        row.addEventListener('click', function () { focus(row.dataset.id); openPlace(row.dataset.id); });
      });
      drawPins();
    }

    el.querySelectorAll('#chips .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        filter = c.dataset.f;
        el.querySelectorAll('#chips .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        drawList();
      });
    });

    // ---------- 지도 ----------
    const markers = {};
    let layer = null;

    function drawPins() {
      if (!self.map) return;
      if (layer) layer.remove();
      layer = L.layerGroup().addTo(self.map);
      shown.forEach(function (p) {
        if (filter !== 'all' && p.type !== filter) return;
        const m = L.marker([p.lat, p.lng], {
          icon: L.divIcon({ className: '', html: '<div class="pin ' + p.type + '" id="pin-' + p.id + '"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
        }).addTo(layer);
        m.bindTooltip(p.name, { direction: 'top', offset: [0, -8] });
        m.on('click', function () { focus(p.id, true); openPlace(p.id); });
        markers[p.id] = m;
      });
    }

    // 지도에서 그 장소를 가운데로 옮기고 핀을 크게 (keepScroll: 지도에서 눌렀을 땐 화면을 움직이지 않아요)
    function focus(id, keepScroll) {
      const p = PLACES.find(function (x) { return x.id === id; });
      if (self.map) self.map.setView([p.lat, p.lng], 18, { animate: true });
      document.querySelectorAll('.pin').forEach(function (x) { x.classList.remove('active'); });
      const pin = document.getElementById('pin-' + id);
      if (pin) pin.classList.add('active');
      if (markers[id]) markers[id].openTooltip();
      if (!keepScroll) el.closest('.view').scrollTo({ top: 0, behavior: 'smooth' });
    }
    // 상세 창 안의 "바로 옆 팝업"을 눌렀을 때도 지도가 따라가게
    self.focusPin = function (id) { focus(id, true); };

    if (window.L) {
      // 지도는 화면이 그려진 뒤에 만들어야 크기가 맞아요
      setTimeout(function () {
        self.map = L.map('map', { zoomControl: false, attributionControl: true }).setView(MAP_CENTER, 17);
        // 무료 지도: OpenStreetMap (출처 표기를 꼭 남겨야 해요)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap',
        }).addTo(self.map);
        drawPins();
      }, 0);
    } else {
      el.querySelector('#map').innerHTML = '<div style="padding:110px 0;text-align:center;color:var(--muted);font-size:14px">지도를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</div>';
    }

    drawList();
    countUp(el);
  },

  leave: function () {
    if (this.map) { this.map.remove(); this.map = null; }
    this.focusPin = null;
  },
};
