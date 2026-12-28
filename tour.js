// MirrorTV demo — short guided tour.
(function () {
  'use strict';

  var tour = document.getElementById('tour');
  if (!tour) return;

  var spot = document.getElementById('tour-spot');
  var card = document.getElementById('tour-card');
  var stepLabel = document.getElementById('tour-step');
  var titleEl = document.getElementById('tour-title');
  var textEl = document.getElementById('tour-text');
  var liveEl = document.getElementById('tour-live');
  var dotsEl = document.getElementById('tour-dots');
  var backBtn = document.getElementById('tour-back');
  var nextBtn = document.getElementById('tour-next');
  var skipBtn = document.getElementById('tour-skip');
  var startBtn = document.getElementById('btn-start-tour');

  var STEPS = [
    {
      target: '#overview-card',
      tab: 'overview',
      title: 'This is your receiver screen',
      text: 'The Overview shows when MirrorTV is ready for AirPlay. Use Start or Stop to run the server, Refresh Discovery to announce it again, Sharp to change mirroring sharpness, and Stats to show a debug overlay.'
    },
    {
      target: '#remote-card',
      title: 'Move around with the remote',
      text: 'Use the D-pad to move focus and press OK to select. Back returns to Overview. The arrow keys and Enter on your keyboard do the same when focus is inside the app screen.'
    },
    {
      target: '.demo-view[data-view="settings"] .settings-scroll',
      targetMobile: '.demo-view[data-view="settings"] .display-banner',
      tab: 'settings',
      title: 'Change any setting',
      text: 'Settings holds Display, Playback, Decode, Server, and Connection options. Every control works. Change the theme, resolution, or sharpness and watch the Overview and Logs update. Developer options at the bottom show advanced audio and debug controls.'
    },
    {
      target: '.demo-view[data-view="logs"]',
      targetMobile: '.demo-view[data-view="logs"] .view-head',
      tab: 'logs',
      title: 'See what happened',
      text: 'Logs records each setting change and simulated connection. Use Export to save a text copy, or Clear to empty the list.'
    },
    {
      id: 'connections',
      target: '#try-card',
      tab: 'overview',
      title: 'Try a simulated connection',
      text: 'Pick Mirroring, Music, or Photo to fake an AirPlay sender and see the Overview react. Choose Idle to disconnect. Turn on Require PIN or Speaker mode in Settings to see how they change what is allowed.'
    }
  ];

  var index = 0;
  var lastFocus = null;

  function ensureTab(tab) {
    if (!tab) return;
    var btn = document.querySelector('.demo-tab[data-tab="' + tab + '"]');
    if (btn && !btn.classList.contains('is-active')) btn.click();
  }

  function getTarget(step) {
    if (!step) return null;
    var mobile = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
    var selector = mobile && step.targetMobile ? step.targetMobile : step.target;
    return selector ? document.querySelector(selector) : null;
  }

  function getStepText(step) {
    if (step.id === 'connections') {
      var serverLabel = document.getElementById('btn-server-label');
      if (serverLabel && serverLabel.textContent.trim() === 'Start') {
        return 'The server is stopped, so the connection buttons are off. Close the tour and press Start in Overview first. Then pick Mirroring, Music, or Photo to fake an AirPlay sender.';
      }
      var mirrorBtn = document.querySelector('#try-card .try-btn[data-connection="mirror"]');
      if (mirrorBtn && mirrorBtn.disabled) {
        var reason = mirrorBtn.getAttribute('title') || '';
        if (reason === 'Speaker mode is audio-only') {
          return 'Speaker mode accepts Music only. Pick Music to fake an AirPlay sender. Change Receiver mode in Settings to allow Mirroring and Photo.';
        }
        if (reason === 'Allow new connections is off') {
          return 'A sender is already connected and Allow new connections is off. Choose Idle to disconnect first. Then pick Mirroring, Music, or Photo to fake a new sender.';
        }
      }
    }
    return step.text;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function renderDots() {
    dotsEl.textContent = '';
    STEPS.forEach(function (_, i) {
      var dot = document.createElement('span');
      dot.className = 'tour-dot' + (i === index ? ' is-active' : '');
      dotsEl.appendChild(dot);
    });
  }

  function positionTour() {
    var step = STEPS[index];
    var target = getTarget(step);
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var margin = 12;
    var gap = 14;
    var box = null;

    if (target) {
      var rect = target.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        var pad = 8;
        var left = clamp(rect.left - pad, 6, vw - 6);
        var top = clamp(rect.top - pad, 6, vh - 6);
        var right = clamp(rect.right + pad, 6, vw - 6);
        var bottom = clamp(rect.bottom + pad, 6, vh - 6);
        box = { left: left, top: top, right: right, bottom: bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
      }
    }

    if (box) {
      spot.hidden = false;
      spot.style.left = Math.round(box.left) + 'px';
      spot.style.top = Math.round(box.top) + 'px';
      spot.style.width = Math.round(box.width) + 'px';
      spot.style.height = Math.round(box.height) + 'px';
    } else {
      spot.hidden = true;
    }

    var cw = card.offsetWidth;
    var ch = card.offsetHeight;
    var pos;

    if (!box) {
      pos = { left: (vw - cw) / 2, top: (vh - ch) / 2 };
    } else {
      var cx = (box.left + box.right) / 2;
      var cy = (box.top + box.bottom) / 2;
      var below = { left: clamp(cx - cw / 2, margin, vw - cw - margin), top: box.bottom + gap };
      var above = { left: clamp(cx - cw / 2, margin, vw - cw - margin), top: box.top - ch - gap };
      var sideGap = 10;
      var rightSide = { left: box.right + sideGap, top: clamp(cy - ch / 2, margin, vh - ch - margin) };
      var leftSide = { left: box.left - cw - sideGap, top: clamp(cy - ch / 2, margin, vh - ch - margin) };

      if (below.top + ch <= vh - margin) pos = below;
      else if (above.top >= margin) pos = above;
      else if (rightSide.left + cw <= vw - 6) pos = rightSide;
      else if (leftSide.left >= 6) pos = leftSide;
      else pos = { left: clamp(cx - cw / 2, margin, vw - cw - margin), top: vh - ch - margin };
    }

    card.style.left = Math.round(pos.left) + 'px';
    card.style.top = Math.round(pos.top) + 'px';
  }

  function showStep(nextIndex) {
    index = Math.max(0, Math.min(STEPS.length - 1, nextIndex));
    var step = STEPS[index];
    var stepText = getStepText(step);

    ensureTab(step.tab);
    stepLabel.textContent = 'Step ' + (index + 1) + ' of ' + STEPS.length;
    titleEl.textContent = step.title;
    textEl.textContent = stepText;
    if (liveEl) liveEl.textContent = 'Step ' + (index + 1) + ' of ' + STEPS.length + ': ' + step.title + '. ' + stepText;
    renderDots();
    backBtn.disabled = index === 0;
    nextBtn.textContent = index === STEPS.length - 1 ? 'Finish' : 'Next';
    skipBtn.textContent = index === STEPS.length - 1 ? 'Close' : 'Skip tour';

    tour.hidden = false;
    tour.setAttribute('aria-hidden', 'false');

    var target = getTarget(step);
    if (target) {
      var root = document.documentElement;
      var previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
      root.style.scrollBehavior = previousBehavior;
    }

    document.body.classList.add('tour-open');
    positionTour();
    window.requestAnimationFrame(function () {
      positionTour();
      window.requestAnimationFrame(positionTour);
      nextBtn.focus({ preventScroll: true });
    });
  }

  function startTour() {
    if (!tour.hidden) return;
    var pinCancel = document.getElementById('pin-cancel');
    var pinModal = document.getElementById('pin-modal');
    if (pinCancel && pinModal && !pinModal.hidden) pinCancel.click();
    lastFocus = document.activeElement;
    index = 0;
    showStep(0);
  }

  function closeTour(finished) {
    if (tour.hidden) return;
    tour.hidden = true;
    tour.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('tour-open');

    var focusTarget = null;
    if (finished) {
      focusTarget = document.querySelector('#try-card .try-btn:not(:disabled):not(.is-active)') || document.querySelector('#try-card .try-btn:not(:disabled)');
      if (!focusTarget) focusTarget = document.getElementById('btn-server') || document.getElementById('btn-start-tour') || startBtn;
    } else if (lastFocus && lastFocus !== document.body && document.contains(lastFocus)) {
      focusTarget = lastFocus;
    } else {
      focusTarget = startBtn;
    }
    if (focusTarget) focusTarget.focus();
  }

  nextBtn.addEventListener('click', function () {
    if (index >= STEPS.length - 1) closeTour(true);
    else showStep(index + 1);
  });

  backBtn.addEventListener('click', function () {
    if (index > 0) showStep(index - 1);
  });

  skipBtn.addEventListener('click', function () {
    closeTour(false);
  });

  if (startBtn) startBtn.addEventListener('click', startTour);

  function repositionIfOpen() {
    if (!tour.hidden) positionTour();
  }

  window.addEventListener('resize', repositionIfOpen);
  window.addEventListener('scroll', repositionIfOpen, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', repositionIfOpen);

  document.addEventListener('keydown', function (event) {
    if (tour.hidden) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeTour(false);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      if (index >= STEPS.length - 1) closeTour(true);
      else showStep(index + 1);
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      if (index > 0) showStep(index - 1);
      return;
    }

    if (event.key === 'Tab') {
      var items = [skipBtn, backBtn, nextBtn].filter(function (btn) {
        return !btn.disabled && btn.offsetParent !== null;
      });
      if (!items.length) return;
      event.preventDefault();
      event.stopPropagation();
      var current = items.indexOf(document.activeElement);
      var next = current === -1 ? 0 : (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    }
  }, true);

  try {
    if (new URLSearchParams(window.location.search).get('tour') === '1') {
      window.setTimeout(startTour, 350);
    }
  } catch (err) { /* old browser: no auto start */ }
})();
