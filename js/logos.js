// =========================================================
// 팝업 프로필 그림 (시연용으로 새로 그린 가상 브랜드 로고)
// 인스타 팝업 계정 프로필의 '분위기'만 참고했어요: 캐릭터 그림, 글자 로고, 어두운 바탕의 선 그림 등.
// 실제 계정의 이름·그림은 쓰지 않았어요.
// 모두 48×48 칸에 그리고, 동그라미 안에 들어가요.
// 사진이 생기면 data.js 에서 photo 를 넣으면 이 그림 대신 사진이 보여요.
// =========================================================
const LOGOS = {
  // 모노하우스 (리빙·소품): 연회색 바탕, 집 선 그림 + 글자
  p1: '<rect width="48" height="48" fill="#F2F4F6"/>' +
      '<path d="M15 23 24 15l9 8M18 21v9h12v-9" fill="none" stroke="#333D4B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="24" y="39.5" text-anchor="middle" font-size="6" font-weight="800" letter-spacing="1.2" fill="#333D4B">MONO</text>',

  // 포레스트 레코드 (음반·굿즈): 짙은 초록 바탕, LP판 + 잎사귀
  p2: '<rect width="48" height="48" fill="#2F5D50"/>' +
      '<circle cx="23" cy="26" r="12" fill="none" stroke="#CFE3DA" stroke-width="1.6"/>' +
      '<circle cx="23" cy="26" r="7.5" fill="none" stroke="#CFE3DA" stroke-width="1" opacity=".6"/>' +
      '<circle cx="23" cy="26" r="2.6" fill="#CFE3DA"/>' +
      '<path d="M30 15c3-4 8-4 8-4s0 5-4 7c-2 1-4 0-4-3Z" fill="#CFE3DA"/>',

  // 어반니트 (패션): 크림 바탕, 뜨개 무늬
  p3: '<rect width="48" height="48" fill="#EFE6DA"/>' +
      '<path d="M8 17l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4M8 24l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4M8 31l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4" fill="none" stroke="#7A5C3E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',

  // 브루잉랩 (카페): 갈색 바탕, 컵과 김
  p4: '<rect width="48" height="48" fill="#5B4636"/>' +
      '<path d="M15 21h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7Z M31 23h1.5a3 3 0 0 1 0 6H31 M20 11c-2 2 2 3 0 6 M26 11c-2 2 2 3 0 6" fill="none" stroke="#F3E3CF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',

  // 플로우 스튜디오 (뷰티): 와인색 바탕, 물결
  p5: '<rect width="48" height="48" fill="#8C4A5A"/>' +
      '<path d="M9 18c5-5 9 5 15 0s10 5 15 0M9 25c5-5 9 5 15 0s10 5 15 0M9 32c5-5 9 5 15 0s10 5 15 0" fill="none" stroke="#F6DDE2" stroke-width="2" stroke-linecap="round"/>',

  // 동명 캔들랩 (공예): 어두운 바탕, 초 그림
  y1: '<rect width="48" height="48" fill="#333D4B"/>' +
      '<path d="M24 11c3.2 3 3.2 6 0 7.5-3.2-1.5-3.2-4.5 0-7.5Z" fill="#F5B83D"/>' +
      '<path d="M24 18.5v3" stroke="#F7F1E6" stroke-width="1.5" stroke-linecap="round"/>' +
      '<rect x="19.5" y="21.5" width="9" height="14" rx="1.5" fill="#F7F1E6"/>' +
      '<path d="M15 37.5h18" stroke="#F7F1E6" stroke-width="2" stroke-linecap="round"/>',

  // 양림 드로잉 (일러스트 굿즈): 흰 바탕, 곰 캐릭터 선 그림
  y2: '<rect width="48" height="48" fill="#FFFFFF"/>' +
      '<g fill="#FFFFFF" stroke="#191F28" stroke-width="2">' +
        '<circle cx="15" cy="17" r="4.5"/><circle cx="33" cy="17" r="4.5"/><circle cx="24" cy="27" r="12"/>' +
      '</g>' +
      '<circle cx="19.5" cy="25.5" r="1.6" fill="#191F28"/><circle cx="28.5" cy="25.5" r="1.6" fill="#191F28"/>' +
      '<ellipse cx="24" cy="30" rx="2" ry="1.4" fill="#191F28"/>' +
      '<path d="M21.5 33q2.5 2 5 0" fill="none" stroke="#191F28" stroke-width="1.6" stroke-linecap="round"/>',

  // 빛고을 베이크 (디저트): 밀 색 바탕, 빵 한 덩이
  y3: '<rect width="48" height="48" fill="#F6E7C8"/>' +
      '<path d="M11 31c0-7.5 5.5-13 13-13s13 5.5 13 13v2.5a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2Z" fill="#D9A35F"/>' +
      '<path d="M18 24l3 4M23.5 22l3 4M29 24l3 4" stroke="#F6E7C8" stroke-width="1.8" stroke-linecap="round"/>',
};
