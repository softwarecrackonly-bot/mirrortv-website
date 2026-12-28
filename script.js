// MirrorTV local website — small interactions only. No tracking, no external calls.
(function () {
  'use strict';

  // Header border on scroll
  var header = document.querySelector('.site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    function setMenu(open) {
      nav.classList.toggle('open', open);
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && nav.classList.contains('open')) setMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('open')) return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) setMenu(false);
    });
  }

  // Reveal on scroll (content stays visible when JS is off or motion is reduced)
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { observer.observe(el); });
  }

  // Screenshot viewer
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lastFocus = null;
  var pageRegions = ['.skip-link', '.site-header', 'main', '.site-footer'].map(function (selector) {
    return document.querySelector(selector);
  }).filter(Boolean);

  function setPageInert(inert) {
    pageRegions.forEach(function (region) {
      if (inert) region.setAttribute('inert', '');
      else region.removeAttribute('inert');
    });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    setPageInert(false);
    lightboxImg.src = '';
    lightboxImg.alt = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  if (lightbox && lightboxImg && lightboxCaption && closeBtn) {
    document.querySelectorAll('[data-lightbox]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var sourceImg = trigger.querySelector('img');
        lightboxImg.src = trigger.getAttribute('data-lightbox');
        lightboxImg.alt = sourceImg ? sourceImg.alt : '';
        lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';
        lastFocus = trigger;
        lightbox.hidden = false;
        document.body.classList.add('no-scroll');
        setPageInert(true);
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        closeBtn.focus();
      }
    });
  }

  // Copy ADB command: use the synchronous fallback first so it works from file:// and localhost.
  function copyText(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    if (ok) return Promise.resolve();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error('copy failed'));
  }

  document.querySelectorAll('.copy-btn').forEach(function (button) {
    var timer = null;
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy') || '';
      var original = button.textContent;
      copyText(text).then(function () {
        button.textContent = 'Copied!';
      }).catch(function () {
        button.textContent = 'Copy failed';
      }).then(function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          button.textContent = original;
        }, 1700);
      });
    });
  });
})();
