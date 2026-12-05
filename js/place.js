// =========================================================
// 팝업·빈 상가 상세 창
// 지도 핀, 거리 목록, 매칭 결과, 내 상가 목록을 누르면 아래에서 올라와요.
// =========================================================

// 목록 왼쪽의 네모 그림: 사진(photo)이 있으면 사진, 없으면 색 네모 + 첫 글자
function thumbHTML(p, size) {
  const s = size ? 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size / 3) + 'px;' : '';
  if (p.photo) return '<div class="thumb" style="' + s + 'background-image:url(\'' + p.photo + '\')"></div>';
  if (p.type === 'empty') return '<div class="thumb" style="' + s + 'background:var(--bg);color:var(--muted)"><span class="ico" data-icon="building"></span></div>';
  // 브랜드·청년 팝업은 동그란 프로필 그림 (오늘 소식이 있으면 빨간 테두리)
  if (typeof LOGOS !== 'undefined' && LOGOS[p.id]) {
    return '<div class="thumb avatar' + (p.news ? ' ring' : '') + '" style="' + s + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + LOGOS[p.id] + '</svg></div>';
  }
  return '<div class="thumb" style="' + s + 'background:' + p.color + '">' + p.name.charAt(0) + '</div>';
}

function placeTag(p) {
  if (p.type === 'empty') return '<span class="tag">빈 상가</span>';
  if (p.type === 'brand') return '<span class="tag brand">브랜드 팝업</span>';
  return '<span class="tag youth">청년 팝업</span>';
}

// ---------- 방문객용: 붐비는 정도, 스탬프 ----------
// 매장 크기를 대충 브랜드 팝업 40명, 청년 팝업 12명으로 잡고 비율로 나눠요 (시연용 기준)
function crowdLevel(p) {
  const n = CROWD[p.id] || 0;
  const r = n / (p.type === 'brand' ? 40 : 12);
  if (r < 0.5) return { text: '여유', cls: '' };
  if (r < 0.8) return { text: '보통', cls: '' };
  return { text: '붐벼요', cls: 'brand' };
}
// 지금까지 찍은 스탬프 (새로고침하면 시연 시작 상태로 돌아가요)
const myStamps = TOUR.start.slice();

// 역할에 따라 상세 창의 빨간 버튼이 달라져요
function placeAction(p, role) {
  if (p.type === 'empty') {
    if (role === 'youth') return { text: '여기서 팝업 열고 싶어요', href: '#/apply' };
    if (role === 'owner') return { text: '내 상가도 등록하기', href: '#/apply?owner' };
    return { text: '이 상가 문의하기', toast: '건물주에게 문의를 보냈어요' };
  }
  if (role === 'visitor') {
    if (p.soon) return { text: '오픈 알림 받기', toast: '오픈하면 알려드릴게요' };
    if (myStamps.indexOf(p.id) !== -1) return { text: '스탬프 찍었어요 · 투어 보기', href: '#/stamp' };
    if (TOUR.course.indexOf(p.id) !== -1) return { text: '여기서 스탬프 찍기', href: '#/stamp' };
    return { text: '스탬프 투어 보기', href: '#/stamp' };
  }
  if (p.id === PERF.popupId && role === 'brand') return { text: '실시간 성과 보기', href: '#/perf' };
  if (role === 'youth') {
    if (p.id === ME.youth.popupId) return { text: '내 팝업 보기', href: '#/mypop' };
    if (p.type === 'brand' && !p.soon) return { text: '이 팝업 옆에 신청하기', href: '#/apply' };
    return { text: '홍보물 만들기', href: '#/promo?id=' + p.id };
  }
  if (role === 'brand') return { text: '홍보물 만들기', href: '#/promo?id=' + p.id };
  return null;
}

function openPlace(id) {
  const p = PLACES.find(function (x) { return x.id === id; });
  if (!p) return;
  const role = getRole();

  // 정보 줄
  let rows;
  if (p.type === 'empty') {
    rows = [
      ['면적', p.area + '㎡ · ' + p.floor + '층'],
      ['하루 임대료', p.rent + '만원'],
      ['2주 빌리면', fmt(p.rent * 14) + '만원'],
      ['하루 유동인구', '약 ' + fmt(p.traffic) + '명'],
      ['주변 업종', p.near.join(', ')],
    ];
  } else {
    rows = [
      ['기간', p.period],
      ['운영 시간', '매일 11:00 – 21:00'],
      ['위치', '광주 동구 ' + p.addr],
      p.soon ? ['오픈', '곧 열려요'] : ['오늘 방문', fmt(p.today) + '명'],
    ];
    if (p.news) rows.unshift(['오늘 소식', p.news]);
    // 방문객에게는 지금 얼마나 붐비는지가 더 중요해요
    if (role === 'visitor' && !p.soon) rows[rows.length - 1] = ['지금 매장 안', CROWD[p.id] + '명 · ' + crowdLevel(p).text];
  }

  // 브랜드 팝업 ↔ 옆 청년 팝업 (충장팝의 핵심 구조)
  let pairHTML = '';
  const partner = p.type === 'brand'
    ? PLACES.find(function (x) { return x.pair === p.id; })
    : (p.pair ? PLACES.find(function (x) { return x.id === p.pair; }) : null);
  if (partner) {
    pairHTML =
      '<div class="pair tap" data-go="' + partner.id + '">' +
        thumbHTML(partner, 40) +
        '<div class="list-body"><div class="meta" style="margin:0">' + (p.type === 'brand' ? '바로 옆 청년 팝업' : '바로 옆 브랜드 팝업') + '</div>' +
        '<div class="name" style="font-size:15px">' + partner.name + ' <span style="font-weight:400;color:var(--muted);font-size:13px">' + partner.cat + '</span></div></div>' +
        '<span class="ico" data-icon="right" style="color:var(--muted)"></span>' +
      '</div>';
  }

  const act = placeAction(p, role);
  const mapUrl = 'https://map.kakao.com/link/map/' + encodeURIComponent(p.name) + ',' + p.lat + ',' + p.lng;
  let actHTML = '';
  if (act && act.href) actHTML = '<a class="btn" href="' + act.href + '">' + act.text + '</a>';
  if (act && act.toast) actHTML = '<button class="btn" data-toast="' + act.toast + '">' + act.text + '</button>';

  const sheet = openSheet(
    '<div class="sheet-head">' + thumbHTML(p, 56) +
      '<div class="list-body"><div class="sheet-title">' + p.name + '</div>' +
      '<div class="meta">' + placeTag(p) + ' ' + (p.type === 'empty' ? p.addr : p.cat) + '</div></div>' +
    '</div>' +
    '<dl class="rows">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
    pairHTML +
    '<div class="btn-row" style="margin-top:20px">' +
      '<a class="btn gray" href="' + mapUrl + '" target="_blank" rel="noopener"><span class="ico" data-icon="mapPin"></span>길찾기</a>' +
      actHTML +
    '</div>'
  );

  const t = sheet.querySelector('[data-toast]');
  if (t) t.addEventListener('click', function () { toast(t.dataset.toast); closeSheet(); });

  const go = sheet.querySelector('[data-go]');
  if (go) go.addEventListener('click', function () {
    if (SCREENS.street && SCREENS.street.focusPin) SCREENS.street.focusPin(go.dataset.go);
    openPlace(go.dataset.go);
  });
}
