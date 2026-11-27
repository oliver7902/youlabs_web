/*
 * 약관 페이지 언어 전환 (terms.html, privacy.html, account.html 공용)
 *
 * - 주소에 ?lang=en 이 있으면 영어, ?lang=ko 또는 없으면 한국어(기본).
 * - 고르는 순서: 주소의 lang → 이 브라우저에서 고른 값 → 한국어.
 * - 페이지의 [data-set-lang] 버튼으로 바꾸면 그 값을 기억하고 주소의 lang 도 바꾼다.
 * - 본문은 [data-lang-block="ko|en"] 덩어리로 나뉘어 있고, 보이는 쪽은 CSS 가
 *   <html data-lang> 을 보고 정한다. 이 파일은 <head> 에서 읽어 깜빡임이 없다.
 */
(function () {
  var SUPPORTED = ['ko', 'en'];
  var STORAGE_KEY = 'youlabs.policy.lang';
  var root = document.documentElement;
  // 한국어 화면에서는 페이지에 원래 적힌 lang 을 그대로 둔다.
  // lang 값이 바뀌면 띄어쓰기 폭이 달라져 한국어 글 배치가 바뀐다.
  var ORIGINAL_LANG = root.getAttribute('lang') || 'ko';

  function pick(value) {
    var v = String(value || '').toLowerCase().slice(0, 2);
    return SUPPORTED.indexOf(v) >= 0 ? v : null;
  }

  function fromUrl() {
    var m = /[?&]lang=([^&#]*)/.exec(window.location.search);
    return m ? pick(decodeURIComponent(m[1])) : null;
  }

  function fromStorage() {
    try {
      return pick(window.localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return null;
    }
  }

  function remember(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // 저장이 막힌 환경(비공개 창 등)에서는 이번 화면에서만 바뀐다.
    }
  }

  function apply(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'ko' ? ORIGINAL_LANG : lang);

    var title = document.querySelector('title');
    if (title) {
      if (!title.hasAttribute('data-ko')) {
        title.setAttribute('data-ko', title.textContent);
      }
      document.title = title.getAttribute('data-' + lang) || title.getAttribute('data-ko');
    }

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute('data-set-lang') === lang;
      buttons[i].setAttribute('aria-current', on ? 'true' : 'false');
    }
  }

  function updateUrl(lang) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(null, '', url.toString());
    } catch (e) {
      // 주소를 못 바꿔도 화면 전환은 된다.
    }
  }

  apply(fromUrl() || fromStorage() || 'ko');

  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-lang') || 'ko');
  });

  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = target && target.closest ? target.closest('[data-set-lang]') : null;
    if (!button) {
      return;
    }
    event.preventDefault();
    var lang = pick(button.getAttribute('data-set-lang')) || 'ko';
    remember(lang);
    apply(lang);
    updateUrl(lang);
    window.scrollTo(0, 0);
  });
})();
