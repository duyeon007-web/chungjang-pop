// 신청 화면: 청년 팝업 신청 (주소 끝이 ?owner 이면 건물주 상가 등록)
SCREENS.apply = {
  render: function (el) {
    const owner = location.hash.indexOf('owner') !== -1;
    const brands = PLACES.filter(function (p) { return p.type === 'brand'; });
    const state = { cat: '', period: '2주' };

    // 청년은 '신청'이 아래 탭에 있어서 뒤로가기 버튼이 필요 없어요
    const asTab = !owner && getRole() === 'youth';

    el.innerHTML =
      (asTab ? '' : '<button class="back" id="back"><span class="ico" data-icon="left"></span>' + (getRole() === 'owner' ? '내 상가' : '거리') + '</button>') +
      '<div class="top"' + (asTab ? '' : ' style="padding-top:8px"') + '><div><h1>' + (owner ? '빈 상가 등록' : '청년 팝업 신청') + '</h1>' +
        '<div class="eyebrow" style="margin-top:6px">' + (owner ? '확인 후 2일 안에 연락드려요' : '선정되면 브랜드 팝업 옆 공간에서 임대료를 지원받아요') + '</div></div></div>' +
      '<form class="section" id="form" autocomplete="off"><div class="card">' +
        (owner ? ownerFields() : youthFields()) +
      '</div>' +
      '<div class="bottom-cta" style="padding:16px 0"><button class="btn" type="submit" id="submit">' + (owner ? '등록하기' : '신청하기') + '</button></div>' +
      '</form>';

    function youthFields() {
      return '' +
        '<div class="field"><label for="team">팀 이름</label><input class="input" id="team" placeholder="예) 동명 캔들랩" required></div>' +
        '<div class="field"><label for="name">대표자</label><input class="input" id="name" placeholder="이름" required></div>' +
        '<div class="field"><label for="tel">연락처</label><input class="input" id="tel" type="tel" inputmode="numeric" placeholder="010-0000-0000" required></div>' +
        '<div class="field"><label>무엇을 파시나요?</label><div class="chips" data-k="cat">' +
          ['공예', '디저트', '패션', '일러스트 굿즈', '뷰티', '기타'].map(function (c) { return '<button type="button" class="chip" data-v="' + c + '">' + c + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label>희망 기간</label><div class="chips" data-k="period">' +
          ['1주', '2주', '한 달'].map(function (c) { return '<button type="button" class="chip' + (c === state.period ? ' on' : '') + '" data-v="' + c + '">' + c + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label for="next">함께하고 싶은 브랜드 팝업</label><select class="input" id="next">' +
          '<option value="">상관없어요</option>' +
          brands.map(function (b) { return '<option>' + b.name + ' (' + b.cat + ')</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><label for="intro">팀 소개</label><textarea class="input" id="intro" placeholder="어떤 제품을, 어떤 분들께 팔고 싶은지 적어주세요"></textarea></div>';
    }

    function ownerFields() {
      return '' +
        '<div class="field"><label for="addr">상가 주소</label><input class="input" id="addr" placeholder="예) 광주 동구 충장로2가 47-3" required></div>' +
        '<div class="field"><label for="area">면적 (㎡)</label><input class="input" id="area" type="number" inputmode="numeric" placeholder="66" required></div>' +
        '<div class="field"><label>층</label><div class="chips" data-k="cat">' +
          ['1층', '2층', '3층 이상', '지하'].map(function (c) { return '<button type="button" class="chip" data-v="' + c + '">' + c + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><label for="rent">희망 하루 임대료 (만원)</label><input class="input" id="rent" type="number" inputmode="numeric" placeholder="18"></div>' +
        '<div class="field"><label for="tel">연락처</label><input class="input" id="tel" type="tel" inputmode="numeric" placeholder="010-0000-0000" required></div>';
    }

    if (!asTab) el.querySelector('#back').addEventListener('click', function () { history.length > 1 ? history.back() : (location.hash = '#/street'); });

    el.querySelectorAll('.chips[data-k]').forEach(function (group) {
      group.querySelectorAll('.chip').forEach(function (c) {
        c.addEventListener('click', function () {
          state[group.dataset.k] = c.dataset.v;
          group.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        });
      });
    });

    el.querySelector('#form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!state.cat) { toast(owner ? '층을 골라주세요' : '파는 품목을 골라주세요'); return; }

      const no = 'CJ-' + (owner ? 'B' : 'Y') + '-' + String(Math.floor(1000 + Math.random() * 9000));
      const v = function (id) { const x = el.querySelector('#' + id); return x ? x.value : ''; };

      const rows = owner
        ? [['접수 번호', no], ['주소', v('addr')], ['면적', v('area') + '㎡ · ' + state.cat], ['연락처', v('tel')]]
        : [['접수 번호', no], ['팀 이름', v('team')], ['품목', state.cat + ' · ' + state.period], ['결과 발표', dateLabel(7)]];

      el.innerHTML =
        '<div class="done">' +
          '<div class="check" data-icon="check"></div>' +
          '<h1>' + (owner ? '등록을 받았어요' : '신청을 받았어요') + '</h1>' +
          '<p>' + (owner ? '현장 확인 후 연락드릴게요.' : '결과는 문자로 알려드릴게요.') + '</p>' +
          '<dl>' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
          '<div style="width:100%;margin-top:24px"><a class="btn" href="' + (owner ? '#/myshop' : (asTab ? '#/mypop' : '#/street')) + '">확인</a></div>' +
        '</div>';
      fillIcons(el);
    });
  },
};
