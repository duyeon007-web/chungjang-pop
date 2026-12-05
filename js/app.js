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
const ROLE_NAMES = { brand: '브랜드', youth: '청년 창업자', owner: '건물주', visitor: '방문객' };
function getRole() { try { return localStorage.getItem('role'); } catch (e) { return window._role || null; } }
function setRole(r) { window._role = r; try { localStorage.setItem('role', r); } catch (e) {} }

// 시연용 로그인 상태 (진짜 계정이 아니에요. 이메일만 화면에 보여주려고 기억하고, 비밀번호는 어디에도 저장하지 않아요)
function getUser() { try { return localStorage.getItem('user'); } catch (e) { return window._user || null; } }
function setUser(email) { window._user = email; try { localStorage.setItem('user', email); } catch (e) {} }
function logout() {
  window._user = null; window._role = null;
  try { localStorage.removeItem('user'); localStorage.removeItem('role'); } catch (e) {}
  location.hash = '#/login';
}

// 화면 오른쪽 위 역할 버튼을 누르면 뜨는 '내 계정' 창
function openAccount() {
  const user = getUser();
  const role = getRole();
  const sheet = openSheet(user
    ? '<div class="sheet-title">내 계정</div>' +
      '<dl class="rows"><div><dt>이메일</dt><dd>' + esc(user) + '</dd></div>' +
      '<div><dt>지금 역할</dt><dd>' + (ROLE_NAMES[role] || '-') + '</dd></div></dl>' +
      '<div class="btn-row" style="margin-top:20px"><button class="btn gray" id="acc-out">로그아웃</button>' +
      '<a class="btn" href="#/start">역할 바꾸기</a></div>'
    : '<div class="sheet-title">로그인 없이 보고 있어요</div>' +
      '<div class="card-sub">로그인하면 다른 역할로도 볼 수 있어요</div>' +
      '<div class="btn-row" style="margin-top:20px"><button class="btn gray" id="acc-close">닫기</button>' +
      '<a class="btn" href="#/login">로그인하기</a></div>'
  );
  const out = sheet.querySelector('#acc-out');
  if (out) out.addEventListener('click', function () { closeSheet(true); logout(); });
  const close = sheet.querySelector('#acc-close');
  if (close) close.addEventListener('click', function () { closeSheet(); });
}

// 실제로 올라가 있는 앱 주소 (QR 코드에 써요)
const PUBLIC_URL = 'https://duyeon007-web.github.io/chungjang-pop/';

// 역할을 바꾸면 처음 보여줄 화면 (그 역할만의 화면)
const ROLE_HOME = { brand: 'street', youth: 'mypop', owner: 'myshop', visitor: 'visit' };

// ---------- 날짜 ----------
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
// dateLabel(0) → "12월 3일 (목)", dateLabel(7) → 일주일 뒤
function dateLabel(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEKDAYS[d.getDay()] + ')';
}

// ---------- 큰 숫자가 0부터 올라가는 효과 ----------
// HTML에 <span data-count="1880">1,880</span> 처럼 써두면 countUp(화면)이 움직여줘요.
function countUp(root) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('[data-count]').forEach(function (el) {
    const to = Number(el.dataset.count);
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / 700);
      el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  });
}

// ---------- 아래에서 올라오는 상세 창 (바텀 시트) ----------
function openSheet(html) {
  closeSheet(true);
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.id = 'sheet';
  wrap.innerHTML = '<div class="sheet-dim"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-handle"></div>' + html + '</div>';
  document.getElementById('phone').appendChild(wrap);
  fillIcons(wrap);
  requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add('open'); }); });
  wrap.querySelector('.sheet-dim').addEventListener('click', function () { closeSheet(); });
  return wrap;
}
function closeSheet(now) {
  const s = document.getElementById('sheet');
  if (!s) return;
  if (now) { s.remove(); return; }
  s.id = '';
  s.classList.remove('open');
  setTimeout(function () { s.remove(); }, 260);
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

// ---------- 노트북 화면 왼쪽 안내판: QR 코드 + 역할 바로 바꾸기 ----------
function buildSide() {
  const side = document.getElementById('side');
  if (!side || !window.matchMedia('(min-width: 960px)').matches) return;

  // QR 도구는 노트북 화면에서만 필요해서, 그때만 불러와요
  if (!window.qrcode && !buildSide._loading) {
    buildSide._loading = true;
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    s.onload = buildSide;
    document.head.appendChild(s);
  }

  let qr = '';
  if (window.qrcode) {
    try { const q = qrcode(0, 'M'); q.addData(PUBLIC_URL); q.make(); qr = q.createSvgTag(4, 0); } catch (e) { qr = ''; }
  }

  side.innerHTML =
    '<div class="wordmark">충장팝</div>' +
    '<p class="side-lead">충장로 빈 상가에 작은 브랜드의 팝업을 열고,<br>광주의 수요를 데이터로 보여줘요.</p>' +
    '<div class="side-qr">' + (qr || '<span class="qr-empty"></span>') +
      '<div><b>휴대폰으로 열기</b><span>카메라로 찍으면 바로 열려요</span></div></div>' +
    '<div class="side-label">역할 바꿔 보기</div>' +
    '<div class="side-roles">' + Object.keys(ROLE_NAMES).map(function (r) {
      return '<button data-role="' + r + '">' + ROLE_NAMES[r] + '</button>';
    }).join('') + '</div>' +
    '<p class="side-foot">전남대학교 「지역사회 아이디어 문제해결 경진대회」 출품 시제품<br>화면 속 매장과 방문객 수는 시연용 예시예요.</p>';

  side.querySelectorAll('[data-role]').forEach(function (b) {
    b.addEventListener('click', function () {
      setRole(b.dataset.role);
      const target = '#/' + ROLE_HOME[b.dataset.role];
      if (location.hash === target) route(); else location.hash = target;
    });
  });
  updateSide();
}
function updateSide() {
  document.querySelectorAll('.side-roles button').forEach(function (b) {
    b.classList.toggle('on', b.dataset.role === getRole());
  });
}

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
  visit:  ['둘러보기', 'compass'],
  lease:  ['임대 현황', 'wallet'],
  stamp:  ['스탬프', 'ticket'],
};

// 역할마다 보이는 탭이 달라요
const ROLE_TABS = {
  brand: ['street', 'report', 'match', 'perf', 'promo'],
  youth: ['street', 'apply', 'mypop', 'promo'],
  // 건물주에게는 브랜드의 성과(방문객·구매 전환) 대신 돈과 일정만 보여줘요
  owner: ['street', 'myshop', 'lease'],
  visitor: ['visit', 'street', 'stamp'],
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

  // 역할을 아직 안 골랐으면: 로그인 전 → 로그인 화면, 로그인 후 → 역할 고르기
  // (노트북 안내판 버튼과 ?role= 바로가기 링크는 로그인 없이 역할을 정해서 바로 들어가요)
  if (!getRole() && name !== 'login') name = getUser() ? 'start' : 'login';
  if (name === 'start' && !getUser()) name = 'login';
  if (!SCREENS[name]) name = getRole() ? 'street' : 'login';

  // 다른 역할의 탭 화면으로 들어오면 거리 화면으로 (예: 청년이 #/report 를 열었을 때)
  // 단, 건물주 상가 등록(#/apply?owner)은 탭이 아닌 별도 화면이라 허용해요
  const role = getRole();
  const isOwnerForm = name === 'apply' && hash.indexOf('owner') !== -1;
  if (role && TAB_INFO[name] && tabsFor(role).indexOf(name) === -1 && !isOwnerForm) name = 'street';

  // 이전 화면 정리 (타이머 끄기, 열려 있던 상세 창 닫기 등)
  closeSheet(true);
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

  // 오른쪽 위 역할 버튼: 바로 역할 고르기로 가지 않고 '내 계정' 창을 띄워요
  el.querySelectorAll('a.top-btn[href="#/start"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openAccount(); });
  });

  // 탭 메뉴: 지금 역할의 탭 화면에서만 보이고, 지금 화면에 불 켜기
  if (role) buildTabbar(role);
  const showTab = role && tabsFor(role).indexOf(name) !== -1 && !isOwnerForm;
  document.getElementById('phone').classList.toggle('no-tab', !showTab);
  document.querySelectorAll('.tabbar a').forEach(function (a) {
    a.classList.toggle('on', a.dataset.tab === name);
  });
  updateSide();
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', function () {
  // 링크에 ?role=brand 처럼 붙이면 역할 선택을 건너뛰어요 (심사위원용 바로가기 링크)
  const qs = new URLSearchParams(location.search).get('role');
  if (qs && ROLE_NAMES[qs]) setRole(qs);
  // 주소에서 ?role= 을 지워요. 안 지우면 앱 안에서 역할을 바꾼 뒤 새로고침했을 때 원래 역할로 돌아가요.
  if (qs && history.replaceState) history.replaceState(null, '', location.pathname + location.hash);

  route();
  buildSide();
});
window.addEventListener('resize', function () {
  if (!document.querySelector('.side-roles')) buildSide();
});

// 홈 화면에 추가했을 때 오프라인에서도 열리게 (링크로 올린 뒤에만 작동)
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
