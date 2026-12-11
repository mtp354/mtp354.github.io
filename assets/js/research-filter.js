// Filter buttons for the Publications & Talks page (_pages/publications.html).
// Each entry carries data-kinds="paper", "talk", or "paper talk". The URL
// hash (#papers / #talks) picks the starting filter, so /talks/ can redirect
// to /publications/#talks. On phones, the summaries start collapsed.
(function () {
  'use strict';

  var bar = document.querySelector('[data-entry-filter]');
  var list = document.querySelector('[data-entry-list]');
  if (!bar || !list) return;

  var HASH_TO_FILTER = { '#papers': 'paper', '#talks': 'talk' };
  var FILTER_TO_HASH = { paper: '#papers', talk: '#talks' };
  var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
  var entries = Array.prototype.slice.call(list.querySelectorAll('.research-entry'));
  var years = Array.prototype.slice.call(list.querySelectorAll('.research-year'));

  function apply(filter) {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === filter));
    });
    entries.forEach(function (el) {
      var kinds = (el.getAttribute('data-kinds') || '').split(' ');
      el.hidden = filter !== 'all' && kinds.indexOf(filter) === -1;
    });
    years.forEach(function (section) {
      section.hidden = !section.querySelector('.research-entry:not([hidden])');
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var filter = b.getAttribute('data-filter');
      apply(filter);
      var hash = FILTER_TO_HASH[filter] || '';
      if (window.history && history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search + hash);
      }
    });
  });

  bar.hidden = false;
  apply(HASH_TO_FILTER[location.hash] || 'all');

  if (window.matchMedia && window.matchMedia('(max-width: 600px)').matches) {
    list.querySelectorAll('details.research-entry__more[open]').forEach(function (d) {
      d.open = false;
    });
  }
})();
