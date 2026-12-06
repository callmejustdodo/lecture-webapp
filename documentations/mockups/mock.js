// DoClass mockup M2: preview shell only. No product logic lives here.
(function () {
  var SCREENS = [
    ["공개", "public.html", [
      ["SCR-P-1", "강의 목록"], ["SCR-P-2", "강의 소개"], ["SCR-P-3", "맛보기 레슨"], ["SCR-P-4", "로그인"],
      ["SCR-P-5", "가입 정보 입력"], ["SCR-P-6", "약관·정책"], ["SCR-P-7", "강사 초대 수락"]]],
    ["수강생", "student.html", [
      ["SCR-S-1", "결제"], ["SCR-S-2", "결제 완료"], ["SCR-S-3", "내 강의실"], ["SCR-S-4", "강의실 홈"],
      ["SCR-S-5", "레슨"], ["SCR-S-6", "라이브 시청"], ["SCR-S-7", "질문 목록"], ["SCR-S-8", "질문 상세"],
      ["SCR-S-9", "질문 작성"], ["SCR-S-10", "공지"], ["SCR-S-11", "검색 결과"], ["SCR-S-12", "결제 내역"],
      ["SCR-S-13", "환불 신청"], ["SCR-S-14", "내 정보·알림 설정"]]],
    ["강사 스튜디오", "studio.html", [
      ["SCR-T-1", "스튜디오 홈"], ["SCR-T-2", "강의 설정"], ["SCR-T-3", "커리큘럼"], ["SCR-T-4", "레슨 편집기"],
      ["SCR-T-5", "라이브 송출"], ["SCR-T-6", "질문 관리"], ["SCR-T-7", "공지 관리"], ["SCR-T-8", "수강생 현황"],
      ["SCR-T-9", "내 강의 매출"], ["SCR-T-10", "쿠폰"]]],
    ["운영자", "admin.html", [
      ["SCR-A-1", "운영자 홈"], ["SCR-A-2", "강사 관리 (초대)"], ["SCR-A-3", "강의 공개 심사"], ["SCR-A-4", "사용자 검색·상세"],
      ["SCR-A-5", "결제·환불 관리"], ["SCR-A-6", "매출 집계"], ["SCR-A-7", "실패 건"], ["SCR-A-8", "변경 기록"],
      ["SCR-A-9", "쿠폰 관리"]]]
  ];
  var page = location.pathname.split("/").pop() || "index.html";
  var store = { get: function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // shared product chrome
  var NAV = {
    out: '<a class="logo" href="public.html#SCR-P-1"><i>Do</i>Class</a><a class="lk" href="public.html#SCR-P-1">강의</a><span class="sp"></span><a class="btn md out" href="public.html#SCR-P-4">로그인</a>',
    in: '<a class="logo" href="public.html#SCR-P-1"><i>Do</i>Class</a><a class="lk hide-m" href="public.html#SCR-P-1">강의</a><a class="lk" href="student.html#SCR-S-3">내 강의실</a><span class="sp"></span><a class="lk hide-m" href="student.html#SCR-S-12">결제 내역</a><a class="lk" href="student.html#SCR-S-14">김하늘 님</a>',
    room: '<a class="logo" href="public.html#SCR-P-1"><i>Do</i>Class</a><a class="lk" href="student.html#SCR-S-4">← Claude Code로 일 자동화하기 1기</a><span class="sp"></span><a class="lk hide-m" href="student.html#SCR-S-14">김하늘 님</a>',
    studio: '<a class="logo" href="studio.html#SCR-T-1"><i>Do</i>Class <span class="l2 c3 sb">스튜디오</span></a><a class="lk" href="studio.html#SCR-T-1">내 강의</a><a class="lk" href="studio.html#SCR-T-9">매출</a><span class="sp"></span><a class="lk hide-m" href="student.html#SCR-S-3">수강생 화면으로</a><a class="lk" href="studio.html#SCR-T-1">이서준 님</a>',
    admin: '<a class="logo" href="admin.html#SCR-A-1"><i>Do</i>Class <span class="l2 c3 sb">운영자</span></a><span class="sp"></span><a class="lk hide-m" href="studio.html#SCR-T-1">스튜디오</a><a class="lk" href="admin.html#SCR-A-1">운영자 님</a>'
  };
  var COURSE_MENU = [["SCR-T-2", "강의 설정"], ["SCR-T-3", "커리큘럼"], ["SCR-T-10", "쿠폰"], ["SCR-T-6", "질문"], ["SCR-T-7", "공지"], ["SCR-T-8", "수강생"]];
  var ADMIN_MENU = [["SCR-A-1", "홈"], ["SCR-A-2", "강사"], ["SCR-A-3", "강의 심사"], ["SCR-A-4", "사용자"], ["SCR-A-5", "결제·환불"], ["SCR-A-6", "매출 집계"], ["SCR-A-9", "쿠폰"], ["SCR-A-7", "실패 건"], ["SCR-A-8", "변경 기록"]];
  var ROOM_TABS = [["SCR-S-4", "목차"], ["SCR-S-7", "질문"], ["SCR-S-10", "공지"]];
  var FOOT = '<span>DoClass · 예시 사업자 정보 · 통신판매업 신고번호</span><a href="public.html#SCR-P-6" style="color:inherit">이용약관</a><a href="public.html#SCR-P-6" style="color:inherit">개인정보처리방침</a><a href="public.html#SCR-P-6" style="color:inherit">환불 규정</a><span>문의</span>';

  $$("[data-nav]").forEach(function (el) { el.className = "nav"; el.innerHTML = NAV[el.dataset.nav]; });
  $$("[data-foot]").forEach(function (el) { el.className = "foot"; el.innerHTML = FOOT; });
  function menu(sel, items, file, cls, attr) {
    $$(sel).forEach(function (el) {
      el.className = cls;
      el.innerHTML = items.map(function (m) { return '<a href="' + file + "#" + m[0] + '"' + (el.dataset[attr] === m[0] ? ' class="on"' : "") + ">" + m[1] + "</a>"; }).join("");
    });
  }
  menu("[data-cmenu]", COURSE_MENU, "studio.html", "menu", "cmenu");
  menu("[data-amenu]", ADMIN_MENU, "admin.html", "menu", "amenu");
  menu("[data-rtabs]", ROOM_TABS, "student.html", "tabs", "rtabs");

  // preview sidebar
  var side = document.createElement("nav");
  side.className = "pv-side";
  side.setAttribute("aria-label", "목업 화면 목록");
  var h = '<h1>DoClass 목업 M2</h1><p>화면 40개 · 예시 데이터</p><a href="index.html"' + (page === "index.html" ? ' aria-current="true"' : "") + "><span>안내</span>처음 보는 순서</a>";
  SCREENS.forEach(function (g) {
    h += "<h2>" + g[0] + "</h2>";
    g[2].forEach(function (s) { h += '<a data-id="' + s[0] + '" href="' + g[1] + "#" + s[0] + '"><span>' + s[0].slice(4) + "</span>" + s[1] + "</a>"; });
  });
  side.innerHTML = h;
  document.body.insertBefore(side, document.body.firstChild);

  var bar = $(".pv-bar");
  var stateBox = $("#pv-states");
  function setVp(v) { document.body.dataset.vp = v; store.set("dc-vp", v); $$("[data-vp-btn]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.vpBtn === v); }); }
  function setAccent(v) { document.body.dataset.accent = v; store.set("dc-accent", v); $$("[data-acc-btn]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.accBtn === v); }); }
  if (bar) {
    $$("[data-vp-btn]").forEach(function (b) { b.onclick = function () { setVp(b.dataset.vpBtn); }; });
    $$("[data-acc-btn]").forEach(function (b) { b.onclick = function () { setAccent(b.dataset.accBtn); }; });
  }
  setVp(store.get("dc-vp", "d"));
  setAccent(store.get("dc-accent", "green"));

  function setState(sec, st) {
    sec.dataset.cur = st;
    $$("[data-s]", sec).forEach(function (el) { el.hidden = el.dataset.s.split("|").indexOf(st) < 0; });
    $$("button", stateBox).forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === st); });
  }
  function show() {
    var secs = $$(".screen");
    if (!secs.length) return;
    var id = location.hash.slice(1);
    var sec = document.getElementById(id) || secs[0];
    secs.forEach(function (s) { s.classList.toggle("on", s === sec); });
    $$(".pv-side a[data-id]").forEach(function (a) { a.setAttribute("aria-current", a.dataset.id === sec.id); });
    var cur = $('.pv-side a[aria-current="true"]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
    $("#pv-title").textContent = sec.id + " " + (sec.dataset.title || "");
    document.title = sec.id + " " + (sec.dataset.title || "") + " · DoClass 목업";
    stateBox.innerHTML = "";
    var states = (sec.dataset.states || "").split("|").filter(Boolean);
    if (states.length) {
      stateBox.innerHTML = '<span class="pv-lab">상태</span>';
      states.forEach(function (st) { var b = document.createElement("button"); b.type = "button"; b.textContent = st; b.onclick = function () { setState(sec, st); }; stateBox.appendChild(b); });
      setState(sec, sec.dataset.cur || states[0]);
    }
    $(".pv-main").scrollTop = 0;
  }
  window.addEventListener("hashchange", show);
  show();

  // copy buttons give visible feedback
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b) return;
    var old = b.textContent; b.textContent = "복사했어요";
    setTimeout(function () { b.textContent = old; }, 1500);
  });
})();
