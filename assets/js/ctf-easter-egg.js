// Hidden way into the Capture the Flag page (/ctf/). Loaded only when
// `ctf.enabled` is true in _config.yml (see _includes/scripts.html).
//  - Keyboard: the Konami code, up up down down left right left right B A.
//  - Touch: five quick taps on the profile photo.
(function () {
  'use strict';

  var target = '/ctf/';
  var konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var progress = 0;

  function go() {
    window.location.href = target;
  }

  document.addEventListener('keydown', function (ev) {
    var el = ev.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    var key = ev.key && ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (key === konami[progress]) {
      progress += 1;
      if (progress === konami.length) go();
    } else {
      progress = key === konami[0] ? 1 : 0;
    }
  });

  var taps = [];
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest || !ev.target.closest('.author__avatar')) return;
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 2000; });
    taps.push(now);
    if (taps.length >= 5) go();
  });

  if (window.console && console.info) {
    console.info('Some flags are hidden in plain sight. ↑↑↓↓←→←→BA');
  }
})();
