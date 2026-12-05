// =========================================================
// 앱의 "문": 주소 끝(#/street 같은 부분)을 보고 알맞은 화면을 보여줘요.
// =========================================================

// 숫자에 쉼표 넣기: 12345 → "12,345"
function fmt(n) { return Number(n).toLocaleString('ko-KR'); }

// 사용자가 입력한 글자를 화면에 안전하게 보여주기 (<, > 같은 기호가 코드로 실행되지 않게)
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

// 잠깐 떴다 사라지는 알림
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function () { t.classList.remove('show'); }, 2000);
}

// 선택한 역할 기억하기 (브라우저 저장공간이 막혀 있어도 앱은 돌아가게)
const ROLE_NAMES = { brand: '브랜드', youth: '청년 창업자', owner: '건물주' };
// 이 버전이 모르는 역할(예: 최신 버전의 '방문객')이 저장돼 있으면 역할 고르기부터 보여줘요
function getRole() { let r; try { r = localStorage.getItem('role'); } catch (e) { r = window._role || null; } return ROLE_NAMES[r] ? r : null; }
function setRole(r) { window._role = r; try { localStorage.setItem('role', r); } catch (e) {} }

// 화면 목록: 각 화면 파일(js/screens/*.js)이 여기에 자기 자신을 등록해요.
const SCREENS = {};
let current = null;

// 탭 하나하나의 이름과 아이콘
const TAB_INFO = {
  street: ['거리', 'mapPin'],
  report: ['리포트', 'chart'],
  match:  ['매칭', 'target'],
  perf:   ['성과', 'activity'],
  promo:  ['홍보', 'megaphone'],
  apply:  ['신청', 'edit'],
  mypop:  ['내 팝업', 'store'],
  myshop: ['내 상가', 'building'],
};

// 역할마다 보이는 탭이 달라요
const ROLE_TABS = {
  brand: ['street', 'report', 'match', 'perf', 'promo'],
  youth: ['street', 'apply', 'mypop', 'promo'],
  owner: ['street', 'myshop', 'perf'],
};

function tabsFor(role) { return ROLE_TABS[role] || ROLE_TABS.brand; }

// 아래 탭 메뉴를 역할에 맞게 다시 그려요
function buildTabbar(role) {
  const bar = document.getElementById('tabbar');
  if (bar.dataset.role === role) return;
  bar.dataset.role = role;
  bar.innerHTML = tabsFor(role).map(function (k) {
    return '<a href="#/' + k + '" data-tab="' + k + '"><span class="ico" data-icon="' + TAB_INFO[k][1] + '"></span>' + TAB_INFO[k][0] + '</a>';
  }).join('');
  fillIcons(bar);
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  let name = hash.split('?')[0] || '';

  // 역할을 아직 안 골랐으면 시작 화면으로
  if (!getRole() && name !== 'start') name = 'start';
  if (!SCREENS[name]) name = getRole() ? 'street' : 'start';

  // 다른 역할의 탭 화면으로 들어오면 거리 화면으로 (예: 청년이 #/report 를 열었을 때)
  // 단, 건물주 상가 등록(#/apply?owner)은 탭이 아닌 별도 화면이라 허용해요
  const role = getRole();
  const isOwnerForm = name === 'apply' && hash.indexOf('owner') !== -1;
  if (role && TAB_INFO[name] && tabsFor(role).indexOf(name) === -1 && !isOwnerForm) name = 'street';

  // 이전 화면 정리 (타이머 끄기 등)
  if (current && current.leave) current.leave();

  const view = document.getElementById('view');
  view.innerHTML = '';
  view.scrollTop = 0;

  const el = document.createElement('div');
  el.className = 'screen';
  view.appendChild(el);

  current = SCREENS[name];
  current.render(el);
  fillIcons(el);

  // 탭 메뉴: 지금 역할의 탭 화면에서만 보이고, 지금 화면에 불 켜기
  if (role) buildTabbar(role);
  const showTab = role && tabsFor(role).indexOf(name) !== -1 && !isOwnerForm;
  document.getElementById('phone').classList.toggle('no-tab', !showTab);
  document.querySelectorAll('.tabbar a').forEach(function (a) {
    a.classList.toggle('on', a.dataset.tab === name);
  });
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', function () {
  // 링크에 ?role=brand 처럼 붙이면 역할 선택을 건너뛰어요 (심사위원용 바로가기 링크)
  const qs = new URLSearchParams(location.search).get('role');
  if (qs && ROLE_NAMES[qs]) setRole(qs);

  fillIcons(document.getElementById('tabbar'));
  route();
});

// 홈 화면에 추가했을 때 오프라인에서도 열리게 (링크로 올린 뒤에만 작동)
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
