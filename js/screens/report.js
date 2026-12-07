// 리포트 화면: 광주 수요 리포트 (브랜드 설득용)
SCREENS.report = {
  chart: null,

  render: function (el) {
    const self = this;
    let cat = '패션';

    el.innerHTML =
      '<div class="top"><div><div class="eyebrow">충장로 팝업 기준</div><h1>광주 수요 리포트</h1></div></div>' +
      '<div style="background:var(--card);padding:0 16px 14px">' +
        '<div class="chips scroll" id="cats">' +
          Object.keys(REPORT).map(function (c, i) { return '<button class="chip' + (i === 0 ? ' on' : '') + '" data-c="' + c + '">' + c + '</button>'; }).join('') +
        '</div>' +
      '</div>' +
      '<div id="body"></div>';

    function draw() {
      const r = REPORT[cat];
      const topAge = r.ages.indexOf(Math.max.apply(null, r.ages));
      const s = COST.seoul, g = COST.gwangju;
      const sTotal = s.rent + s.staff + s.etc, gTotal = g.rent + g.staff + g.etc;
      const save = Math.round((1 - gTotal / sTotal) * 100);
      const maxI = r.interests[0][1];

      el.querySelector('#body').innerHTML =
        // 예상 방문객
        '<div class="section"><div class="card">' +
          '<div class="label">2주 운영 시 주간 예상 방문객</div>' +
          '<div class="big" style="margin-top:6px"><span data-count="' + r.weekly + '">' + fmt(r.weekly) + '</span><small>명</small></div>' +
          '<div class="card-sub">' + fmt(r.low) + '명 ~ ' + fmt(r.high) + '명 사이로 예상돼요</div>' +
        '</div></div>' +

        // 연령
        '<div class="section"><div class="card">' +
          '<div class="card-title">' + AGE_LABELS[topAge] + '가 가장 많이 와요</div>' +
          '<div class="card-sub">' + cat + ' 관심 소비자 연령 비율</div>' +
          '<div style="height:170px;margin-top:16px"><canvas id="ageChart"></canvas></div>' +
        '</div></div>' +

        // 관심 카테고리
        '<div class="section"><div class="card">' +
          '<div class="card-title">' + r.interests[0][0] + '에 관심이 높아요</div>' +
          '<div class="card-sub" style="margin-bottom:18px">세부 관심사 비율</div>' +
          r.interests.map(function (it, i) {
            return '<div class="bar-row' + (i === 0 ? ' top1' : '') + '"><span class="bar-name">' + it[0] + '</span>' +
              '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + (it[1] / maxI * 100) + '%"></span></span>' +
              '<span class="bar-val">' + it[1] + '%</span></div>';
          }).join('') +
        '</div></div>' +

        // 운영비 비교
        '<div class="section"><div class="card">' +
          '<div class="label">2주 운영비</div>' +
          '<div class="big" style="margin-top:6px">서울보다 <span style="color:var(--brand)">' + save + '%</span> 적어요</div>' +
          '<div style="margin-top:18px">' +
            costRow(s.name, sTotal, sTotal, false) +
            costRow(g.name, gTotal, sTotal, true) +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr auto auto;gap:8px 16px;margin-top:18px;font-size:13px;color:var(--sub)">' +
            '<span></span><span style="color:var(--muted)">성수</span><span style="color:var(--muted)">충장로</span>' +
            '<span>임대료</span><b>' + fmt(s.rent) + '만</b><b>' + fmt(g.rent) + '만</b>' +
            '<span>인건비</span><b>' + fmt(s.staff) + '만</b><b>' + fmt(g.staff) + '만</b>' +
            '<span>시공·기타</span><b>' + fmt(s.etc) + '만</b><b>' + fmt(g.etc) + '만</b>' +
          '</div>' +
        '</div></div>' +

        // 공실 현황 (실제 통계: 출처는 data.js 의 FACTS 주석)
        '<div class="section"><div class="card">' +
          '<div class="label">충장로·금남로 중대형 상가 공실률</div>' +
          '<div class="big" style="margin-top:6px">' + FACTS.vacancyMidLarge.toFixed(1) + '<small>%</small></div>' +
          '<div class="card-sub">네 곳 중 한 곳이 비어 있어요. 좋은 자리를 고를 수 있어요.</div>' +
        '</div></div>' +

        '<div class="bottom-cta"><button class="btn" id="pdf"><span class="ico" data-icon="file"></span>리포트 PDF 받기</button></div>';

      fillIcons(el.querySelector('#body'));
      countUp(el.querySelector('#body'));
      el.querySelector('#pdf').addEventListener('click', function () { toast('담당자 이메일로 리포트를 보냈어요'); });
      drawAgeChart(r.ages, topAge);
    }

    function costRow(name, val, max, mine) {
      return '<div style="margin-top:10px">' +
        '<div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><span style="color:var(--sub)">' + name + '</span><b>' + fmt(val) + '만원</b></div>' +
        '<div class="bar-track" style="height:12px;border-radius:6px;background:var(--bg);overflow:hidden">' +
          '<div style="height:100%;width:' + (val / max * 100) + '%;background:' + (mine ? 'var(--brand)' : '#B0B8C1') + ';border-radius:6px"></div>' +
        '</div></div>';
    }

    function drawAgeChart(ages, topAge) {
      if (!window.Chart) return;
      if (self.chart) self.chart.destroy();
      const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      self.chart = new Chart(el.querySelector('#ageChart'), {
        type: 'bar',
        data: {
          labels: AGE_LABELS,
          datasets: [{
            data: ages,
            backgroundColor: ages.map(function (_, i) { return i === topAge ? brand : '#D1D6DB'; }),
            borderRadius: 6,
            barPercentage: 0.6,
          }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.raw + '%'; } } } },
          scales: {
            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8B95A1', font: { family: 'Pretendard Variable' } } },
            y: { display: false, beginAtZero: true },
          },
        },
      });
    }

    el.querySelectorAll('#cats .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        cat = c.dataset.c;
        el.querySelectorAll('#cats .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        draw();
      });
    });

    draw();
  },

  leave: function () {
    if (this.chart) { this.chart.destroy(); this.chart = null; }
  },
};
