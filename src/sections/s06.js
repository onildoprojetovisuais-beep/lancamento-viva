var sec = document.getElementById('s06');
if (sec && !PR.reduced && 'IntersectionObserver' in window) {
  var tl = sec.querySelector('[data-s06-track]');
  var span = sec.querySelector('.s06-span');
  var steps = [].slice.call(sec.querySelectorAll('.s06-step'));
  var ticks = [].slice.call(sec.querySelectorAll('.s06-ruler__ticks li'));
  var bar = sec.querySelector('.s06-ruler__bar');
  tl.style.setProperty('--s06-p', 0);
  bar.style.setProperty('--s06-p', 0);
  bar.style.transition = 'transform 1.2s var(--ease-out)';
  var st = document.createElement('style');
  st.textContent = '#s06 .s06-track::before{transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}';
  document.head.appendChild(st);
  steps.forEach(function (s) {
    s.style.setProperty('--s06-o', 0);
    s.style.setProperty('--s06-y', '16px');
    s.style.transition = 'opacity .6s var(--ease-out), transform .6s var(--ease-out)';
  });
  ticks.forEach(function (t) {
    t.style.setProperty('--s06-t', 0);
    t.style.transition = 'opacity .4s var(--ease-out)';
  });
  var played = false;
  var run = function () {
    if (played) return;
    played = true;
    bar.style.setProperty('--s06-p', 1);
    ticks.forEach(function (t, i) { setTimeout(function () { t.style.setProperty('--s06-t', 1); }, 120 * i); });
    setTimeout(function () { tl.style.setProperty('--s06-p', 1); }, 500);
    steps.forEach(function (s, i) {
      setTimeout(function () { s.style.setProperty('--s06-o', 1); s.style.setProperty('--s06-y', '0px'); }, 700 + i * 350);
    });
  };
  var io = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { run(); io.disconnect(); }
  }, { threshold: 0.15 });
  io.observe(span);
  setTimeout(run, 8000);
}
