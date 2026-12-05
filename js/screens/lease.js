// 임대 현황 화면 (건물주용): 월별 수익, 입주 일정, 정산
// 브랜드의 성과(방문객 수·구매 전환율)는 일부러 보여주지 않아요. 건물주에게 필요한 건 돈과 일정이에요.
SCREENS.lease = {
  chart: null,

  render: function (el) {
    const self = this;
    const me = ME.owner;
    const m = me.monthly;
    const thisMonth = m.values[m.planFrom - 1];
    const nextMonth = m.values[m.planFrom];
    // 내 상가 화면과 같은 숫자를 써요 (팝업이 들어오기 전 비어 있던 기간)
    const vacantMonths = me.shops.find(function (s) { return s.status === 'running'; }).vacantBefore;
    const shopName = function (id) { return me.shops.find(function (s) { return s.id === id; }).name; };

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">상가 ' + me.shops.length + '곳</div><h1>임대 현황</h1></div>' +
        '<a class="top-btn" href="#/start"><span class="ico" data-icon="user"></span>' + ROLE_NAMES.owner + '</a></div>' +

      // 이번 달 수익 + 월별 그래프
      '<div class="section"><div class="card">' +
        '<div class="label">' + m.labels[m.planFrom - 1] + ' 임대 수익</div>' +
        '<div class="big" style="margin-top:4px"><span data-count="' + thisMonth + '">' + fmt(thisMonth) + '</span><small>만원</small></div>' +
        '<div class="card-sub">팝업 전 ' + vacantMonths + '개월은 0원이었어요 · ' + m.labels[m.planFrom] + '은 계약된 것만 ' + fmt(nextMonth) + '만원</div>' +
        '<div style="height:150px;margin-top:14px"><canvas id="monthChart"></canvas></div>' +
      '</div></div>' +

      // 입주 일정
      '<div class="section"><div class="card" style="padding:4px 20px">' +
        '<div class="card-title" style="padding:16px 0 4px">입주 일정</div>' +
        me.schedule.map(function (s) {
          if (s.state === 'empty') {
            return '<a class="list-item" href="#/myshop">' +
              '<span class="sched-dot"></span>' +
              '<div class="list-body"><div class="name">비어 있어요</div><div class="meta">' + shopName(s.shopId) + '</div></div>' +
              '<div class="list-end" style="color:var(--brand)">문의 ' + me.inquiries.length + '건<div class="meta">확인하기</div></div></a>';
          }
          const tag = s.state === 'now' ? '<span class="tag brand">운영 중</span>' : '<span class="tag">계약 완료</span>';
          return '<div class="list-item">' +
            '<span class="sched-dot' + (s.state === 'now' ? ' on' : '') + '"></span>' +
            '<div class="list-body"><div class="name">' + s.name + '</div><div class="meta">' + tag + ' ' + s.period + ' · ' + shopName(s.shopId) + '</div></div>' +
            '<div class="list-end">' + fmt(s.amount) + '만원<div class="meta">' + s.cat + '</div></div></div>';
        }).join('') +
      '</div></div>' +

      // 정산
      '<div class="section"><div class="card" style="padding:4px 20px">' +
        '<div class="card-title" style="padding:16px 0 4px">정산</div>' +
        me.payments.map(function (p) {
          return '<div class="list-item">' +
            '<div class="list-body"><div class="name" style="font-size:15px">' + p.name + '</div><div class="meta">' + p.date + (p.done ? ' 입금 완료' : ' 입금 예정') + '</div></div>' +
            '<div class="list-end"' + (p.done ? '' : ' style="color:var(--muted)"') + '>' + fmt(p.amount) + '만원</div></div>';
        }).join('') +
      '</div></div>' +

      '<div class="bottom-cta"><button class="btn gray" id="doc" style="background:var(--card)"><span class="ico" data-icon="file"></span>계약서·정산 내역 받기</button></div>';

    el.querySelector('#doc').addEventListener('click', function () { toast('계약서와 정산 내역을 이메일로 보냈어요'); });
    countUp(el);

    // 월별 수익 그래프: 이번 달은 빨강, 지난달은 회색, 다음 달(예정)은 옅은 빨강
    if (window.Chart) {
      const css = getComputedStyle(document.documentElement);
      const brand = css.getPropertyValue('--brand').trim();
      const weak = css.getPropertyValue('--brand-weak').trim();
      self.chart = new Chart(el.querySelector('#monthChart'), {
        type: 'bar',
        data: {
          labels: m.labels,
          datasets: [{
            // 0원인 달도 바닥에 얇게 보이도록
            data: m.values.map(function (v) { return v || 4; }),
            backgroundColor: m.values.map(function (_, i) { return i === m.planFrom - 1 ? brand : (i >= m.planFrom ? weak : '#D1D6DB'); }),
            borderColor: m.values.map(function (_, i) { return i >= m.planFrom ? brand : 'transparent'; }),
            borderWidth: m.values.map(function (_, i) { return i >= m.planFrom ? 1.5 : 0; }),
            borderRadius: 5,
            barPercentage: 0.6,
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return fmt(m.values[c.dataIndex]) + '만원' + (c.dataIndex >= m.planFrom ? ' (예정)' : ''); } } } },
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
