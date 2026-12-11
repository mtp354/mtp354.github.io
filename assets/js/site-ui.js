// Site header and small-screen helpers. Styles: _sass/_site-layout.scss.
//  - Tab row: scrolls the current tab into view and marks which edges have
//    more tabs off screen (data-more-left / data-more-right on #site-nav).
//  - Below 925px: the header's title row tucks away while scrolling down and
//    returns on scroll up; the tab row stays on screen.
//  - Back-to-top button once the reader is well down a long page.
//  - Publishes the header height as --masthead-height for anchor offsets.
(function () {
  'use strict';

  var root = document.documentElement;
  var masthead = document.querySelector('.masthead');
  var nav = document.getElementById('site-nav');
  var strip = nav && nav.querySelector('.visible-links');
  var narrow = window.matchMedia ? window.matchMedia('(max-width: 924px)') : { matches: false };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setFlag(el, name, on) {
    if (on) el.setAttribute(name, '');
    else el.removeAttribute(name);
  }

  // Tab row ----------------------------------------------------------------
  function updateEdges() {
    if (!strip) return;
    var max = strip.scrollWidth - strip.clientWidth;
    setFlag(nav, 'data-more-left', strip.scrollLeft > 2);
    setFlag(nav, 'data-more-right', strip.scrollLeft < max - 2);
  }

  function addArrow(side, symbol) {
    // A span, not a button: the bundled greedy-nav script treats any
    // <button> inside #site-nav as its own overflow toggle.
    var arrow = document.createElement('span');
    arrow.className = 'site-nav__more site-nav__more--' + side;
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = symbol;
    arrow.addEventListener('click', function () {
      var step = strip.clientWidth * 0.7 * (side === 'left' ? -1 : 1);
      strip.scrollBy({ left: step, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    nav.appendChild(arrow);
  }

  if (strip) {
    var current = strip.querySelector('[aria-current="page"]');
    if (current && strip.scrollWidth > strip.clientWidth) {
      var item = current.parentNode;
      strip.scrollLeft = item.offsetLeft + item.offsetWidth / 2 - strip.clientWidth / 2;
    }
    addArrow('left', '‹');
    addArrow('right', '›');
    strip.addEventListener('scroll', updateEdges, { passive: true });
  }

  // Header measurements -----------------------------------------------------
  function measure() {
    if (!masthead) return;
    root.style.setProperty('--masthead-height', masthead.offsetHeight + 'px');
    // In the two-row header the tabs start below the title row; that offset
    // is how far the header slides up in its compact state.
    masthead.style.setProperty('--masthead-collapse', (nav ? nav.offsetTop : 0) + 'px');
    updateEdges();
  }

  // Scroll behaviour ----------------------------------------------------------
  var topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.innerHTML = '<i class="fa fa-arrow-up" aria-hidden="true"></i>';
  topButton.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    if (masthead) masthead.classList.remove('masthead--compact');
  });
  document.body.appendChild(topButton);

  var lastY = window.pageYOffset;
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.pageYOffset;

    if (masthead) {
      if (!narrow.matches || y < 120) {
        masthead.classList.remove('masthead--compact');
      } else if (y > lastY + 6) {
        masthead.classList.add('masthead--compact');
      } else if (y < lastY - 6) {
        masthead.classList.remove('masthead--compact');
      }
    }

    topButton.classList.toggle('is-visible', y > window.innerHeight * 1.5);
    lastY = y;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  // Keyboard users tabbing into the header always see all of it.
  if (masthead) {
    masthead.addEventListener('focusin', function () {
      masthead.classList.remove('masthead--compact');
    });
  }

  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();
  onScroll();
})();
