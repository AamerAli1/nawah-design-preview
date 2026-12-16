// Nawah · Version A · menu, enquiry forms and the continuous ribbon. No network requests.
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    var note = form.querySelector('.form-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      ['organisation', 'contact'].forEach(function (n) {
        var el = form.querySelector('[name="' + n + '"]');
        if (!el) return;
        var empty = !el.value.trim();
        el.classList.toggle('invalid', empty);
        el.setAttribute('aria-invalid', empty ? 'true' : 'false');
        if (empty) bad.push(el);
      });
      note.classList.remove('error', 'ok');
      if (bad.length) {
        note.textContent = form.dataset.error;
        note.classList.add('error');
        bad[0].focus();
        return;
      }
      note.textContent = form.dataset.ok;
      note.classList.add('ok');
      form.reset();
    });
  });

  // ---- The continuous ribbon: one path through the page margins, crossing only between sections ----
  var host = document.querySelector('.ribbon-host');
  if (!host) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ribbon');
  svg.setAttribute('aria-hidden', 'true');
  var defs = document.createElementNS(NS, 'defs');
  var grad = document.createElementNS(NS, 'linearGradient');
  grad.id = 'rb-grad';
  grad.setAttribute('gradientUnits', 'userSpaceOnUse');
  [['0', '#FF6A1F'], ['0.12', '#FF8A55'], ['0.26', '#9FD3CF'], ['0.42', '#2FA9B0'], ['0.7', '#008590'], ['1', '#006B75']].forEach(function (s) {
    var st = document.createElementNS(NS, 'stop');
    st.setAttribute('offset', s[0]);
    st.setAttribute('stop-color', s[1]);
    grad.appendChild(st);
  });
  defs.appendChild(grad);
  svg.appendChild(defs);
  var shade = document.createElementNS(NS, 'path');   // soft under-edge, gives the ribbon its fold
  var path = document.createElementNS(NS, 'path');
  svg.appendChild(shade);
  svg.appendChild(path);
  host.insertBefore(svg, host.firstChild);

  var rtl = document.documentElement.dir === 'rtl';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver;
  var samples = [];
  var total = 0;

  function catmull(pts) {
    if (pts.length < 2) return '';
    var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var t = 0.5;
      var c1x = p1[0] + (p2[0] - p0[0]) * t / 3, c1y = p1[1] + (p2[1] - p0[1]) * t / 3;
      var c2x = p2[0] - (p3[0] - p1[0]) * t / 3, c2y = p2[1] - (p3[1] - p1[1]) * t / 3;
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  function layout() {
    var hb = host.getBoundingClientRect();
    var W = hb.width, H = host.scrollHeight;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    grad.setAttribute('x1', 0); grad.setAttribute('y1', 0); grad.setAttribute('x2', 0); grad.setAttribute('y2', H);
    var wrap = host.querySelector('.wrap').getBoundingClientRect();
    var margin = Math.max(0, wrap.left - hb.left + parseFloat(getComputedStyle(host.querySelector('.wrap')).paddingLeft) - 8);
    var narrow = margin < 90;
    svg.style.display = narrow ? 'none' : '';
    if (narrow) { total = 0; return; }
    var width = narrow ? Math.max(6, Math.min(14, margin * 0.45)) : Math.min(60, margin * 0.42);
    var laneStart = narrow ? Math.max(width, margin * 0.5) : margin * 0.5;
    var laneEnd = W - laneStart;
    function X(logical) { return rtl ? W - logical : logical; }  // logical x: 0 = inline start
    var side = 'end';
    var pts = [];
    var nodes = host.querySelectorAll('[data-rb]');
    nodes.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var top = r.top - hb.top, bottom = r.bottom - hb.top;
      var kind = el.getAttribute('data-rb');
      var lx = function (s) { return s === 'start' ? laneStart : laneEnd; };
      if (kind === 'begin') {
        pts.push([X(laneEnd), top - 40]);
        side = 'end';
      } else if (kind === 'lane-start' || kind === 'lane-end') {
        var next = kind === 'lane-start' ? 'start' : 'end';
        var pt = parseFloat(getComputedStyle(el).paddingTop) || 120;
        if (next !== side) {   // cross only inside the empty gap above this section's content
          pts.push([X(lx(side)), top + pt * 0.28]);
          pts.push([X(lx(next)), top + pt * 0.72]);
        }
        side = next;
        var sway = narrow ? 0 : (side === 'end' ? -1 : 1) * Math.min(34, margin * 0.2);
        var lastY = pts.length ? pts[pts.length - 1][1] : top;
        pts.push([X(lx(side)), Math.max(top + 30, lastY + 60)]);
        if (r.height > 360) pts.push([X(lx(side) + sway), top + r.height / 2]);
        pts.push([X(lx(side)), bottom - 30]);
      } else if (kind === 'track') {
        if (narrow) { pts.push([X(lx(side)), top + r.height / 2]); return; }
        var y = top + r.height / 2;
        var from = lx(side), to = lx(side === 'end' ? 'start' : 'end');
        pts.push([X(from), y - 70]);
        pts.push([X(from + (to - from) * 0.12), y]);
        pts.push([X(from + (to - from) * 0.88), y]);
        pts.push([X(to), y + 70]);
        side = side === 'end' ? 'start' : 'end';
      } else if (kind === 'end') {
        var y2 = top + Math.min(140, r.height / 2);
        pts.push([X(lx(side)), y2 - 120]);
        var ls = rtl ? W - (r.right - hb.left) : r.left - hb.left;   // logical start edge of the card
        var le = rtl ? W - (r.left - hb.left) : r.right - hb.left;   // logical end edge
        pts.push([X(side === 'start' ? ls + 60 : le - 60), y2]);
      }
    });
    var d = catmull(pts);
    path.setAttribute('d', d);
    shade.setAttribute('d', d);
    path.setAttribute('stroke', 'url(#rb-grad)');
    path.setAttribute('stroke-width', width);
    shade.setAttribute('stroke', 'rgba(3,31,45,0.10)');
    shade.setAttribute('stroke-width', width);
    shade.setAttribute('transform', 'translate(0,' + Math.max(3, width * 0.12) + ')');
    total = path.getTotalLength();
    samples = [];
    for (var l = 0; l <= total; l += 24) samples.push([l, path.getPointAtLength(l).y]);
    [path, shade].forEach(function (p) { p.style.strokeDasharray = total + ' ' + total; });
    draw();
  }

  function draw() {
    if (!total) return;
    var offset = 0;
    if (!reduce) {
      var hb = host.getBoundingClientRect();
      var target = window.innerHeight * 0.92 - hb.top;   // y inside host that the ribbon has reached
      var reached = total;
      for (var i = 0; i < samples.length; i++) { if (samples[i][1] > target) { reached = samples[i][0]; break; } }
      offset = Math.max(0, total - reached);
    }
    path.style.strokeDashoffset = offset;
    shade.style.strokeDashoffset = offset;
  }

  var raf = 0;
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }, { passive: true });
  var ro = new ResizeObserver(function () { layout(); });
  ro.observe(host);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
})();
