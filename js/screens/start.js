// 역할 고르기 화면 (로그인 다음): 브랜드 / 청년 창업자 / 건물주 / 방문객
SCREENS.start = {
  render: function (el) {
    let picked = getRole();

    el.innerHTML =
      '<div class="start">' +
        '<div class="start-head"><div class="wordmark">충장팝</div><button class="top-btn" id="out">로그아웃</button></div>' +
        '<h1>충장로 빈 상가에<br>팝업을 열어요</h1>' +
        '<p class="lead">어떤 일로 오셨나요?</p>' +
        '<div class="roles">' +
          role('brand', 'briefcase', '브랜드', '소품샵·카페처럼 내 가게 팝업을 열고 싶어요') +
          role('youth', 'sprout', '청년 창업자', '브랜드 팝업 옆에서 팝업을 열고 싶어요') +
          role('owner', 'building', '건물주', '빈 상가를 팝업 공간으로 내놓고 싶어요') +
          role('visitor', 'walk', '방문객', '충장로 팝업을 구경하러 왔어요') +
        '</div>' +
        '<div class="bottom-cta"><button class="btn" id="go" disabled>시작하기</button></div>' +
      '</div>';

    function role(key, ico, title, desc) {
      return '<button class="role' + (picked === key ? ' on' : '') + '" data-role="' + key + '">' +
        '<span class="role-ico" data-icon="' + ico + '"></span>' +
        '<span><b>' + title + '</b><span class="d">' + desc + '</span></span>' +
      '</button>';
    }

    el.querySelector('#out').addEventListener('click', logout);

    const go = el.querySelector('#go');
    go.disabled = !picked;

    el.querySelectorAll('.role').forEach(function (btn) {
      btn.addEventListener('click', function () {
        picked = btn.dataset.role;
        el.querySelectorAll('.role').forEach(function (b) { b.classList.toggle('on', b === btn); });
        go.disabled = false;
      });
    });

    go.addEventListener('click', function () {
      setRole(picked);
      // 방문객은 둘러보기 화면부터, 나머지는 거리 화면부터
      location.hash = '#/' + (picked === 'visitor' ? 'visit' : 'street');
    });
  },
};
