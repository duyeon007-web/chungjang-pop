// 성과 화면: 출입 센서로 센 방문객 수를 실시간으로 보여줘요
// - SENSOR.url 이 비어 있으면 시연 모드: 숫자가 저절로 움직여요
// - SENSOR.url 을 넣으면 센서(ESP32)가 보내는 숫자를 2초마다 받아와요
SCREENS.perf = {
  timer: null,
  chart: null,

  render: function (el) {
    const self = this;
    const p = PLACES.find(function (x) { return x.id === PERF.popupId; });
    const live = !!SENSOR.url;

    // 지금 시각에 맞춰 빨간 막대(현재 시간대)를 옮겨요. 영업시간(10~21시) 밖이면 기본값 그대로.
    const total0 = PERF.hourly.reduce(function (a, b) { return a + b; }, 0);
    const h = new Date().getHours();
    let hourly = PERF.hourly.slice();
    let nowIdx = hourly.reduce(function (last, v, i) { return v > 0 ? i : last; }, 0);
    if (h >= 11 && h <= 21) {
      nowIdx = h - 10;
      const base = PERF.hourly.filter(function (v) { return v > 0; });
      hourly = PERF.hours.map(function (_, i) { return i <= nowIdx ? base[i % base.length] : 0; });
      // 합계가 거리 화면의 '오늘 방문'과 같도록 비율을 맞춰요
      const sum = hourly.reduce(function (a, b) { return a + b; }, 0);
      hourly = hourly.map(function (v) { return Math.round(v * total0 / sum); });
      hourly[nowIdx] += total0 - hourly.reduce(function (a, b) { return a + b; }, 0);
    }
    const state = { inside: PERF.inside, total: hourly.reduce(function (a, b) { return a + b; }, 0), exits: 0, feed: [] };
    state.exits = state.total - state.inside;
    let lastSensor = null;

    el.innerHTML =
      '<div class="top">' +
        '<div><div class="eyebrow">' + p.name + ' · ' + p.addr + '</div><h1>팝업 성과</h1></div>' +
        '<span class="top-btn" id="pill"></span>' +
      '</div>' +

      '<div class="section"><div class="card">' +
        '<div class="label">지금 매장 안</div>' +
        '<div class="big" style="font-size:44px;margin-top:4px"><span id="inside"></span><small>명</small></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;margin-top:18px;padding-top:16px;border-top:1px solid var(--line)">' +
          '<div><div class="label">오늘 입장</div><div style="font-size:22px;font-weight:700;margin-top:2px"><span id="total"></span>명</div></div>' +
          '<div><div class="label">오늘 퇴장</div><div style="font-size:22px;font-weight:700;margin-top:2px"><span id="exits"></span>명</div></div>' +
        '</div>' +
      '</div></div>' +

      '<div class="section"><div class="card">' +
        '<div class="card-title">시간대별 입장</div>' +
        '<div class="card-sub">' + PERF.hours[hourly.indexOf(Math.max.apply(null, hourly))] + '시에 가장 많이 왔어요</div>' +
        '<div style="height:170px;margin-top:14px"><canvas id="hourChart"></canvas></div>' +
      '</div></div>' +

      '<div class="section"><div class="card" style="display:grid;grid-template-columns:1fr 1fr">' +
        '<div><div class="label">평균 머문 시간</div><div class="big" style="font-size:26px;margin-top:4px">' + PERF.stayMin + '<small>분</small></div></div>' +
        '<div><div class="label">구매 전환율</div><div class="big" style="font-size:26px;margin-top:4px">' + PERF.purchaseRate + '<small>%</small></div></div>' +
      '</div></div>' +

      '<div class="section"><div class="card">' +
        '<div class="card-title" style="margin-bottom:6px">실시간 기록</div>' +
        '<ul class="feed" id="feed"><li><span style="color:var(--muted)">센서 신호를 기다리고 있어요</span></li></ul>' +
      '</div></div>' +

      '<div class="bottom-cta"><button class="btn" id="rep"><span class="ico" data-icon="file"></span>성과 리포트 받기</button></div>';

    el.querySelector('#rep').addEventListener('click', function () { toast('오늘까지의 성과 리포트를 만들었어요'); });

    // 오른쪽 위 상태 표시: 초록 점 = 정상, 회색 점 = 센서 신호 없음
    function setPill(ok, text) {
      el.querySelector('#pill').innerHTML = '<span class="live-dot' + (ok ? ' pulse' : ' off') + '"></span>' + text;
    }
    setPill(true, live ? '센서 연결 중' : '시연 모드');

    // 발표용 비상 버튼: 노트북 키보드 ↑ = 입장 1명, ↓ = 퇴장 1명
    // (센서가 말을 안 들을 때도 숫자를 움직여 시연을 이어갈 수 있어요)
    self.onKey = function (e) {
      if (e.key === 'ArrowUp') { record(true); paint(true); e.preventDefault(); }
      if (e.key === 'ArrowDown') { record(false); paint(true); e.preventDefault(); }
    };
    document.addEventListener('keydown', self.onKey);

    // ---------- 화면 숫자 갱신 ----------
    function paint(bump) {
      el.querySelector('#inside').textContent = fmt(state.inside);
      el.querySelector('#total').textContent = fmt(state.total);
      el.querySelector('#exits').textContent = fmt(state.exits);
      if (bump) {
        const n = el.querySelector('#inside');
        n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
      }
      el.querySelector('#feed').innerHTML = state.feed.length
        ? state.feed.map(function (f) { return '<li><span>' + f.t + '</span><b style="' + (f.in ? 'color:var(--text)' : 'color:var(--muted);font-weight:500') + '">' + (f.in ? '입장' : '퇴장') + '</b></li>'; }).join('')
        : '<li><span style="color:var(--muted)">센서 신호를 기다리고 있어요</span></li>';
      if (self.chart) { self.chart.data.datasets[0].data = hourly; self.chart.update('none'); }
    }

    function record(isIn) {
      const d = new Date();
      const t = [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (x) { return String(x).padStart(2, '0'); }).join(':');
      state.feed.unshift({ t: t, in: isIn });
      state.feed = state.feed.slice(0, 5);
      if (isIn) { state.inside++; state.total++; hourly[nowIdx]++; }
      else if (state.inside > 0) { state.inside--; state.exits++; }
    }

    // ---------- 시연 모드: 1.5~4초마다 누군가 들어오거나 나가요 ----------
    function demoTick() {
      record(Math.random() < 0.62 || state.inside < 5);
      paint(true);
      self.timer = setTimeout(demoTick, 1500 + Math.random() * 2500);
    }

    // ---------- 센서 모드: 센서 주소에서 누적 숫자를 받아와요 ----------
    function sensorTick() {
      fetch(SENSOR.url, { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (lastSensor) {
            for (let i = 0; i < d.in - lastSensor.in; i++) record(true);
            for (let j = 0; j < d.out - lastSensor.out; j++) record(false);
            if (d.in !== lastSensor.in || d.out !== lastSensor.out) paint(true);
          }
          lastSensor = d;
          setPill(true, '센서 연결됨');
        })
        .catch(function () { setPill(false, '센서 신호 없음'); })
        .finally(function () { self.timer = setTimeout(sensorTick, SENSOR.intervalMs); });
    }

    // ---------- 시간대별 그래프 ----------
    if (window.Chart) {
      const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      self.chart = new Chart(el.querySelector('#hourChart'), {
        type: 'bar',
        data: {
          labels: PERF.hours,
          datasets: [{
            data: hourly,
            backgroundColor: PERF.hours.map(function (_, i) { return i === nowIdx ? brand : '#D1D6DB'; }),
            borderRadius: 4,
            barPercentage: 0.65,
          }],
        },
        options: {
          maintainAspectRatio: false,
          animation: { duration: 300 },
          plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (c) { return c[0].label + '시'; }, label: function (c) { return c.raw + '명'; } } } },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8B95A1', font: { family: 'Pretendard Variable', size: 11 } } },
            y: { display: false, beginAtZero: true },
          },
        },
      });
    }

    paint(false);
    self.timer = setTimeout(live ? sensorTick : demoTick, 1200);
  },

  leave: function () {
    clearTimeout(this.timer);
    if (this.onKey) { document.removeEventListener('keydown', this.onKey); this.onKey = null; }
    if (this.chart) { this.chart.destroy(); this.chart = null; }
  },
};
