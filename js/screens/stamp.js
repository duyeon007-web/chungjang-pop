// 스탬프 화면 (방문객용): 코스의 팝업에서 QR을 찍어 스탬프를 모으고 쿠폰을 받아요
// 스탬프 기록 = "브랜드 팝업 손님이 옆 청년 팝업으로 넘어갔다"는 데이터예요.
SCREENS.stamp = {
  render: function (el) {
    const course = TOUR.course.map(function (id) { return PLACES.find(function (p) { return p.id === id; }); });
    let fresh = null; // 방금 찍은 스탬프 (살짝 튀어오르게)

    function draw() {
      const n = myStamps.length;
      const total = course.length;
      const next = course.find(function (p) { return myStamps.indexOf(p.id) === -1; });

      el.innerHTML =
        '<div class="top">' +
          '<div><div class="eyebrow">' + TOUR.period + ' · 충장로 팝업 거리</div><h1>스탬프 투어</h1></div>' +
          '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES.visitor + '</a>' +
        '</div>' +

        '<div class="section"><div class="card">' +
          '<div class="label">모은 스탬프</div>' +
          '<div class="big" style="margin-top:4px">' + n + '<small>/ ' + total + '개</small></div>' +
          '<div class="progress"><i style="width:' + Math.round(n / total * 100) + '%"></i></div>' +
          '<div class="stamps">' + course.map(function (p) {
            const got = myStamps.indexOf(p.id) !== -1;
            return '<div class="stamp tap' + (got ? ' got' : '') + (p.id === fresh ? ' new' : '') + '" data-id="' + p.id + '">' +
              '<i>' + (got ? '<span class="ico" data-icon="check"></span>'
                       : (typeof LOGOS !== 'undefined' && LOGOS[p.id] ? '<svg viewBox="0 0 48 48" aria-hidden="true">' + LOGOS[p.id] + '</svg>' : p.name.charAt(0))) + '</i>' +
              '<b>' + p.name + '</b><span>' + (p.type === 'brand' ? '브랜드' : '청년') + '</span></div>';
          }).join('') + '</div>' +
        '</div></div>' +

        // 스탬프 받는 법 (작업기록: 매장 QR + 현재 위치 확인, 매장당 1개, 횟수·시간 제한 없음)
        '<div class="section"><div class="card">' +
          '<div class="card-title">스탬프는 이렇게 받아요</div>' +
          '<ol class="howto">' +
            '<li><b>1</b><span>매장 입구의 QR을 찍어요</span></li>' +
            '<li><b>2</b><span>지금 충장로에 있는지 위치를 확인해요</span></li>' +
            '<li><b>3</b><span>매장마다 1개씩 찍혀요</span></li>' +
          '</ol>' +
        '</div></div>' +

        '<div class="section"><div class="card" style="padding:4px 20px">' + TOUR.rewards.map(function (r) {
          const ok = n >= r.need;
          return '<div class="list-item">' +
            '<span class="reward-ico' + (ok ? ' on' : '') + '"><span class="ico" data-icon="gift"></span></span>' +
            '<div class="list-body"><div class="name">' + r.text + '</div><div class="meta">스탬프 ' + r.need + '개 · ' + r.by + ' 제공</div></div>' +
            '<div class="list-end"' + (ok ? ' style="color:var(--brand)"' : ' style="color:var(--muted);font-weight:500"') + '>' +
              (ok ? '받았어요' : (r.need - n) + '개 남았어요') + '</div>' +
          '</div>';
        }).join('') + '</div></div>' +

        '<div class="bottom-cta">' + (next
          ? '<button class="btn" id="scan"><span class="ico" data-icon="qr"></span>매장 QR 찍기</button>'
          : '<button class="btn gray" id="again">다 모았어요 · 처음부터 다시</button>') +
        '</div>';

      fillIcons(el);

      el.querySelectorAll('.stamp').forEach(function (s) {
        s.addEventListener('click', function () { openPlace(s.dataset.id); });
      });

      const scan = el.querySelector('#scan');
      if (scan) scan.addEventListener('click', function () { openScan(next); });

      const again = el.querySelector('#again');
      if (again) again.addEventListener('click', function () {
        myStamps.length = 0;
        TOUR.start.forEach(function (id) { myStamps.push(id); });
        fresh = null;
        draw();
      });
    }

    // QR 찍기 (시연용): 카메라 화면 흉내 → 1.4초 뒤 코스 순서상 다음 매장 스탬프가 찍혀요
    function openScan(p) {
      const sheet = openSheet(
        '<div class="scan"><span class="ico" data-icon="qr"></span><i></i></div>' +
        '<div class="sheet-title" style="text-align:center;margin-top:20px" id="scan-title">매장 입구 QR을 비춰 주세요</div>' +
        '<div class="card-sub" style="text-align:center" id="scan-sub">' + p.name + ' 앞이에요</div>' +
        '<button class="btn gray" id="cancel" style="margin-top:20px">닫기</button>'
      );
      // 시연용: 0.9초 뒤 QR 확인 → 위치 확인 문구로 바뀌고, 1.8초 뒤 스탬프가 찍혀요
      // (실제 서비스에서는 휴대폰 위치가 충장로 근처인지 확인해요. 건물이 빽빽해 오차가 있으니 반경은 넉넉하게,
      //  위치를 못 받는 경우엔 QR만으로도 찍히게 해요)
      const step = setTimeout(function () {
        if (!document.body.contains(sheet)) return;
        sheet.querySelector('#scan-title').textContent = '위치를 확인하고 있어요';
        sheet.querySelector('#scan-sub').textContent = '충장로 근처예요';
      }, 900);
      const timer = setTimeout(function () {
        if (!document.body.contains(sheet)) return;
        myStamps.push(p.id);
        fresh = p.id;
        closeSheet();
        draw();
        const before = myStamps.length - 1;
        const reward = TOUR.rewards.find(function (r) { return before < r.need && myStamps.length >= r.need; });
        toast(reward ? '쿠폰이 도착했어요 · ' + reward.text : p.name + ' 스탬프를 찍었어요');
      }, 1800);
      sheet.querySelector('#cancel').addEventListener('click', function () { clearTimeout(step); clearTimeout(timer); closeSheet(); });
    }

    draw();
  },
};
