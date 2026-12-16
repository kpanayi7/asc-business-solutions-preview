// ASC Business Solutions draft: menu, renewal planner, enquiry form.
(function () {
  'use strict';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var SHORT = MONTHS.map(function (m) { return m.slice(0, 3); });

  // Footer year
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.querySelector('.nav__toggle');
  var list = document.getElementById('nav-list');
  if (toggle && list) {
    toggle.addEventListener('click', function () {
      var open = list.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    list.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        list.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && list.classList.contains('is-open')) {
        list.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        toggle.focus();
      }
    });
  }

  // Renewal planner
  // lead = months before renewal to start comparing; pill = matching tick-box in the enquiry form
  var SERVICES = [
    { id: 'elec', name: 'Electricity', tag: 'Elec', kind: 'energy', lead: 6, pill: 'Energy' },
    { id: 'gas', name: 'Gas', tag: 'Gas', kind: 'energy', lead: 6, pill: 'Energy' },
    { id: 'water', name: 'Water', tag: 'H2O', kind: 'energy', lead: 3, pill: 'Energy' },
    { id: 'bb', name: 'Broadband', tag: 'BB', kind: 'tel', lead: 3, pill: 'Broadband' },
    { id: 'phone', name: 'Phone system', tag: 'Tel', kind: 'tel', lead: 3, pill: 'Phones' },
    { id: 'mob', name: 'Mobiles', tag: 'Mob', kind: 'tel', lead: 3, pill: 'Mobiles' },
    { id: 'cyber', name: 'IT support or cyber', tag: 'IT', kind: 'it', lead: 2, pill: 'IT and cyber security' }
  ];
  var rowsEl = document.getElementById('pl-rows');
  var yearEl = document.getElementById('pl-year');
  var nextEl = document.getElementById('pl-next');
  var sendEl = document.getElementById('pl-send');
  var statusEl = document.getElementById('pl-status');
  var now = new Date();
  var thisMonth = now.getMonth();

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  if (rowsEl) {
    SERVICES.forEach(function (s) {
      var row = el('div', { 'class': 'pl__row' });
      var lab = el('label', { 'for': 'pl-' + s.id });
      var cb = el('input', { type: 'checkbox', id: 'pl-' + s.id, 'data-id': s.id });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(s.name));
      var sel = el('select', { 'aria-label': s.name + ' renews in', 'data-id': s.id, disabled: '' });
      sel.appendChild(el('option', { value: '' }, 'Not sure'));
      MONTHS.forEach(function (m, i) { sel.appendChild(el('option', { value: String(i) }, m)); });
      row.appendChild(lab);
      row.appendChild(sel);
      rowsEl.appendChild(row);
      cb.addEventListener('change', function () {
        sel.disabled = !cb.checked;
        row.classList.toggle('is-on', cb.checked);
        render();
        announce(s, cb.checked);
      });
      sel.addEventListener('change', function () { render(); announce(s, true); });
    });
    render();
  }

  function chosen() {
    return SERVICES.map(function (s) {
      var cb = document.getElementById('pl-' + s.id);
      var sel = rowsEl.querySelector('select[data-id="' + s.id + '"]');
      if (!cb.checked) return null;
      var m = sel.value === '' ? null : Number(sel.value);
      var out = { s: s, month: m };
      if (m !== null) {
        var away = (m - thisMonth + 12) % 12;        // months until renewal (0 = this month)
        out.away = away;
        out.start = (m - s.lead + 12) % 12;          // month to start comparing
        out.soon = away <= s.lead;                    // already inside the comparing window
      }
      return out;
    }).filter(Boolean);
  }

  function announce(s, on) {
    if (!statusEl) return;
    if (!on) { statusEl.textContent = s.name + ' removed.'; return; }
    var it = chosen().filter(function (x) { return x.s.id === s.id; })[0];
    if (!it || it.month === null) { statusEl.textContent = s.name + ' added, renewal month not set.'; return; }
    statusEl.textContent = s.name + ' renews in ' + MONTHS[it.month] + (it.soon ? '. Worth checking your notice period now.' : '. Start comparing in ' + MONTHS[it.start] + '.');
  }

  function render() {
    var items = chosen();
    // Year strip, starting from this month
    yearEl.textContent = '';
    for (var k = 0; k < 12; k++) {
      var mi = (thisMonth + k) % 12;
      var cls = [];
      if (k === 0) cls.push('is-now');
      var li = el('li', cls.length ? { 'class': cls.join(' ') } : null);
      li.appendChild(el('span', { 'class': 'm-long' }, SHORT[mi]));
      li.appendChild(el('span', { 'class': 'm-short' }, MONTHS[mi].charAt(0)));
      items.forEach(function (it) {
        if (it.month === mi) {
          var tc = 'tick' + (it.soon ? ' tick--soon' : it.s.kind !== 'energy' ? ' tick--' + it.s.kind : '');
          li.appendChild(el('span', { 'class': tc, title: it.s.name + ' renews' }, it.s.tag));
        }
      });
      yearEl.appendChild(li);
    }

    nextEl.textContent = '';
    if (!items.length) {
      nextEl.appendChild(el('p', { 'class': 'pl__empty' }, 'Your year starts this month. Tick a contract and its renewal shows up here, with the month to start comparing.'));
      sendEl.hidden = true;
      return;
    }
    var legend = el('p', { 'class': 'pl__legend' });
    var kinds = {};
    items.forEach(function (it) { if (it.month !== null) kinds[it.soon ? 'soon' : it.s.kind] = true; });
    [['energy', 'Energy', 'var(--blue)'], ['tel', 'Phones and broadband', 'var(--violet)'], ['it', 'IT', '#2F7A9E'], ['soon', 'Check now', 'var(--amber)']].forEach(function (p) {
      if (kinds[p[0]]) legend.appendChild(el('span', { style: '--c:' + p[2] }, p[1]));
    });
    nextEl.appendChild(legend);

    nextEl.appendChild(el('h3', null, 'When to start comparing'));
    var ul = el('ul');
    items.slice().sort(function (a, b) {
      return (a.away == null ? 99 : a.away) - (b.away == null ? 99 : b.away);
    }).forEach(function (it) {
      var li = el('li');
      var when;
      if (it.month === null) when = el('span', { 'class': 'when' }, 'Date?');
      else if (it.soon) when = el('span', { 'class': 'when soon' }, 'Check now');
      else when = el('span', { 'class': 'when' }, SHORT[it.start]);
      li.appendChild(when);
      var txt = el('span');
      txt.appendChild(el('b', null, it.s.name));
      txt.appendChild(document.createTextNode(
        it.month === null ? ': send us a bill and we\'ll find the date.'
          : it.soon ? ': renews in ' + MONTHS[it.month] + '. Check your notice period now, before it rolls over.'
          : ': renews in ' + MONTHS[it.month] + '. Start comparing in ' + MONTHS[it.start] + '.'));
      li.appendChild(txt);
      ul.appendChild(li);
    });
    nextEl.appendChild(ul);
    sendEl.hidden = false;
  }

  // Hand the planner over to the enquiry form
  if (sendEl) {
    sendEl.addEventListener('click', function () {
      var items = chosen();
      var lines = items.map(function (it) {
        return '- ' + it.s.name + ': ' + (it.month === null ? 'renewal date not sure' : 'renews ' + MONTHS[it.month]);
      });
      var msg = document.getElementById('f-msg');
      var MARK = 'My renewal dates (from the planner):';
      if (msg) {
        var mine = msg.value.split(MARK)[0].trim();
        msg.value = (mine ? mine + '\n\n' : '') + MARK + '\n' + lines.join('\n');
      }
      items.forEach(function (it) {
        var box = document.querySelector('#f-pills input[value="' + it.s.pill + '"]');
        if (box) box.checked = true;
      });
      setTimeout(function () { var n = document.getElementById('f-name'); if (n && !n.value) n.focus({ preventScroll: true }); }, 400);
    });
  }

  // Enquiry form (draft: checks the fields and shows a thank-you; nothing is sent)
  var form = document.getElementById('enquiry');
  if (form) {
    var err = document.getElementById('f-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var problems = [];
      var name = form.elements.name, phone = form.elements.phone, email = form.elements.email;
      [name, phone, email].forEach(function (f) { f.removeAttribute('aria-invalid'); });
      if (!name.value.trim()) { problems.push('your name'); name.setAttribute('aria-invalid', 'true'); }
      if (phone.value.replace(/[^0-9]/g, '').length < 10) { problems.push('a phone number'); phone.setAttribute('aria-invalid', 'true'); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { problems.push('an email address'); email.setAttribute('aria-invalid', 'true'); }
      if (problems.length) {
        err.textContent = 'Please add ' + problems.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' so Mike can reply.';
        err.hidden = false;
        form.querySelector('[aria-invalid=true]').focus();
        return;
      }
      err.hidden = true;
      var fields = document.getElementById('f-fields');
      if (fields) fields.hidden = true;
      var done = document.getElementById('f-done');
      done.hidden = false;
      done.focus();
    });
  }
})();
