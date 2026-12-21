(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ref = $('referrer'), per = $('person'), role = $('role');
  var prev = $('preview'), copyBtn = $('copy'), sms = $('sms'), wa = $('wa'), hint = $('hint');

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(v) { return v.replace(/\s+/g, ' ').trim(); }

  function build(r, p, e) {
    return 'Hey ' + p + ', I just vouched for you on Candidate Collective' +
      (e ? ' for ' + e : '') +
      '. Sign in at CandidateCollective.com, go to Vouches, then Action Items, and tap Accept so employers can see you. - ' + r;
  }

  function update() {
    var r = clean(ref.value), p = clean(per.value), e = clean(role.value);
    var ready = !!(r && p);
    var ph = function (t) { return '<span class="ph">' + t + '</span>'; };
    prev.innerHTML =
      'Hey ' + (p ? esc(p) : ph('[Their name]')) +
      ', I just vouched for you on Candidate Collective' + (e ? ' for ' + esc(e) : '') +
      '. Sign in at CandidateCollective.com, go to Vouches, then Action Items, and tap Accept so employers can see you. <span class="nb">- ' +
      (r ? esc(r) : ph('[Your name]')) + '</span>';

    copyBtn.disabled = !ready;
    [sms, wa].forEach(function (a) { a.setAttribute('aria-disabled', ready ? 'false' : 'true'); });
    hint.textContent = ready ? '' : 'Add both first names to unlock the buttons.';

    if (ready) {
      var msg = encodeURIComponent(build(r, p, e));
      sms.href = 'sms:?&body=' + msg;
      wa.href = 'https://wa.me/?text=' + msg;
    } else {
      sms.href = '#'; wa.href = '#';
    }
  }

  function fallbackCopy(text) {
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', '');
    t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (x) {}
    document.body.removeChild(t);
    return ok;
  }

  copyBtn.addEventListener('click', function () {
    var text = build(clean(ref.value), clean(per.value), clean(role.value));
    var done = function (ok) {
      copyBtn.textContent = ok ? 'Copied' : 'Press and hold the text to copy';
      setTimeout(function () { copyBtn.textContent = 'Copy text'; }, 2000);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else { done(fallbackCopy(text)); }
  });

  [sms, wa].forEach(function (a) {
    a.addEventListener('click', function (ev) { if (a.getAttribute('aria-disabled') === 'true') ev.preventDefault(); });
  });
  [ref, per, role].forEach(function (i) { i.addEventListener('input', update); });
  update();
})();
