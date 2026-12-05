// 시작 화면: 역할 고르기 (브랜드 / 청년 창업자 / 건물주)
SCREENS.start = {
  render: function (el) {
    let picked = getRole();

    el.innerHTML =
      '<div class="start">' +
        '<div class="wordmark">충장팝</div>' +
        '<h1>충장로 빈 상가에<br>팝업을 열어요</h1>' +
        '<p class="lead">어떤 일로 오셨나요?</p>' +
        '<div class="roles">' +
          role('brand', 'briefcase', '브랜드', '광주 팝업을 검토하고 있어요') +
          role('youth', 'sprout', '청년 창업자', '브랜드 팝업 옆에서 팝업을 열고 싶어요') +
          role('owner', 'building', '건물주', '빈 상가를 팝업 공간으로 내놓고 싶어요') +
        '</div>' +
        '<div class="bottom-cta"><button class="btn" id="go" disabled>시작하기</button></div>' +
      '</div>';

    function role(key, ico, title, desc) {
      return '<button class="role' + (picked === key ? ' on' : '') + '" data-role="' + key + '">' +
        '<span class="role-ico" data-icon="' + ico + '"></span>' +
        '<span><b>' + title + '</b><span class="d">' + desc + '</span></span>' +
      '</button>';
    }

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
      location.hash = '#/street';
    });
  },
};
