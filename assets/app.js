/* ═════════════════════════════════════════════════════════════
   아크메르 동탄 독립 홈페이지 — 동작 스크립트
   ─────────────────────────────────────────────────────────────
   1) 95/99번지 탭 · 평면 17개 타입 전환
   2) 이미지 확대 모달 (휠·핀치·더블탭 확대, 드래그 이동, 이전/다음)
   3) 견본주택 방문예약 UI (4주 달력 · 30분 시간 슬롯)
   4) 새 Google Form([아크메르 동탄] 견본주택 방문예약 · 관심고객등록) 접수
      · 상동역 롯데캐슬 폼과는 완전히 분리된 전용 폼입니다.
   5) V2 하이엔드 업그레이드
      · UNIT PLAN 면적대별 큰 숫자 요약 카드 (17개 타입 데이터에서 자동 집계)
      · HIGH-END LIFE 01~06 인터랙티브 선택 바 (이미지 크로스페이드)
      · 첫 화면 핵심 혜택 팝업 + 오른쪽 3단 퀵 버튼
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var TEL = '1566-3713';

  /* ── Google Form 접수 설정 ────────────────────────────────
     · 설문 ID   : 1227mxmmIdkSmlKo2bFxCJMWy8did87qtFduDLQy41fU
     · 공개 URL  : https://docs.google.com/forms/d/e/1FAIpQLSc1eOdiShjgVLMJmcOfPKLGjU73d0YCreuTXHmlznclbQE-nw/viewform
     · 질문을 새로 만들거나 순서를 바꾸면 FORM_ENTRIES 도 함께 고칠 것. */
  var FORM_ENDPOINT = 'https://docs.google.com/forms/d/e/1FAIpQLSc1eOdiShjgVLMJmcOfPKLGjU73d0YCreuTXHmlznclbQE-nw/formResponse';
  var FORM_TIMEOUT_MS = 15000;
  var FORM_ENTRIES = {
    name:  'entry.695797462',    // 0. 이름 (필수)
    phone: 'entry.2000726597',   // 1. 연락처 (필수)
    unit:  'entry.1980636935',   // 2. 관심 평형 (드롭다운)
    slot:  'entry.1686418453',   // 3. 방문 희망 일시
    memo:  'entry.796077472',    // 4. 문의 내용
    utm:   'entry.1162278366',   // 5. 유입 매체/캠페인 (UTM)
    agree: 'entry.1651556959'    // 6. 개인정보 수집·이용 동의 (체크박스 · 선택지 '동의합니다')
  };
  var AGREE_VALUE = '동의합니다';

  /* ── 단지 · 평면 데이터 (원본 사이트와 동일 값) ─────────── */
  var COMPLEX = {
    '95': {
      name: '아크메르 동탄 95',
      siteplan: './assets/siteplan-95-ct6szmw1.jpg',
      galleryIndex: 7,
      rows: [
        ['대지위치', '경기도 화성시 동탄구 반송동 95번지'],
        ['건축규모', '지하 7층 ~ 지상 49층, 3개동'],
        ['세대수', '총 812세대'],
        ['주택형', '84C·F / 116A·B / 128A / 129B / PH184B / PH188A'],
        ['대지면적', '17,725.20㎡'],
        ['연면적', '233,312.65㎡'],
        ['건폐율 / 용적률', '53.32% / 798.19%'],
        ['입주예정', '2032년 1월 예정']
      ],
      community: {
        src: './assets/community-95-a3p7ae6g.jpg',
        alt: '아크메르 동탄 95 커뮤니티 배치 안내 이미지 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
        cap: '아크메르 동탄 95 커뮤니티 안내 (이미지컷)'
      }
    },
    '99': {
      name: '아크메르 동탄 99',
      siteplan: './assets/siteplan-99-trt1jgsj.jpg',
      galleryIndex: 8,
      rows: [
        ['대지위치', '경기도 화성시 동탄구 반송동 99번지'],
        ['건축규모', '지하 7층 ~ 지상 48층, 4개동'],
        ['세대수', '총 996세대'],
        ['주택형', '84A·B·C·D·E / 99A / 148E / 158D / 162C'],
        ['대지면적', '17,675.70㎡'],
        ['연면적', '233,287.51㎡'],
        ['건폐율 / 용적률', '55.63% / 795.80%'],
        ['입주예정', '2032년 1월 예정']
      ],
      community: {
        src: './assets/community-99-tmcyg6a1.jpg',
        alt: '아크메르 동탄 99 커뮤니티 배치 안내 이미지 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
        cap: '아크메르 동탄 99 커뮤니티 안내 (이미지컷)'
      }
    }
  };

  var UNITS = {
    '95': [
      { type: '84C',    households: 180, src: './assets/plan-95-84c-4rc1nh1y.jpg',    exclusive: '84.9970',  common: '30.5210', supply: '115.5180', other: '73.4251',  contract: '188.9431' },
      { type: '84F',    households: 90,  src: './assets/plan-95-84f-2gp4166s.jpg',    exclusive: '84.9998',  common: '32.1348', supply: '117.1346', other: '73.4275',  contract: '190.5621' },
      { type: '116A',   households: 92,  src: './assets/plan-95-116a-dbwfss7x.jpg',   exclusive: '116.9981', common: '39.6165', supply: '156.6146', other: '101.0694', contract: '257.6840' },
      { type: '116B',   households: 180, src: './assets/plan-95-116b-qkgknbqk.jpg',   exclusive: '116.9987', common: '41.6457', supply: '158.6444', other: '101.0701', contract: '259.7145' },
      { type: '128A',   households: 90,  src: './assets/plan-95-128a-24c4e761.jpg',   exclusive: '128.9983', common: '45.3824', supply: '174.3807', other: '111.4359', contract: '285.8166' },
      { type: '129B',   households: 176, src: './assets/plan-95-129b-x9pzpv2b.jpg',   exclusive: '129.9995', common: '47.3083', supply: '177.3078', other: '112.3008', contract: '289.6086' },
      { type: 'PH184B', households: 2,   src: './assets/plan-95-ph184b-49e9vtyz.jpg', exclusive: '184.9968', common: '68.7617', supply: '253.7585', other: '159.8106', contract: '413.5691' },
      { type: 'PH188A', households: 2,   src: './assets/plan-95-ph188a-rajd4afs.jpg', exclusive: '188.9949', common: '71.2665', supply: '260.2614', other: '163.2644', contract: '423.5258' }
    ],
    '99': [
      { type: '84A',    households: 334, src: './assets/plan-99-84a-325e6xdh.jpg',    exclusive: '84.9916',  common: '39.1190', supply: '124.1106', other: '78.1459',  contract: '202.2565' },
      { type: '84B',    households: 84,  src: './assets/plan-99-84b-9m8mdr4w.jpg',    exclusive: '84.9979',  common: '39.5771', supply: '124.5750', other: '78.1516',  contract: '202.7266' },
      { type: '84C',    households: 166, src: './assets/plan-99-84c-chj6vr0g.jpg',    exclusive: '84.9970',  common: '38.3498', supply: '123.3468', other: '78.1507',  contract: '201.4975' },
      { type: '84D',    households: 164, src: './assets/plan-99-84d-x8nhjh9g.jpg',    exclusive: '84.9948',  common: '39.0862', supply: '124.0810', other: '78.1487',  contract: '202.2297' },
      { type: '84E',    households: 164, src: './assets/plan-99-84e-mjg2xg8y.jpg',    exclusive: '84.9975',  common: '39.9002', supply: '124.8977', other: '78.1513',  contract: '203.0490' },
      { type: '99A',    households: 78,  src: './assets/plan-99-99a-m5r3gkrb.jpg',    exclusive: '99.9965',  common: '46.2896', supply: '146.2861', other: '91.9421',  contract: '238.2282' },
      { type: 'PH148E', households: 1,   src: './assets/plan-99-ph148e-a7gdtgg2.jpg', exclusive: '148.9945', common: '70.7349', supply: '219.7294', other: '136.9936', contract: '356.7230' },
      { type: 'PH158D', households: 1,   src: './assets/plan-99-ph158d-zn4zk27e.jpg', exclusive: '158.9937', common: '75.3923', supply: '234.3860', other: '146.1874', contract: '380.5734' },
      { type: 'PH162C', households: 4,   src: './assets/plan-99-ph162c-rdh56d5d.jpg', exclusive: '162.9999', common: '78.1933', supply: '241.1932', other: '149.8709', contract: '391.0641' }
    ]
  };

  var GALLERY = [
    { src: './assets/hero-main-q9gsyyq4.jpg',            label: '단지 투시도',                   alt: '아크메르 동탄 단지 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)' },
    { src: './assets/aerial-bird-sym81j3a.jpg',          label: '조감도 · 센트럴파크',           alt: '아크메르 동탄 조감도, 동탄 센트럴파크 전경 (CG 이미지로 실제와 차이가 있을 수 있습니다)' },
    { src: './assets/acmer-dusk-bpgfve0c.jpg',           label: '석양 투시도',                   alt: '아크메르 동탄 석양 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)' },
    { src: './assets/acmer-day-n9vpmpnk.jpg',            label: '주간 투시도',                   alt: '아크메르 동탄 주간 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)' },
    { src: './assets/avenue-watercolor-7zsxvskp.jpg',    label: '아크메르 에비뉴 · 반송역',      alt: '아크메르 동탄과 반송역(예정)을 그린 수채화풍 조감 이미지' },
    { src: './assets/avenue-dusk-aacpvv04.jpg',          label: '스트리트형 상업시설 (예시)',    alt: '스트리트형 상업시설 외관 예시 이미지 (AI 참고 이미지로 실제 설계와 다를 수 있습니다)' },
    { src: './assets/location-map-ny73fabr.jpg',         label: '입지 안내도',                   alt: '아크메르 동탄 입지 안내도 — 반송역(예정) 직결 추진, 동탄 센트럴파크, GTX-A 동탄역 위치' },
    { src: './assets/siteplan-95-ct6szmw1.jpg',          label: '95번지 단지배치도',             alt: '아크메르 동탄 95 단지배치도 (101·102·103동)' },
    { src: './assets/siteplan-99-trt1jgsj.jpg',          label: '99번지 단지배치도',             alt: '아크메르 동탄 99 단지배치도 (201·202·203·204동)' }
  ];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ═════════════════════════════════════════════════════════
     1) 스크롤 등장 효과
     ═════════════════════════════════════════════════════════ */
  (function initReveal() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* ═════════════════════════════════════════════════════════
     2) 모바일 메뉴
     ═════════════════════════════════════════════════════════ */
  (function initMobileMenu() {
    var btn = $('#menuBtn');
    var menu = $('#mobileMenu');
    if (!btn || !menu) return;
    function setOpen(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      btn.textContent = open ? '✕' : '☰';
    }
    btn.addEventListener('click', function () { setOpen(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  })();

  /* ═════════════════════════════════════════════════════════
     3) 95 / 99번지 공통 상태 (사이드바 · 사업개요 · 커뮤니티 탭)
     ═════════════════════════════════════════════════════════ */
  var summaryName = $('#summaryName');
  var summaryRows = $('#summaryRows');
  var siteplanBtn = $('#siteplanBtn');
  var siteplanImg = $('#siteplanImg');
  var siteplanCaption = $('#siteplanCaption');
  var communityImg = $('#communityImg');
  var communityCap = $('#communityCap');
  var communityZoomBtn = $('#communityZoomBtn');
  var currentComplex = '95';

  function setComplex(v, opts) {
    if (!COMPLEX[v]) return;
    currentComplex = v;
    opts = opts || {};
    $$('[data-complex-tab]').forEach(function (b) {
      var on = b.getAttribute('data-complex-tab') === v;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('is-active', on);
    });
    var c = COMPLEX[v];
    summaryName.textContent = c.name;
    summaryRows.innerHTML = c.rows.map(function (r) {
      return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join('');
    siteplanImg.src = c.siteplan;
    siteplanImg.alt = c.name + ' 단지배치도';
    /* 단지배치도 원본 비율(95번지 2000×1286 / 99번지 2000×1125)로 자리 확보 — 로딩 중 레이아웃 밀림 방지 */
    siteplanImg.style.aspectRatio = v === '99' ? '2000 / 1125' : '2000 / 1286';
    siteplanBtn.setAttribute('aria-label', c.name + ' 단지배치도 크게 보기');
    siteplanBtn.setAttribute('data-zoom-index', String(c.galleryIndex));
    siteplanCaption.textContent = c.name + ' 단지배치도 · 이미지를 누르면 크게 볼 수 있습니다';
    communityImg.src = c.community.src;
    communityImg.alt = c.community.alt;
    communityCap.textContent = c.community.cap + ' · 이미지를 누르면 크게 볼 수 있습니다';
    if (communityZoomBtn) {
      communityZoomBtn.setAttribute('aria-label', c.name + ' 커뮤니티 이미지 크게 보기');
    }
    if (opts.scrollToSummary) {
      var target = document.getElementById('summary');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  $$('[data-complex-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-complex-tab');
      setComplex(v, { scrollToSummary: b.classList.contains('side-tab') });
    });
  });

  /* ═════════════════════════════════════════════════════════
     4) 평면안내 — 17개 타입 탭
     ═════════════════════════════════════════════════════════ */
  var unitComplex = '95';
  var unitIndex = 0;
  var typeTabs = $('#typeTabs');
  var unitImgBtn = $('#unitImgBtn');
  var unitImg = $('#unitImg');
  var unitEyebrow = $('#unitEyebrow');
  var unitType = $('#unitType');
  var unitHouseholds = $('#unitHouseholds');
  var unitRows = $('#unitRows');
  var unitCall = $('#unitCall');

  function renderUnitTabs() {
    typeTabs.innerHTML = '';
    typeTabs.setAttribute('aria-label', unitComplex + '번지 타입 선택');
    UNITS[unitComplex].forEach(function (u, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'type-tab' + (i === unitIndex ? ' is-active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === unitIndex ? 'true' : 'false');
      b.setAttribute('aria-label', unitComplex + '번지 ' + u.type + ' 타입 평면도 보기');
      b.textContent = u.type;
      b.addEventListener('click', function () {
        unitIndex = i;
        renderUnit();
        syncUnitGroupActive();
      });
      typeTabs.appendChild(b);
    });
  }

  function renderUnit() {
    var list = UNITS[unitComplex];
    var s = list[unitIndex] || list[0];
    $$('.type-tab', typeTabs).forEach(function (b, i) {
      var on = i === unitIndex;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    unitImg.src = s.src;
    unitImg.alt = '아크메르 동탄 ' + unitComplex + ' ' + s.type + ' 타입 평면도 — 전용 ' + s.exclusive + '㎡, 공급 ' + s.supply + '㎡, ' + s.households + '세대';
    unitImgBtn.setAttribute('aria-label', unitComplex + '번지 ' + s.type + ' 평면도 크게 보기');
    unitEyebrow.textContent = 'ACMER ' + unitComplex;
    unitType.textContent = s.type;
    unitHouseholds.textContent = '아크메르 ' + unitComplex + ' · ' + s.households + '세대';
    var pyeong = (Number(s.supply) / 3.3058).toFixed(1);
    var rows = [
      ['전용면적', s.exclusive + '㎡'],
      ['공용면적', s.common + '㎡'],
      ['공급면적', s.supply + '㎡ (약 ' + pyeong + '평)'],
      ['기타공용면적', s.other + '㎡'],
      ['계약면적', s.contract + '㎡']
    ];
    unitRows.innerHTML = rows.map(function (r) {
      return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join('');
    unitCall.textContent = s.type + ' 잔여 동·호수 문의 ' + TEL;
    unitCall.setAttribute('aria-label', unitComplex + '번지 ' + s.type + ' 잔여 동·호수 문의 대표번호 ' + TEL + ' 전화하기');
  }

  function setUnitComplex(v) {
    if (!UNITS[v]) return;
    unitComplex = v;
    unitIndex = 0;
    $$('[data-unit-complex]').forEach(function (x) {
      var on = x.getAttribute('data-unit-complex') === v;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderUnitTabs();
    renderUnit();
    syncUnitGroupActive();
  }

  $$('[data-unit-complex]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-unit-complex');
      if (v === unitComplex) return;
      setUnitComplex(v);
    });
  });

  renderUnitTabs();
  renderUnit();

  /* ═════════════════════════════════════════════════════════
     5) 이미지 확대 모달
     ═════════════════════════════════════════════════════════ */
  var zoomModal = $('#zoomModal');
  var zoomStage = $('#zoomStage');
  var zoomImg = $('#zoomImg');
  var zoomLabel = $('#zoomLabel');
  var zoomCount = $('#zoomCount');
  var zoomAlt = $('#zoomAlt');
  var zoomPct = $('#zoomPct');
  var zoomHint = $('#zoomHint');
  var zoomInBtn = $('#zoomIn');
  var zoomOutBtn = $('#zoomOut');
  var zoomPrev = $('#zoomPrev');
  var zoomNext = $('#zoomNext');
  var zoomClose = $('#zoomClose');

  var ZMIN = 1, ZMAX = 5;
  var zItems = null, zIndex = 0, zScale = 1, zTx = 0, zTy = 0;
  var zAnimTimer = null;
  var lastMouseClickAt = 0;
  var lastTap = null;

  function clampScale(s) { return Math.min(ZMAX, Math.max(ZMIN, s)); }

  function clampPan(ns, nx, ny) {
    var s = clampScale(ns);
    if (s <= 1.001) return { s: 1, tx: 0, ty: 0 };
    var maxX = Math.abs(zoomImg.offsetWidth * s - zoomStage.clientWidth) / 2;
    var maxY = Math.abs(zoomImg.offsetHeight * s - zoomStage.clientHeight) / 2;
    return {
      s: s,
      tx: Math.min(maxX, Math.max(-maxX, nx)),
      ty: Math.min(maxY, Math.max(-maxY, ny))
    };
  }

  function applyZoom(animate) {
    if (animate) {
      zoomImg.classList.add('anim');
      clearTimeout(zAnimTimer);
      zAnimTimer = setTimeout(function () { zoomImg.classList.remove('anim'); }, 280);
    } else {
      zoomImg.classList.remove('anim');
    }
    zoomImg.style.transform = 'translate(' + zTx + 'px, ' + zTy + 'px) scale(' + zScale + ')';
    zoomPct.textContent = Math.round(zScale * 100) + '%';
    zoomStage.classList.toggle('is-zoomed', zScale > 1.05);
    zoomOutBtn.disabled = zScale <= 1.001;
    zoomInBtn.disabled = zScale >= ZMAX - 0.01;
    zoomHint.textContent = zScale > 1.05
      ? '드래그로 이동 · 두 번 눌러 원래 크기'
      : '두 손가락으로 벌리거나 두 번 눌러 확대 · 휠로도 확대';
  }

  function setZoom(ns, nx, ny, animate) {
    var r = clampPan(ns, nx, ny);
    zScale = r.s; zTx = r.tx; zTy = r.ty;
    applyZoom(animate);
  }

  function resetZoom(animate) { setZoom(1, 0, 0, animate); }

  /* 화면의 (cx, cy) 지점을 고정한 채 배율 변경 */
  function zoomAtPoint(newScale, cx, cy, animate) {
    var rect = zoomStage.getBoundingClientRect();
    var px = cx - (rect.left + rect.width / 2);
    var py = cy - (rect.top + rect.height / 2);
    var ns = clampScale(newScale);
    var ratio = ns / zScale;
    var nx = px - (px - zTx) * ratio;
    var ny = py - (py - zTy) * ratio;
    setZoom(ns, nx, ny, animate);
  }

  function zoomAtCenter(factor, animate) {
    var rect = zoomStage.getBoundingClientRect();
    zoomAtPoint(zScale * factor, rect.left + rect.width / 2, rect.top + rect.height / 2, animate);
  }

  function showZoomItem() {
    if (!zItems || !zItems.length) return;
    var it = zItems[zIndex] || zItems[0];
    zoomLabel.textContent = it.label;
    zoomCount.textContent = (zIndex + 1) + ' / ' + zItems.length;
    zoomAlt.textContent = it.alt;
    zoomModal.setAttribute('aria-label', it.label + ' 크게 보기');
    zoomImg.src = it.src;
    zoomImg.alt = it.alt;
    resetZoom(false);
  }

  function openZoom(items, index) {
    zItems = items;
    zIndex = Math.max(0, Math.min(items.length - 1, index || 0));
    zoomModal.hidden = false;
    document.body.style.overflow = 'hidden';
    showZoomItem();
    zoomClose.focus({ preventScroll: true });
  }

  function closeZoom() {
    zoomModal.hidden = true;
    document.body.style.overflow = '';
    zItems = null;
    zoomImg.removeAttribute('src');
  }

  function stepZoom(delta) {
    if (!zItems) return;
    zIndex = (zIndex + delta + zItems.length) % zItems.length;
    showZoomItem();
  }

  /* 갤러리·섹션 이미지 버튼: data-zoom-group="gallery" data-zoom-index="N" */
  $$('[data-zoom-group="gallery"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.getAttribute('data-zoom-index'), 10) || 0;
      openZoom(GALLERY, idx);
    });
  });

  /* 커뮤니티 이미지 확대: 95 / 99번지 2장 모달로 연결 */
  if (communityZoomBtn) {
    communityZoomBtn.addEventListener('click', function () {
      var items = ['95', '99'].map(function (k) {
        return {
          src: COMPLEX[k].community.src,
          label: COMPLEX[k].name + ' 커뮤니티 안내',
          alt: COMPLEX[k].community.alt
        };
      });
      openZoom(items, currentComplex === '99' ? 1 : 0);
    });
  }

  /* 평면도 확대: 현재 단지 타입 목록 전체를 모달 아이템으로 구성 */
  unitImgBtn.addEventListener('click', function () {
    var list = UNITS[unitComplex];
    var items = list.map(function (u) {
      return {
        src: u.src,
        label: unitComplex + '번지 ' + u.type + ' 평면도',
        alt: '아크메르 동탄 ' + unitComplex + ' ' + u.type + ' 타입 평면도 — 전용 ' + u.exclusive + '㎡, 공급 ' + u.supply + '㎡, ' + u.households + '세대 (발코니 확장형 기준, 실제와 차이가 있을 수 있습니다)'
      };
    });
    openZoom(items, unitIndex);
  });

  zoomClose.addEventListener('click', closeZoom);
  zoomPrev.addEventListener('click', function () { stepZoom(-1); });
  zoomNext.addEventListener('click', function () { stepZoom(1); });
  zoomInBtn.addEventListener('click', function () { zoomAtCenter(1.5, true); });
  zoomOutBtn.addEventListener('click', function () { zoomAtCenter(1 / 1.5, true); });
  zoomPct.addEventListener('click', function () { resetZoom(true); });

  window.addEventListener('keydown', function (e) {
    if (zoomModal.hidden) return;
    if (e.key === 'Escape') closeZoom();
    else if (e.key === 'ArrowRight') stepZoom(1);
    else if (e.key === 'ArrowLeft') stepZoom(-1);
    else if (e.key === '+' || e.key === '=') zoomAtCenter(1.5, true);
    else if (e.key === '-') zoomAtCenter(1 / 1.5, true);
    else if (e.key === '0') resetZoom(true);
  });

  zoomStage.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (zoomModal.hidden) return;
    var factor = Math.exp(-e.deltaY * 0.0016);
    zoomAtPoint(zScale * factor, e.clientX, e.clientY, false);
  }, { passive: false });

  zoomStage.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* 포인터: 휠 외에 드래그 이동 · 핀치 확대 · 더블클릭/더블탭 확대 */
  var pointers = new Map();
  var drag = null;
  var pinch = null;

  zoomStage.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('.zoom-ctrl')) return;
    if (e.button !== undefined && e.button !== 0) return;
    try { zoomStage.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinch = {
        dist: Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
        scale: zScale, tx: zTx, ty: zTy,
        midX: (pts[0].x + pts[1].x) / 2, midY: (pts[0].y + pts[1].y) / 2
      };
      drag = null;
    } else if (pointers.size === 1) {
      drag = {
        x: e.clientX, y: e.clientY, tx: zTx, ty: zTy,
        downAt: performance.now(), downX: e.clientX, downY: e.clientY,
        moved: false, pointerType: e.pointerType
      };
    }
  });

  zoomStage.addEventListener('pointermove', function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinch && pointers.size >= 2) {
      var pts = Array.from(pointers.values());
      var dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      var ns = clampScale(pinch.scale * (dist / pinch.dist));
      var ratio = ns / pinch.scale;
      var rect = zoomStage.getBoundingClientRect();
      var mx = (pts[0].x + pts[1].x) / 2 - (rect.left + rect.width / 2);
      var my = (pts[0].y + pts[1].y) / 2 - (rect.top + rect.height / 2);
      var smx = pinch.midX - (rect.left + rect.width / 2);
      var smy = pinch.midY - (rect.top + rect.height / 2);
      setZoom(ns, mx - (smx - pinch.tx) * ratio, my - (smy - pinch.ty) * ratio, false);
      return;
    }

    if (drag && pointers.size === 1) {
      if (Math.hypot(e.clientX - drag.downX, e.clientY - drag.downY) > 6) drag.moved = true;
      if (drag.moved && zScale > 1) {
        zoomStage.classList.add('is-dragging');
        setZoom(zScale, drag.tx + (e.clientX - drag.x), drag.ty + (e.clientY - drag.y), false);
      }
    }
  });

  function endPointer(e, cancelled) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);

    if (pinch && pointers.size === 1) {
      var rest = Array.from(pointers.values())[0];
      pinch = null;
      drag = { x: rest.x, y: rest.y, tx: zTx, ty: zTy, downAt: performance.now(), downX: rest.x, downY: rest.y, moved: true, pointerType: e.pointerType };
      return;
    }
    if (pointers.size > 0) return;
    pinch = null;
    zoomStage.classList.remove('is-dragging');

    var d = drag;
    drag = null;
    if (cancelled || !d || d.moved) return;
    if (performance.now() - d.downAt > 350) return;

    if (d.pointerType === 'mouse') {
      var now = performance.now();
      if (now - lastMouseClickAt < 400) {
        lastMouseClickAt = 0;
        if (zScale > 1.05) resetZoom(true);
        else zoomAtPoint(2.5, e.clientX, e.clientY, true);
      } else {
        lastMouseClickAt = now;
      }
    } else {
      var t = performance.now();
      if (lastTap && t - lastTap.at < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 48) {
        lastTap = null;
        if (zScale > 1.05) resetZoom(true);
        else zoomAtPoint(2.5, e.clientX, e.clientY, true);
      } else {
        lastTap = { at: t, x: e.clientX, y: e.clientY };
      }
    }
  }
  zoomStage.addEventListener('pointerup', function (e) { endPointer(e, false); });
  zoomStage.addEventListener('pointercancel', function (e) { endPointer(e, true); });

  /* ═════════════════════════════════════════════════════════
     6) 방문예약 — 달력 · 시간 · Google Form 접수
     ═════════════════════════════════════════════════════════ */
  var UTM_STORE_KEY = 'acmer_utm';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'];
  var SITE_HOSTS = ['acmer.bunyanghomeflix.kr', 'dongtan.bunyanghomeflix.kr', location.hostname];

  function readUtmFromUrl() {
    var sp = new URLSearchParams(location.search);
    var out = {};
    UTM_KEYS.forEach(function (k) {
      var v = (sp.get(k) || '').trim();
      if (v) out[k] = v;
    });
    return out;
  }
  function loadUtm() {
    try { return JSON.parse(sessionStorage.getItem(UTM_STORE_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveUtm() {
    var saved = loadUtm();
    var utm = readUtmFromUrl();
    if (Object.keys(utm).length) {
      try { sessionStorage.setItem(UTM_STORE_KEY, JSON.stringify(utm)); } catch (e) {}
      return utm;
    }
    if (Object.keys(saved).length) return saved;
    var host = '';
    try { host = new URL(document.referrer).hostname; } catch (e) {}
    if (host && SITE_HOSTS.indexOf(host) === -1) {
      var ref = { ref: host };
      try { sessionStorage.setItem(UTM_STORE_KEY, JSON.stringify(ref)); } catch (e) {}
      return ref;
    }
    return {};
  }
  function utmTag() {
    var info = loadUtm();
    var parts = [];
    if (info.utm_source) parts.push('utm_source=' + info.utm_source);
    if (info.utm_medium) parts.push('utm_medium=' + info.utm_medium);
    if (info.utm_campaign) parts.push('utm_campaign=' + info.utm_campaign);
    if (parts.length) return '[유입] ' + parts.join(' / ');
    if (info.ref) return '[유입] ref:' + info.ref;
    return '[유입] 직접방문';
  }
  saveUtm();

  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var TIME_SLOTS = [];
  for (var mi = 0; mi < 17; mi++) {
    var mins = 600 + mi * 30;
    TIME_SLOTS.push(String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'));
  }

  /* 한국시간(KST) 기준 날짜 — UTC 자정으로 정규화한 Date */
  function kstDate(offsetDays) {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + (offsetDays || 0)));
  }
  function isoOf(d) { return d.toISOString().slice(0, 10); }
  function fmtKo(iso) {
    var d = new Date(iso + 'T00:00:00Z');
    if (isNaN(d.getTime())) return iso;
    return d.getUTCFullYear() + '년 ' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일 (' + (WEEK_KO[d.getUTCDay()] || '') + ')';
  }

  var calDays = $('#calDays');
  var calLabel = $('#calLabel');
  var calPrev = $('#calPrev');
  var calNext = $('#calNext');
  var calNote = $('#calNote');
  var timeSlotsEl = $('#timeSlots');
  var chosenSlot = $('#chosenSlot');
  var reserveForm = $('#reserveForm');
  var reserveDone = $('#reserveDone');
  var doneMsg = $('#doneMsg');
  var reserveAgain = $('#reserveAgain');
  var reserveErr = $('#reserveErr');
  var reserveSubmit = $('#reserveSubmit');
  var nameEl = $('#reg-name');
  var phoneEl = $('#reg-phone');
  var unitEl = $('#reg-unit');
  var msgEl = $('#reg-message');
  var agreeEl = $('#reg-agree');

  function kstNowMins() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return t.getUTCHours() * 60 + t.getUTCMinutes();
  }
  function slotMins(t) {
    var p = t.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  function availableSlots(dateIso) {
    var todayIso = isoOf(kstDate(0));
    if (dateIso !== todayIso) return TIME_SLOTS.slice();
    var nowM = kstNowMins();
    return TIME_SLOTS.filter(function (t) { return slotMins(t) > nowM; });
  }

  var weekOffset = 0;
  var initialToday = isoOf(kstDate(0));
  var initialTodaySlots = availableSlots(initialToday);
  var selDate = initialTodaySlots.length ? initialToday : isoOf(kstDate(1));
  var selTime = initialTodaySlots.length ? initialTodaySlots[0] : '10:00';

  function renderCalendar() {
    var todayIso = isoOf(kstDate(0));
    var tomorrowIso = isoOf(kstDate(1));
    var todaySlots = availableSlots(todayIso);
    var todayClosed = todaySlots.length === 0;
    if (selDate === todayIso && todayClosed) {
      selDate = tomorrowIso;
      selTime = '10:00';
    }
    if (calNote) {
      calNote.textContent = todayClosed
        ? '오늘 방문 접수는 마감되어 내일부터 고를 수 있습니다.'
        : '당일 예약이 가능하며, 지난 시간은 자동으로 사라집니다.';
    }
    var base = kstDate(weekOffset * 7);
    var y = base.getUTCFullYear();
    var m = base.getUTCMonth();
    calLabel.textContent = y + '년 ' + (m + 1) + '월';
    calPrev.disabled = weekOffset <= 0;
    calNext.disabled = weekOffset >= 3;

    calDays.innerHTML = '';
    for (var i = 0; i < 7; i++) {
      (function (i) {
        var d = new Date(Date.UTC(y, m, base.getUTCDate() + i));
        var iso = isoOf(d);
        var dow = d.getUTCDay();
        var isToday = iso === todayIso;
        var isClosed = isToday && todayClosed;
        var isSel = iso === selDate;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cal-day' + (dow === 6 ? ' sat' : dow === 0 ? ' sun' : '') + (isSel ? ' is-selected' : '');
        b.disabled = isClosed;
        b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        b.setAttribute('aria-label', isClosed ? '오늘은 방문 접수 마감' : fmtKo(iso) + ' 방문');
        var dowLabel = isToday ? '오늘' : iso === tomorrowIso ? '내일' : WEEK_KO[dow];
        var dowEl = document.createElement('span');
        dowEl.className = 'dow';
        dowEl.textContent = dowLabel;
        var numEl = document.createElement('span');
        numEl.className = 'num';
        numEl.textContent = isClosed ? '마감' : String(d.getUTCDate());
        b.appendChild(dowEl);
        b.appendChild(numEl);
        b.addEventListener('click', function () {
          if (isClosed) return;
          selDate = iso;
          var avail = availableSlots(selDate);
          if (avail.indexOf(selTime) === -1) selTime = avail[0] || '10:00';
          renderCalendar();
          renderTimes();
          updateChosen();
        });
        calDays.appendChild(b);
      })(i);
    }
  }

  function renderTimes() {
    var avail = availableSlots(selDate);
    if (!avail.length) {
      selDate = isoOf(kstDate(1));
      avail = availableSlots(selDate);
    }
    if (avail.indexOf(selTime) === -1) selTime = avail[0];
    timeSlotsEl.innerHTML = '';
    avail.forEach(function (t) {
      var on = t === selTime;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'time-slot' + (on ? ' is-selected' : '');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', t + ' 방문');
      b.textContent = t;
      b.addEventListener('click', function () {
        selTime = t;
        renderTimes();
        updateChosen();
      });
      timeSlotsEl.appendChild(b);
    });
  }

  function updateChosen() {
    chosenSlot.textContent = fmtKo(selDate) + ' · ' + selTime;
  }

  calPrev.addEventListener('click', function () {
    weekOffset = Math.max(0, weekOffset - 1);
    renderCalendar();
  });
  calNext.addEventListener('click', function () {
    weekOffset = Math.min(3, weekOffset + 1);
    renderCalendar();
  });

  renderCalendar();
  renderTimes();
  updateChosen();

  /* 당일 지난 시간 자동 제거 (1분마다 현재 시각 기준 갱신) */
  setInterval(function () {
    renderCalendar();
    renderTimes();
    updateChosen();
  }, 60 * 1000);

  function showErr(msg) {
    reserveErr.textContent = msg;
    reserveErr.hidden = false;
  }
  function clearErr() {
    reserveErr.hidden = true;
    reserveErr.textContent = '';
  }

  /* Google Forms 로 접수 전송 — CORS 응답 헤더가 없어 no-cors 로 전송만 하고,
     네트워크 오류로 reject 되지 않으면 접수된 것으로 봅니다. */
  function sendReservation(payload) {
    var params = new URLSearchParams();
    params.append(FORM_ENTRIES.name, payload.name || '');
    params.append(FORM_ENTRIES.phone, payload.phone || '');
    if (payload.unit) params.append(FORM_ENTRIES.unit, payload.unit);
    params.append(FORM_ENTRIES.slot, payload.slot || '미선택');
    params.append(FORM_ENTRIES.memo, payload.memo || '');
    params.append(FORM_ENTRIES.utm, payload.utm || '[유입] 직접방문');
    params.append(FORM_ENTRIES.agree, AGREE_VALUE);

    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, FORM_TIMEOUT_MS);
    return fetch(FORM_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: params.toString(),
      signal: ctrl.signal
    }).then(function () {
      return true;
    }).catch(function (err) {
      console.warn('[방문예약] 접수 전송 실패:', err);
      return false;
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  function showDone(name, phone) {
    doneMsg.textContent = '';
    doneMsg.appendChild(document.createTextNode(name + '님, '));
    var strong = document.createElement('strong');
    strong.textContent = fmtKo(selDate) + ' ' + selTime;
    doneMsg.appendChild(strong);
    doneMsg.appendChild(document.createTextNode(' 방문으로 신청이 접수되었습니다. 상담 담당자가 ' + phone + '로 확인 전화를 드려 예약을 확정해 드리겠습니다.'));
    reserveForm.hidden = true;
    reserveDone.hidden = false;
    /* 완료 안내가 화면 밖으로 밀리지 않도록 카드 위치로 부드럽게 이동 */
    try { reserveDone.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
  }

  function resetReserve() {
    reserveForm.reset();
    agreeEl.checked = false;
    weekOffset = 0;
    selDate = isoOf(kstDate(1));
    selTime = '10:00';
    clearErr();
    renderCalendar();
    renderTimes();
    updateChosen();
    reserveDone.hidden = true;
    reserveForm.hidden = false;
    nameEl.focus({ preventScroll: true });
  }

  reserveAgain.addEventListener('click', resetReserve);

  reserveForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErr();
    var name = nameEl.value.trim();
    var phone = phoneEl.value.trim();
    if (!name) { showErr('이름을 입력해 주세요.'); nameEl.focus(); return; }
    if (phone.replace(/[^0-9]/g, '').length < 9) { showErr('연락처를 정확히 입력해 주세요.'); phoneEl.focus(); return; }
    if (!agreeEl.checked) { showErr('개인정보 수집·이용에 동의해 주세요.'); agreeEl.focus(); return; }

    var payload = {
      name: name,
      phone: phone,
      unit: unitEl.value,
      slot: fmtKo(selDate) + ' · ' + selTime,
      memo: msgEl.value.trim(),
      utm: utmTag()
    };

    reserveSubmit.disabled = true;
    reserveSubmit.textContent = '접수 중…';

    sendReservation(payload).then(function (ok) {
      reserveSubmit.disabled = false;
      reserveSubmit.textContent = '방문예약 신청하기';
      if (ok) showDone(name, phone);
      else showErr('접수 중 문제가 발생했습니다. 전화로 문의해 주세요. ' + TEL);
    });
  });

  /* ═════════════════════════════════════════════════════════
     7) UNIT PLAN — 면적대별 큰 숫자 요약 카드
        · UNITS(95번지 8 + 99번지 9 = 17타입)에서 세대수를 그대로 집계
        · 카드/타입 칩 클릭 → 해당 평면도 탭·도면으로 바로 전환 + 이동
     ═════════════════════════════════════════════════════════ */
  var UNIT_GROUPS = [
    { key: '84',  big: '84',      suffix: '㎡',        size: '',   link: '95:84C' },
    { key: '99',  big: '99',      suffix: '㎡',        size: '',   link: '99:99A' },
    { key: '116', big: '116',     suffix: '㎡',        size: '',   link: '95:116A' },
    { key: '128', big: '128·129', suffix: '㎡',        size: 'sm', link: '95:128A' },
    { key: 'PH',  big: 'PH',      suffix: '148~188㎡', size: 'ph', link: '95:PH184B' }
  ];

  function groupKeyOf(type) {
    if (type.indexOf('PH') === 0) return 'PH';
    var n = parseInt(type, 10);
    if (n === 84) return '84';
    if (n === 99) return '99';
    if (n === 116) return '116';
    return '128'; /* 128A · 129B */
  }

  function compactTypes(list) {
    if (list.length < 2) return list.join('');
    var prefix = list[0].replace(/[A-Z]$/, '');
    var samePrefix = list.every(function (t) { return t.replace(/[A-Z]$/, '') === prefix; });
    if (!samePrefix) return list.join('·');
    return list[0] + '·' + list.slice(1).map(function (t) { return t.replace(prefix, ''); }).join('·');
  }

  function buildUnitGroups() {
    var groups = {};
    UNIT_GROUPS.forEach(function (g) { groups[g.key] = { def: g, count: 0, types: [] }; });
    ['95', '99'].forEach(function (c) {
      UNITS[c].forEach(function (u, i) {
        var k = groupKeyOf(u.type);
        if (!groups[k]) return;
        groups[k].count += u.households;
        groups[k].types.push({ complex: c, type: u.type, index: i, households: u.households });
      });
    });
    return groups;
  }

  function typesLine(types) {
    var byComplex = { '95': [], '99': [] };
    types.forEach(function (t) { byComplex[t.complex].push(t.type); });
    return ['95', '99'].filter(function (c) { return byComplex[c].length; }).map(function (c) {
      return c + ' ' + compactTypes(byComplex[c]);
    }).join(' / ');
  }

  var unitSummaryList = $('#unitSummaryList');
  var unitDetail = $('#unitDetail');

  function syncUnitGroupActive() {
    if (!unitSummaryList) return;
    var cur = UNITS[unitComplex] && UNITS[unitComplex][unitIndex];
    if (!cur) return;
    var key = groupKeyOf(cur.type);
    var jump = unitComplex + ':' + cur.type;
    $$('.us-card', unitSummaryList).forEach(function (card) {
      var on = card.getAttribute('data-group') === key;
      card.classList.toggle('is-active', on);
      var main = $('.us-main', card);
      if (main) main.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.us-chip', unitSummaryList).forEach(function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-unit-jump') === jump);
    });
  }

  function selectUnit(complex, type, opts) {
    opts = opts || {};
    var list = UNITS[complex];
    if (!list) return false;
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === type) { idx = i; break; }
    }
    if (idx < 0) return false;
    var complexChanged = complex !== unitComplex;
    unitComplex = complex;
    unitIndex = idx;
    $$('[data-unit-complex]').forEach(function (x) {
      var on = x.getAttribute('data-unit-complex') === complex;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (complexChanged) renderUnitTabs();
    renderUnit();
    syncUnitGroupActive();
    if (opts.scroll && unitDetail) {
      try { unitDetail.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      catch (e) { try { unitDetail.scrollIntoView(); } catch (e2) {} }
    }
    return true;
  }

  function renderUnitSummary() {
    if (!unitSummaryList) return;
    var groups = buildUnitGroups();
    unitSummaryList.innerHTML = '';
    UNIT_GROUPS.forEach(function (g) {
      var info = groups[g.key];
      if (!info || !info.types.length) return;
      var li = document.createElement('li');
      li.className = 'us-card';
      li.setAttribute('data-group', g.key);

      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'us-main';
      main.setAttribute('data-unit-jump', g.link);
      main.setAttribute('aria-pressed', 'false');
      main.setAttribute('aria-label', (g.key === 'PH' ? '펜트하우스 ' : '전용 ' + g.big + '㎡ ') + info.count.toLocaleString('ko-KR') + '세대 — 대표 타입 평면도 보기');
      main.innerHTML =
        '<span class="us-area' + (g.size ? ' us-area--' + g.size : '') + '">' + g.big + '<small>' + g.suffix + '</small></span>' +
        '<span class="us-meta"><span class="us-count">' + info.count.toLocaleString('ko-KR') + '<small>세대</small></span>' +
        '<span class="us-typename">' + typesLine(info.types) + '</span></span>' +
        '<span class="us-go" aria-hidden="true">→</span>';
      li.appendChild(main);

      var chips = document.createElement('div');
      chips.className = 'us-chips';
      info.types.forEach(function (t) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'us-chip';
        chip.setAttribute('data-unit-jump', t.complex + ':' + t.type);
        chip.setAttribute('aria-label', t.complex + '번지 ' + t.type + ' 타입 평면도 보기');
        chip.innerHTML = '<em>' + t.complex + '</em>' + t.type;
        chips.appendChild(chip);
      });
      li.appendChild(chips);
      unitSummaryList.appendChild(li);
    });
    syncUnitGroupActive();
  }

  if (unitSummaryList) {
    unitSummaryList.addEventListener('click', function (e) {
      var el = e.target;
      while (el && el !== unitSummaryList && !(el.getAttribute && el.getAttribute('data-unit-jump'))) {
        el = el.parentElement;
      }
      if (!el || el === unitSummaryList) return;
      var parts = el.getAttribute('data-unit-jump').split(':');
      selectUnit(parts[0], parts[1], { scroll: true });
    });
  }

  renderUnitSummary();

  /* ═════════════════════════════════════════════════════════
     8) HIGH-END LIFE — 01~06 인터랙티브 선택 바
        · 페이지에 이미 있는 확인된 사실 + 실제 보유 이미지만 사용
        · 데스크톱: 호버·클릭 전환 / 모바일: 탭하면 열리고 패널로 스크롤
     ═════════════════════════════════════════════════════════ */
  var HE_ITEMS = [
    {
      num: '01', en: 'LANDMARK LIFE',
      ko: '동탄의 기준을 세우는 트윈 랜드마크',
      img: './assets/hero-main-q9gsyyq4.jpg',
      alt: '아크메르 동탄 단지 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
      frame: false,
      points: [
        '최고 49층 · 총 1,808세대 주상복합 (95번지 812세대 · 99번지 996세대)',
        '95·99번지 두 단지가 하나로 이루는 동탄 하이엔드 랜드마크',
        '95번지 지하 7층~지상 49층 3개동 / 99번지 지하 7층~지상 48층 4개동',
        '2032년 1월 입주 예정'
      ],
      link: '#summary', linkText: '사업개요 보기'
    },
    {
      num: '02', en: 'BRAND LIFE',
      ko: '아크메르, 정점의 라이프',
      img: './assets/acmer-day-n9vpmpnk.jpg',
      alt: '아크메르 동탄 주간 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
      frame: false,
      points: [
        'Acme(정점)·Revolution·Richness·Rarity·Relax·Respect를 담은 브랜드',
        '텍스타일 아티스트 자나이나 미레이로(Janaïna Milheiro)의 외관 디자인',
        '마루·벽체·주방가구·수전까지 오리지널 유럽산 하이엔드 마감재',
        '포스코이앤씨 시공'
      ],
      link: '#brand', linkText: '브랜드 스토리 보기'
    },
    {
      num: '03', en: 'PARK LIFE',
      ko: '센트럴파크와 반석산, 더블 파크 프리미엄',
      img: './assets/aerial-bird-sym81j3a.jpg',
      alt: '동탄 센트럴파크 전경 조감도 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
      frame: false,
      points: [
        '동탄 센트럴파크와 반석산 근린공원을 모두 마주하는 자리',
        '일부 세대는 더블 파노라마 뷰를 누립니다',
        '동탄1신도시 중심, 자연과 도심을 함께 누리는 위치'
      ],
      link: '#location', linkText: '입지환경 보기'
    },
    {
      num: '04', en: 'CITY LIFE',
      ko: '동탄 중심 입지, 누구보다 빠른 출퇴근',
      img: './assets/avenue-watercolor-7zsxvskp.jpg',
      alt: '아크메르 동탄과 반송역(예정)을 그린 수채화풍 조감 이미지',
      frame: true,
      points: [
        '반송역(예정, 가칭) 직결 계획 추진 — 인허가 과정에서 변경·취소될 수 있습니다',
        'GTX-A·SRT가 정차하는 동탄역 광역환승센터 생활권',
        '삼성전자 화성캠퍼스 도보권 · 기흥캠퍼스도 인접한 직주근접 입지'
      ],
      link: '#location', linkText: '입지환경 보기'
    },
    {
      num: '05', en: 'RESORT LIFE',
      ko: '하루의 여가를 완성하는 하이엔드 커뮤니티',
      img: './assets/community-95-a3p7ae6g.jpg',
      alt: '아크메르 동탄 95 커뮤니티 배치 안내 이미지 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
      frame: true,
      tall: true,
      points: [
        'GOLF & FITNESS — 피트니스센터 · 필라테스실 · 스트레칭실 · 골프연습장 · 스크린골프 · 퍼팅존 · 벙커존',
        'WELLNESS & LOUNGE — 건식 사우나 · 게스트하우스 · 티하우스 · 휴게시설 · 테라스',
        'EDUCATION — 작은도서관(북카페) · 프리미엄독서실 · 어린이집'
      ],
      link: '#community', linkText: '커뮤니티 보기'
    },
    {
      num: '06', en: 'BENEFIT LIFE',
      ko: '2027.01.03 선착순 동·호 지정계약',
      img: './assets/acmer-dusk-bpgfve0c.jpg',
      alt: '아크메르 동탄 석양 투시도 (CG 이미지로 실제와 차이가 있을 수 있습니다)',
      frame: false,
      points: [
        '전 세대 1차 계약금 1,000만원 · 2027.01.03 전타입 선착순 동·호 지정계약 Coming Soon',
        '계약금 3회 분납 (2회차 계약금 5% - 1,000만원 · 3회차 잔여 5% 2027.12.31)',
        '중도금 1~4회차 기표일 이월 (2028.03.31 · 2028.12.05 · 2029.10.05 · 2030.05.05) · 5~6회차 연체이자율 연 4.5%',
        '발코니 확장비 무상제공 (입주축하금 지원 · 무상제공 품목 동일)',
        '청약통장 無 · 재당첨제한 無 · 주택수포함 無(청약시)',
        '입주 전 전매 가능 (95번지 2029.11.03 이후 / 99번지 2029.11.04 이후)',
        '실거주의무 미적용 (최초 계약자)'
      ],
      link: '#keypoint', linkText: '계약 혜택 보기'
    }
  ];

  var heList = $('#heList');
  var hePanel = $('#hePanel');
  var heMedia = $('#heMedia');
  var heImgA = $('#heImgA');
  var heImgB = $('#heImgB');
  var heCapNum = $('#heCapNum');
  var heCapEn = $('#heCapEn');
  var heInfoEn = $('#heInfoEn');
  var heInfoTitle = $('#heInfoTitle');
  var hePoints = $('#hePoints');
  var heLink = $('#heLink');

  var heIndex = 0;
  var heFront = heImgA;
  var heBack = heImgB;
  var heButtons = [];

  function preloadHeImages() {
    HE_ITEMS.forEach(function (it) {
      var img = new Image();
      img.src = it.img;
    });
  }

  function maybeScrollHePanel() {
    if (!hePanel) return;
    if (window.matchMedia && window.matchMedia('(min-width: 1024px)').matches) return;
    var r = hePanel.getBoundingClientRect();
    /* 모바일: 패널이 화면 아래로 잘려 있거나 거의 안 보이면 패널 시작 위치로 부드럽게 이동 */
    if (r.top > window.innerHeight - 180 || r.bottom > window.innerHeight - 40 || r.bottom < 80) {
      try { hePanel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    }
  }

  function paintHe(i) {
    var it = HE_ITEMS[i];
    if (!it) return;
    heButtons.forEach(function (b, k) {
      var on = k === i;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (hePanel) {
      hePanel.classList.toggle('he-panel--frame', !!it.frame);
      hePanel.classList.toggle('he-panel--tall', !!it.tall);
      hePanel.setAttribute('aria-labelledby', 'heTab' + i);
    }
    heCapNum.textContent = it.num;
    heCapEn.textContent = it.en;
    heInfoEn.textContent = it.en;
    heInfoTitle.textContent = it.ko;
    hePoints.innerHTML = it.points.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    heLink.setAttribute('href', it.link);
    heLink.innerHTML = it.linkText + ' <span aria-hidden="true">→</span>';

    /* 이미지 크로스페이드: 현재 레이어와 다음 레이어를 겹쳐 부드럽게 전환 */
    var frontSrc = heFront.getAttribute('src') || '';
    if (frontSrc !== it.img) {
      heBack.src = it.img;
      heBack.alt = it.alt;
      heBack.removeAttribute('aria-hidden');
      heBack.classList.add('is-on');
      heFront.classList.remove('is-on');
      heFront.setAttribute('aria-hidden', 'true');
      var t = heFront; heFront = heBack; heBack = t;
    } else {
      heFront.alt = it.alt;
    }
  }

  function activateHe(i, fromClick) {
    if (!HE_ITEMS[i]) return;
    if (i !== heIndex) {
      heIndex = i;
      paintHe(i);
    }
    if (fromClick) maybeScrollHePanel();
  }

  function renderHeList() {
    if (!heList) return;
    HE_ITEMS.forEach(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'he-item' + (i === 0 ? ' is-active' : '');
      b.id = 'heTab' + i;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-controls', 'hePanel');
      b.setAttribute('aria-label', it.num + ' ' + it.en + ' — ' + it.ko);
      b.innerHTML = '<span class="he-num">' + it.num + '</span>' +
        '<span class="he-item-body"><span class="he-en">' + it.en + '</span><span class="he-ko">' + it.ko + '</span></span>' +
        '<span class="he-arrow" aria-hidden="true">→</span>';
      b.addEventListener('click', function () { activateHe(i, true); });
      b.addEventListener('mouseenter', function () {
        if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) activateHe(i, false);
      });
      b.addEventListener('keydown', function (e) {
        var next = -1;
        if (e.key === 'ArrowDown') next = (i + 1) % HE_ITEMS.length;
        else if (e.key === 'ArrowUp') next = (i - 1 + HE_ITEMS.length) % HE_ITEMS.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = HE_ITEMS.length - 1;
        if (next >= 0) {
          e.preventDefault();
          activateHe(next, false);
          if (heButtons[next]) heButtons[next].focus();
        }
      });
      heList.appendChild(b);
      heButtons.push(b);
    });
  }

  if (heList && hePanel) {
    renderHeList();
    paintHe(0);
    preloadHeImages();
  }

  /* ═════════════════════════════════════════════════════════
     9) 첫 화면 핵심 혜택 팝업 · 오른쪽 3단 퀵 버튼
        · localStorage 키 acmer_benefit_popup_hide_date = YYYY-MM-DD (KST)
        · 같은 날에는 '오늘 하루 보지 않기' 후 다시 뜨지 않음
        · 퀵 버튼의 [혜택]은 저장값과 무관하게 다시 열기
     ═════════════════════════════════════════════════════════ */
  var BPOP_KEY = 'acmer_benefit_popup_hide_date';
  var bpop = $('#benefitPopup');
  var bpopCta = $('#bpopCta');
  var bpopX = $('#bpopX');
  var bpopTodayBtn = $('#bpopToday');
  var bpopCloseBtn = $('#bpopClose');
  var quickBenefit = $('#quickBenefit');
  var lastFocusBeforePopup = null;

  function bpopTodayIso() { return isoOf(kstDate(0)); }
  function bpopIsOpen() { return !!(bpop && !bpop.hidden); }

  function openBenefitPopup() {
    if (!bpop || bpopIsOpen()) return;
    lastFocusBeforePopup = document.activeElement;
    bpop.hidden = false;
    document.body.classList.add('bpop-lock');
    try { bpopCta.focus({ preventScroll: true }); } catch (e) {}
  }

  function closeBenefitPopup() {
    if (!bpop || bpop.hidden) return;
    bpop.hidden = true;
    document.body.classList.remove('bpop-lock');
    var prev = lastFocusBeforePopup;
    lastFocusBeforePopup = null;
    if (prev && prev.focus) {
      try { prev.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function bpopHiddenToday() {
    try { return localStorage.getItem(BPOP_KEY) === bpopTodayIso(); }
    catch (e) { return false; }
  }

  if (bpop) {
    bpopX.addEventListener('click', closeBenefitPopup);
    bpopCloseBtn.addEventListener('click', closeBenefitPopup);
    bpopTodayBtn.addEventListener('click', function () {
      try { localStorage.setItem(BPOP_KEY, bpopTodayIso()); } catch (e) {}
      closeBenefitPopup();
    });
    bpop.addEventListener('click', function (e) { if (e.target === bpop) closeBenefitPopup(); });
    bpopCta.addEventListener('click', function () {
      closeBenefitPopup(); /* 기본 앵커(#register) 부드러운 스크롤은 그대로 진행 */
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bpopIsOpen()) {
        e.preventDefault();
        closeBenefitPopup();
      }
    });
    if (!bpopHiddenToday()) openBenefitPopup();
  }

  if (quickBenefit) {
    quickBenefit.addEventListener('click', function () { openBenefitPopup(); });
  }
})();
