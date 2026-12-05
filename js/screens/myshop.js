// 내 상가 화면 (건물주용): 임대 수익, 내 상가 현황, 들어온 문의
SCREENS.myshop = {
  render: function (el) {
    const me = ME.owner;
    const running = me.shops.filter(function (s) { return s.status === 'running'; });
    const income = running.reduce(function (sum, s) { return sum + s.rent * s.days; }, 0);
    const yearly = Math.round(me.shops.reduce(function (sum, s) { return sum + s.rent * 365 * me.occupancy / 100; }, 0) / 100) * 100;

    // 문의 수락/거절 상태 (화면 안에서만 기억)
    const answered = {};

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">상가 ' + me.shops.length + '곳 등록</div><h1>내 상가</h1></div>' +
        '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES.owner + '</a></div>' +

      // 수익 요약
      '<div class="section"><div class="card">' +
        '<div class="label">이번 달 임대 수익</div>' +
        '<div class="big" style="margin-top:4px"><span data-count="' + income + '">' + fmt(income) + '</span><small>만원</small></div>' +
        '<div class="card-sub">팝업이 들어오기 전 ' + running[0].vacantBefore + '개월 동안은 0원이었어요</div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:16px;padding-top:16px;border-top:1px solid var(--line);font-size:14px">' +
          '<span style="color:var(--sub)">두 곳 모두 팝업을 받으면 1년에</span><b>약 ' + fmt(yearly) + '만원</b>' +
        '</div>' +
      '</div></div>' +

      // 내 상가 목록
      '<div class="section"><div class="card" style="padding:4px 20px">' +
        me.shops.map(function (s) {
          let body, end;
          if (s.status === 'running') {
            const p = PLACES.find(function (x) { return x.id === s.popupId; });
            body = '<span class="tag brand">운영 중</span> ' + p.name + ' · ' + p.period;
            end = fmt(s.rent * s.days) + '만원<div class="meta">' + s.days + '일 계약</div>';
          } else {
            body = '<span class="tag">비어 있음</span> ' + s.vacantMonths + '개월째';
            end = '문의 <span style="color:var(--brand)">' + me.inquiries.length + '</span>건<div class="meta">하루 ' + s.rent + '만원 희망</div>';
          }
          return '<div class="list-item tap" data-place="' + (s.popupId || s.placeId) + '">' +
            '<div class="thumb" style="background:var(--bg);color:' + (s.status === 'running' ? 'var(--brand)' : 'var(--muted)') + '"><span class="ico" data-icon="building"></span></div>' +
            '<div class="list-body"><div class="name">' + s.name + '</div>' +
            '<div class="meta">' + s.info + '</div>' +
            '<div class="meta" style="margin-top:4px">' + body + '</div></div>' +
            '<div class="list-end">' + end + '</div></div>';
        }).join('') +
      '</div></div>' +

      // 들어온 문의
      '<div class="section">' +
        '<div style="font-size:17px;font-weight:700;padding:8px 4px">들어온 문의 <span style="color:var(--brand)">' + me.inquiries.length + '</span></div>' +
        '<div id="inq"></div>' +
      '</div>' +

      '<div class="bottom-cta"><a class="btn gray" href="#/apply?owner"><span class="ico" data-icon="plus"></span>상가 더 등록하기</a></div>';

    function drawInquiries() {
      el.querySelector('#inq').innerHTML = me.inquiries.map(function (q) {
        const shop = me.shops.find(function (s) { return s.id === q.shopId; });
        const st = answered[q.id];
        const actions = st
          ? '<div style="margin-top:14px;font-size:14px;font-weight:600;color:' + (st === 'ok' ? 'var(--brand)' : 'var(--muted)') + '">' + (st === 'ok' ? '수락했어요. 계약서를 보내드릴게요' : '거절했어요') + '</div>'
          : '<div class="btn-row" style="margin-top:14px">' +
              '<button class="btn gray" style="height:44px;font-size:15px" data-no="' + q.id + '">거절</button>' +
              '<button class="btn" style="height:44px;font-size:15px" data-ok="' + q.id + '">수락</button>' +
            '</div>';
        return '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
            '<div><div style="font-size:16px;font-weight:600">' + q.from + '</div>' +
            '<div class="card-sub">' + q.cat + ' · ' + shop.name + '</div></div>' +
            '<div style="text-align:right"><div style="font-size:16px;font-weight:700">' + fmt(q.offer * q.days) + '만원</div>' +
            '<div class="card-sub">' + q.period + ' · ' + q.days + '일</div></div>' +
          '</div>' +
          (q.offer < shop.rent ? '<div class="reasons"><span class="tag">하루 ' + q.offer + '만원 제안 (희망보다 ' + (shop.rent - q.offer) + '만원 낮음)</span></div>' : '') +
          actions +
        '</div>';
      }).join('');

      el.querySelectorAll('[data-ok]').forEach(function (b) {
        b.addEventListener('click', function () {
          answered[b.dataset.ok] = 'ok';
          const q = me.inquiries.find(function (x) { return x.id === b.dataset.ok; });
          toast(q.from + '에 수락을 알렸어요');
          drawInquiries();
        });
      });
      el.querySelectorAll('[data-no]').forEach(function (b) {
        b.addEventListener('click', function () { answered[b.dataset.no] = 'no'; drawInquiries(); });
      });
    }

    drawInquiries();

    // 내 상가를 누르면 상세 창 (운영 중인 상가는 들어와 있는 팝업 정보)
    el.querySelectorAll('[data-place]').forEach(function (row) {
      row.addEventListener('click', function () { openPlace(row.dataset.place); });
    });
    countUp(el);
  },
};
