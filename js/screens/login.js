// 로그인 화면 (시연용): 앱을 처음 열면 나와요
// - 진짜 계정 확인은 하지 않아요. 아무 값이나 넣어도 들어가고, 시연용 계정이 미리 채워져 있어요.
// - 비밀번호는 어디에도 저장하지 않아요. 이메일만 '내 계정' 창에 보여주려고 기억해요.
// - 방문객은 로그인 없이 바로 둘러볼 수 있어요.
const DEMO_ACCOUNT = { email: 'demo@chungjangpop.kr', password: 'demo1234' };

SCREENS.login = {
  render: function (el) {
    el.innerHTML =
      '<div class="start login">' +
        '<div class="wordmark">충장팝</div>' +
        '<h1>로그인하고<br>시작해요</h1>' +

        '<form id="form" autocomplete="off" novalidate>' +
          '<div class="field"><label for="email">이메일</label>' +
            '<input class="input" id="email" type="email" inputmode="email" value="' + DEMO_ACCOUNT.email + '"></div>' +
          '<div class="field"><label for="pw">비밀번호</label>' +
            '<input class="input" id="pw" type="password" value="' + DEMO_ACCOUNT.password + '"></div>' +
          '<button class="btn" id="go" type="submit" style="margin-top:24px">로그인</button>' +
        '</form>' +
        '<div class="login-links"><button id="join">회원가입</button><span></span><button id="find">비밀번호 찾기</button></div>' +

        '<button class="guest tap" id="guest">' +
          '<span class="role-ico" data-icon="walk"></span>' +
          '<span><b>로그인 없이 둘러보기</b><span class="d">팝업 구경은 바로 할 수 있어요</span></span>' +
          '<span class="ico" data-icon="right"></span>' +
        '</button>' +

        '<p class="login-foot">시연용 화면이에요. 입력한 내용은 저장되지 않아요.</p>' +
      '</div>';

    const email = el.querySelector('#email');
    const pw = el.querySelector('#pw');
    const go = el.querySelector('#go');

    // 두 칸이 다 채워져야 로그인 버튼이 켜져요
    function check() { go.disabled = !email.value.trim() || !pw.value; }
    email.addEventListener('input', check);
    pw.addEventListener('input', check);
    check();

    function enter(msg) {
      setUser(email.value.trim() || DEMO_ACCOUNT.email);
      // 로그인하면 역할은 새로 골라요
      window._role = null;
      try { localStorage.removeItem('role'); } catch (e) {}
      if (msg) toast(msg);
      location.hash = '#/start';
    }

    el.querySelector('#form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!go.disabled) enter();
    });
    el.querySelector('#join').addEventListener('click', function () { enter('시연 버전이라 바로 가입됐어요'); });
    el.querySelector('#find').addEventListener('click', function () { toast('가입한 이메일로 안내를 보냈어요'); });

    // 방문객: 로그인 없이 둘러보기 화면으로
    el.querySelector('#guest').addEventListener('click', function () {
      setRole('visitor');
      location.hash = '#/visit';
    });
  },
};
