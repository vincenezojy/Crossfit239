// Motion on scroll, the button bounce and the free-class form. Nothing is tracked or stored.
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motionOn = doc.getAttribute('data-motion') === 'on' && !reduce && 'IntersectionObserver' in window;
  if (!motionOn) doc.setAttribute('data-motion', 'off');

  // Sections rise slightly as they scroll into view. Without motion, everything is simply shown.
  var risers = document.querySelectorAll('[data-rise]');
  if (motionOn) {
    var seen = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            seen.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    risers.forEach(function (el) {
      // Anything already on screen at load shows at once, so the first screen never waits.
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
      else seen.observe(el);
    });
  } else {
    risers.forEach(function (el) {
      el.classList.add('in');
    });
  }

  // The one form serves two visitors. "Book a drop-in" pre-picks "Just visiting" and swaps the
  // form's heading, intro and button for the drop-in wording; any other way in restores the defaults.
  var card = document.querySelector('.form-card');
  function dressForm(variant) {
    if (!card) return;
    var prefix = variant === 'dropin' && card.hasAttribute('data-dropin-title') ? 'data-dropin-' : 'data-';
    var title = card.querySelector('#form-title');
    var intro = card.querySelector('.form-intro .lede');
    var submit = card.querySelector('form.lead button[type="submit"]');
    if (title) title.textContent = card.getAttribute(prefix + 'title');
    if (intro) intro.textContent = card.getAttribute(prefix + 'intro');
    if (submit) submit.textContent = card.getAttribute(prefix + 'button');
  }
  document.querySelectorAll('[data-experience]').forEach(function (a) {
    a.addEventListener('click', function () {
      var want = a.getAttribute('data-experience');
      document.querySelectorAll('input[name="experience"]').forEach(function (r) {
        if (r.value === want) r.checked = true;
      });
      dressForm(want === 'Just visiting' ? 'dropin' : 'default');
    });
  });
  document.querySelectorAll('a[href$="#free-class"]:not([data-experience])').forEach(function (a) {
    a.addEventListener('click', function () {
      dressForm('default');
    });
  });
  document.querySelectorAll('input[name="experience"]').forEach(function (r) {
    r.addEventListener('change', function () {
      dressForm(r.value === 'Just visiting' ? 'dropin' : 'default');
    });
  });

  // The free-class form.
  //   data-mode="demo"  shows the thank-you message and sends nothing (the demo).
  //   data-mode="post"  posts JSON to data-endpoint, for when a real inbox exists. Not wired up yet.
  var form = document.querySelector('form.lead');
  if (!form) return;
  var done = card.querySelector('.form-done');
  var error = form.querySelector('.form-error');
  var button = form.querySelector('button[type="submit"]');

  function values() {
    var exp = form.querySelector('input[name="experience"]:checked');
    return {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      classTime: form.classTime.value,
      day: form.day ? form.day.value.trim() : '',
      experience: exp ? exp.value : '',
    };
  }

  function finish() {
    form.hidden = true;
    done.hidden = false;
    done.focus();
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = values();
    var ok = v.name && v.phone && v.classTime && v.experience;
    error.hidden = !!ok;
    if (!ok) {
      var first = !v.name ? form.name : !v.phone ? form.phone : !v.classTime ? form.classTime : form.querySelector('input[name="experience"]');
      first.focus();
      return;
    }
    var mode = form.getAttribute('data-mode');
    var endpoint = form.getAttribute('data-endpoint');
    if (mode === 'post' && endpoint) {
      button.disabled = true;
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) })
        .then(function (res) {
          if (!res.ok) throw new Error('bad response');
          finish();
        })
        .catch(function () {
          button.disabled = false;
          error.textContent = form.getAttribute('data-send-error') || 'That did not go through. Please try again, or email the gym.';
          error.hidden = false;
        });
      return;
    }
    finish();
  });
})();
