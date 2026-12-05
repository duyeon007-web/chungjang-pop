// 내 팝업 화면 (청년 창업자용): 신청 진행 상황, 방문객, 옆 브랜드 팝업 효과
SCREENS.mypop = {
  chart: null,

  render: function (el) {
    const self = this;
    const me = ME.youth;
    const pop = PLACES.find(function (p) { return p.id === me.popupId; });
    const nb = PLACES.find(function (p) { return p.id === me.neighborId; });
    const today = me.week[me.week.length - 1];
    const weekSum = me.week.reduce(function (a, b) { return a + b; }, 0);
    // 그래프 아래 요일: 오늘을 기준으로 자동 계산 (마지막 칸은 '오늘')
    const dow = new Date().getDay();
    const weekLabels = me.week.map(function (_, i) {
      const back = me.week.length - 1 - i;
      return back === 0 ? '오늘' : WEEKDAYS[(dow - back + 7) % 7];
    });

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">' + me.team + ' · ' + pop.addr + '</div><h1>내 팝업</h1></div>' +
        '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES.youth + '</a></div>' +

      // 진행 상황
      '<div class="section"><div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div class="card-title">운영 중이에요</div><span class="tag brand">' + pop.period + '</span>' +
        '</div>' +
        '<div class="steps">' +
          me.steps.map(function (s, i) {
            const cls = i < me.stepNow ? 'is-done' : (i === me.stepNow ? 'is-now' : '');
            return '<div class="step ' + cls + '"><i></i><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
          }).join('') +
        '</div>' +
      '</div></div>' +

      // 방문객
      '<div class="section"><div class="card">' +
        '<div class="label">오늘 방문</div>' +
        '<div class="big" style="margin-top:4px"><span data-count="' + today + '">' + fmt(today) + '</span><small>명</small></div>' +
        '<div class="card-sub">최근 7일 동안 ' + fmt(weekSum) + '명이 왔어요</div>' +
        '<div style="height:150px;margin-top:14px"><canvas id="weekChart"></canvas></div>' +
      '</div></div>' +

      // 옆 브랜드 팝업 효과 (충장팝의 핵심: 브랜드 손님이 청년 팝업으로 이어져요)
      '<div class="section"><div class="card">' +
        '<div class="label">옆 브랜드 팝업 효과</div>' +
        '<div class="big" style="margin-top:4px;font-size:26px">' + nb.name + ' 손님 <span style="color:var(--brand)">' + me.fromBrand + '%</span>가<br>우리 팝업에 들렀어요</div>' +
        '<div class="list-item tap" id="nb" style="margin-top:12px;border-top:1px solid var(--line)">' +
          thumbHTML(nb) +
          '<div class="list-body"><div class="name">' + nb.name + '</div><div class="meta"><span class="tag brand">브랜드</span> 바로 옆 · ' + nb.cat + '</div></div>' +
          '<div class="list-end">' + fmt(nb.today) + '명<div class="meta">오늘 방문</div></div>' +
        '</div>' +
      '</div></div>' +

      // 매출과 지원
      '<div class="section"><div class="card" style="display:grid;grid-template-columns:1fr 1fr">' +
        '<div><div class="label">오픈 후 매출</div><div class="big" style="font-size:26px;margin-top:4px">' + fmt(me.sales) + '<small>만원</small></div></div>' +
        // 임대료는 영구 0원이 아니라 단계별 지원이에요 (docs/운영규칙_초안.md 1-5)
        '<div><div class="label">임대료</div><div class="big" style="font-size:26px;margin-top:4px">지원 중</div><div class="card-sub">시범 기간 지원</div></div>' +
      '</div></div>' +

      '<div class="bottom-cta btn-row">' +
        '<a class="btn gray" href="#/promo">홍보물 만들기</a>' +
        '<a class="btn" href="#/apply">다음 팝업 신청</a>' +
      '</div>';

    el.querySelector('#nb').addEventListener('click', function () { openPlace(nb.id); });
    countUp(el);

    if (window.Chart) {
      const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      self.chart = new Chart(el.querySelector('#weekChart'), {
        type: 'bar',
        data: {
          labels: weekLabels,
          datasets: [{
            data: me.week,
            backgroundColor: me.week.map(function (_, i) { return i === me.week.length - 1 ? brand : '#D1D6DB'; }),
            borderRadius: 5,
            barPercentage: 0.6,
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.raw + '명'; } } } },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8B95A1', font: { family: 'Pretendard Variable' } } },
            y: { display: false, beginAtZero: true },
          },
        },
      });
    }
  },

  leave: function () {
    if (this.chart) { this.chart.destroy(); this.chart = null; }
  },
};
