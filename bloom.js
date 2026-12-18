// The 100 coloured tips encode the data. The branching anatomy is illustrative.
let stopBloom = () => {};

function specimen(ch) {
  const canvas = document.getElementById('bloom');
  const ctx = canvas.getContext('2d');
  const tip = document.getElementById('tip');
  const legend = document.getElementById('legend');
  const play = document.getElementById('play');
  const modes = document.querySelectorAll('[data-mode]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, hypot, min, max, abs} = Math;
  const tau = 2 * PI, step = tau / 10;
  const ink = '#142065', red = '#f4431a', white = '#f6fbff';
  let time = 0, mode = 0, near = -1, focus = -1, frame = 0, last = 0;
  let paused = motion.matches, visible = true, stopped = false, size = 1;
  let seed = 37521;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const between = (lo, hi) => lo + (hi - lo) * random();
  const polar = (r, a) => [r * cos(a), r * sin(a)];
  const textureScale = min(1.8, max(1.25, canvas.clientWidth * devicePixelRatio / 800));

  function spot(p, x, y, r, color) {
    p.beginPath();
    p.arc(x, y, r, 0, tau);
    p.fillStyle = color;
    p.fill();
  }
  function line(p, color, width) {
    p.strokeStyle = color;
    p.lineWidth = width;
    p.stroke();
  }
  function bead(p, x, y, r) {
    spot(p, x, y, r, '#1737a2bc');
    spot(p, x, y, r * .64, '#d7e8ff');
    spot(p, x - r * .17, y - r * .19, r * .28, '#ffffff');
  }

  // Draw each internode once in its own local frame. Both ends are pinned to
  // live joints, so strokes, secondary branches and moving particles agree.
  function tissue(length, count, turn) {
    const leaf = count === 1;
    const spread = leaf ? between(13, 22) : between(20, 32);
    const bend = length * (count === 10 ? -.14 : between(-.09, .09) + turn * .056);
    const curl = length * between(-.045, .045);
    const width = leaf ? 1.7 : 1 + Math.sqrt(count) * 1.8;
    const pad = 12, half = Math.ceil(abs(bend) + abs(curl) + 2.2 * spread + 10);
    const img = document.createElement('canvas');
    img.width = Math.ceil((length + 2 * pad) * textureScale);
    img.height = Math.ceil(2 * half * textureScale);
    const p = img.getContext('2d');
    p.scale(textureScale, textureScale);
    p.translate(pad, half);
    p.lineCap = p.lineJoin = 'round';
    const spine = t => sin(PI * t) * (bend + curl * 2 * cos(PI * t));
    const at = (t, y = 0) => [t * length, spine(t) + y];
    const sample = (fn, n = 20) => {
      p.beginPath();
      for (let k = 0; k <= n; k++) p.lineTo(...fn(k / n));
    };

    // Translucent fibres run together along the stem, then peel off in pairs.
    const warp = between(-1.3, 1.3);
    const envelope = t => sin(t * PI) ** .68 * (.87 + .21 * sin(t * 7 + warp));
    for (let i = 0; i < (leaf ? 13 : 25); i++) {
      const bias = between(-1, 1), offset = between(0, tau);
      sample(t => at(t, envelope(t) * spread * (.81 * bias + .1 * sin(7 * t + offset))));
      line(p, i % 4 ? '#355ade2a' : '#5579e53b', between(.55, 1.9));
    }
    const density = Math.max(8, Math.round(length / between(4.6, 6.4)));
    for (const sign of [-1, 1]) {
      const sway = between(-.3, .3);
      for (let i = 0; i < density; i++) {
        const t = (i + between(.1, .9)) / (density + 1);
        const side = sign * spread * (.17 + envelope(t)) * between(.53, 1.24);
        const travel = min(.96 - t, abs(side) * between(.62, 1.77) / length);
        const roll = between(-.45, .55) + sway;
        const branch = u => at(t + travel * (u + .09 * sin(PI * u)),
          side * (u + roll * sin(PI * u) * .54 + .08 * sin(tau * u)));
        sample(branch, 9);
        line(p, i % 4 ? '#193ebbbb' : '#22398692', between(.7, 1.42));
        if (i % 3 === 0) {
          const [x, y] = branch(.93);
          p.beginPath();
          p.moveTo(...branch(.28));
          p.quadraticCurveTo(x - travel * length * .31, y + side * .17, x, y);
          line(p, '#183fc488', .85);
        }
        // Short forks follow the local tangent instead of a fixed comb angle.
        const twigs = Math.floor(abs(side) / 5.3);
        for (let k = 0; k < twigs; k++) {
          const u = .18 + .68 * (k + random() * .55) / twigs;
          const [x, y] = branch(u), [xx, yy] = branch(u + .13);
          const s = k % 2 ? -1 : 1;
          const a = Math.atan2(yy - y, xx - x) + s * between(.36, 1.25);
          const [dx, dy] = polar(between(2, 8), a);
          p.beginPath();
          p.moveTo(x, y);
          p.quadraticCurveTo(xx, yy, x + dx, y + dy);
          line(p, '#143da59e', .78);
          if (random() < .46) spot(p, x + dx, y + dy, between(.54, 1.35), '#3253caba');
        }
        const [x, y] = branch(1);
        if (random() < .16) bead(p, x, y, between(1.55, 2.85));
        else spot(p, x, y, between(.55, 1.7), '#1a3daed4');
        for (let k = 0; k < 3; k++) {
          spot(p, x + between(-6, 6), y + side * between(-.1, .62), between(.32, 1.35), '#2c4ac477');
        }
      }
    }
    // Long free curls break up the outline of each spray.
    for (let i = 0; i < (leaf ? 2 : 5); i++) {
      const u = between(.05, .45), s = random() < .5 ? 1 : -1;
      const travel = between(.34, .54), reach = spread * s * between(1.05, 1.78);
      const curl = between(.4, 1.4);
      sample(t => at(u + travel * t, reach * (.85 * sin(t * curl * PI * .61) + .25 * t)));
      line(p, '#3151bd91', between(.6, 1.1));
    }
    sample(t => at(t));
    line(p, '#133194', width + 1.15);
    sample(t => at(t, -.2));
    line(p, '#729ffc', width * .69);
    sample(t => at(t, -.38));
    line(p, '#ecfaff', width * .31);
    if (!leaf) {
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? -1 : 1;
        const w = between(1.1, 2.3) * width;
        sample(t => at(t, s * sin(t * PI) * (w + 1.8 * cos(t * 7 + i))));
        line(p, '#142ea2ba', between(.8, 1.35));
      }
    }
    return {img, length, pad, half, spine};
  }

  // Each chapter is a binary tree with ten terminal buds. The same seed and
  // joint positions are used on the overview and in all chapter views.
  const leaves = new Array(100);
  const fans = Array.from({length: 10}, (_, j) => {
    const center = step * j - PI / 2 + .14;
    const nodes = [], edges = [];
    const lean = between(-.12, .12);
    const lobe = between(-13, 13);
    const contour = between(0, tau);
    function sprout(parent, start, end) {
      const n = end - start, f = ((start + end) / 2 - 5) / 5;
      const id = j * 10 + start;
      const radius = n === 1
        ? min(461, 433 + lobe - 54 * f * f + 17 * sin(contour + f * 3.9)
          + (id % 2 ? -20 : 20) + between(-6, 6))
        : ({10: 151, 6: 209, 5: 213, 4: 222, 3: 268, 2: 305}[n] + between(-14, 14));
      const q = radius / 440;
      const angle = center + f * (.28 - .05 * (1 - q))
        - (n === 1 ? 0 : .8 * (1 - q) ** 2 + lean * sin(PI * q))
        + between(-1, 1) * (n === 1 ? .005 : .031);
      const node = {n, radius, angle, f, phase: between(0, tau), id};
      nodes.push(node);
      const length = hypot(radius * cos(angle) - parent.radius * cos(parent.angle),
        radius * sin(angle) - parent.radius * sin(parent.angle));
      const texture = tissue(length, n, Math.sign(f - parent.f));
      edges.push({parent, node, texture, phase: random(), speed: between(.16, .32)});
      if (n === 1) leaves[id] = node;
      else {
        const k = n === 10 ? 4 + Math.floor(random() * 3) : Math.floor(n / 2 + random());
        sprout(node, start, start + k);
        sprout(node, start + k, end);
      }
    }
    const base = {n: 11, radius: 36, angle: center - .92, f: 0, phase: 0};
    nodes.push(base);
    sprout(base, 0, 10);
    return {center, nodes, edges};
  });

  // Pigment, pores and small vesicles in the central body.
  const granules = Array.from({length: 520}, () =>
    [random() ** .56, between(0, tau), between(.42, 2.4), random()]);
  function body(t, selected) {
    function ring(r, amp, drift, color, weight, fill) {
      ctx.beginPath();
      for (let i = 0; i <= 144; i++) {
        const a = tau * i / 144;
        const edge = r + amp * (.5 * sin(5 * a + drift + .58 * t)
          + .34 * cos(9 * a - drift * .52 - t * .46) + .21 * cos(3 * a + drift + t * .28));
        ctx.lineTo(edge * cos(a), edge * sin(a));
      }
      ctx.closePath();
      if (fill) {ctx.fillStyle = fill; ctx.fill()}
      line(ctx, color, weight);
    }
    ctx.globalAlpha = selected < 0 ? 1 : .53;
    const breath = 1 + .044 * sin(.85 * t);
    ctx.save();
    ctx.scale(breath, breath);
    for (let i = 0; i < 13; i++) {
      ring(119 - i * 4.7, 17 - i * .51, i * .37, i % 3 ? '#2850be85' : '#1f359fb8',
        i % 3 ? 1 : 1.7, i === 9 ? '#96b7f5a9' : null);
    }
    for (const [q, a, r, z] of granules) {
      const rad = 52 + q * 76 + 4 * sin(t + a * 3);
      const b = a + .04 * sin(t * .55 + q * 8);
      spot(ctx, rad * cos(b), rad * sin(b), r, z < .36 ? '#ffffffce' : '#1e42b5aa');
    }
    for (let i = 0; i < 27; i++) {
      const a = i * 2.4 + .05 * sin(t * .49 + i);
      const r = 62 + 20 * (1 + sin(i * 8.3 + .32 * t));
      bead(ctx, r * cos(a), r * sin(a), 3 + 2 * (1 + sin(i * 1.64)));
    }
    ring(57, 6, 0, '#142f8f', 2, '#c2daff');
    ring(52, 5, 0, '#f4fbff', 2, '#102776');
    for (let i = 0; i < 140; i++) {
      const [q, a, r, z] = granules[i];
      const b = a + .11 * sin(t * .6 + q * 9);
      spot(ctx, q * 46 * cos(b), q * 46 * sin(b), r, z < .7 ? '#d9eeff' : '#678cfa');
    }
    ctx.translate(5 * cos(t * .42), 4 * sin(t * .57));
    ring(19, 2.6, 1, white, 1.8, '#f34922');
    spot(ctx, -3, -4, 6.2, '#ffead2');
    spot(ctx, 7, 5, 2.4, '#af2f1e');
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  // A slow contraction travels from the hub to the tips. Neighbouring
  // branches share the same current and flex independently at their forks.
  function pose(fan, t) {
    const rotation = t * .030;
    for (const b of fan.nodes) {
      const q = b.radius / 440, a = fan.center + b.f * .28;
      const wave = .85 * t - q * 2.8;
      const dilation = .019 * sin(wave) + .015 * sin(wave * .83 + a * 3)
        + .011 * cos(wave * 1.21 - a * 5 + b.f);
      const sway = .042 * sin(.68 * t + a * 2 - q * 3.3)
        + .019 * sin(1.05 * t - a * 3 - q * 4.4);
      const flutter = sin(1.09 * t - q * 5 + b.phase);
      const reach = b.radius * (1 + dilation) + 2.5 * q * flutter;
      const r = reach < 462 ? reach : 462 + 12 * Math.tanh((reach - 462) / 12);
      const angle = b.angle + rotation + q * sway + .007 * q * flutter;
      b.x = r * cos(angle);
      b.y = r * sin(angle);
    }
  }

  // Keep the marker halos apart as adjacent fronds drift together. Project
  // the constrained joint back into the drawing before painting its stem.
  function spaceBuds() {
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < leaves.length; i++) {
        const a = leaves[i];
        for (let k = 1; k <= 2; k++) {
          const b = leaves[(i + k) % leaves.length];
          const dx = a.x - b.x, dy = a.y - b.y;
          if (dx * dx + dy * dy >= 900) continue;
          const d = hypot(dx, dy), shift = (30 - d) / (2 * d);
          a.x += shift * dx;
          a.y += shift * dy;
          b.x -= shift * dx;
          b.y -= shift * dy;
        }
      }
    }
  }

  function paint(fan, lit) {
    ctx.globalAlpha = lit ? 1 : .22;
    for (const {parent, node, texture, phase, speed} of fan.edges) {
      const {img, length, pad, half, spine} = texture;
      const dx = node.x - parent.x, dy = node.y - parent.y;
      const k = size / hypot(dx, dy), stretch = size / length;
      ctx.setTransform(dx * stretch, dy * stretch, -dy * k, dx * k,
        (500 + parent.x) * size, (500 + parent.y) * size);
      ctx.drawImage(img, -pad, -half, img.width / textureScale, img.height / textureScale);
      if (node.n > 1) bead(ctx, length, 0, 2.8 + .46 * node.n);
      if (lit && (node.n > 1 || phase < .32)) {
        const u = (time * speed + phase) % 1;
        const r = (node.n > 1 ? 3.3 : 2.5) * sin(PI * u);
        spot(ctx, length * u, spine(u), r * 2.1, '#b7e5ff66');
        spot(ctx, length * u, spine(u), r, '#f4ffff');
      }
    }
    ctx.globalAlpha = 1;
  }
  function draw() {
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const selected = focus >= 0 ? focus : ch - 1;
    for (const fan of fans) pose(fan, time);
    spaceBuds();
    for (const [j, fan] of fans.entries()) {
      if (j !== selected) paint(fan, selected < 0);
    }
    if (selected >= 0) paint(fans[selected], true);
    ctx.setTransform(size, 0, 0, size, size * 500, size * 500);
    ctx.save();
    ctx.rotate(.03 * time);
    body(time, selected);
    ctx.restore();
    function renderBud({x, y, id}) {
      const datum = DATA.entries[id];
      const hot = selected < 0 || Math.floor(id / 10) === selected;
      const active = near === id;
      const color = mode ? ({split: red, same: ink}[datum.state] || '#8694b8') : datum.both ? red : ink;
      const radius = active ? 16 : hot ? 10 : 5;
      spot(ctx, x, y, radius + 2.7, white);
      spot(ctx, x, y, radius, color);
      spot(ctx, x, y, radius * .36, white);
      if (active) {
        ctx.beginPath();
        ctx.arc(x, y, 23, 0, tau);
        line(ctx, ink, 2);
      }
    }
    for (const leaf of leaves) if (leaf.id !== near) renderBud(leaf);
    if (near >= 0) renderBud(leaves[near]);
  }

  function resize() {
    const width = canvas.clientWidth;
    if (!width || stopped) return;
    const px = min(1800, Math.ceil(width * max(1.75, devicePixelRatio)));
    if (canvas.width !== px) canvas.width = canvas.height = px;
    size = px / 1000;
    draw();
  }
  function tick(now) {
    if (!last) last = now;
    if (now - last >= 1000 / 40 - .5) {
      time += min(now - last, 65) / 1000;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    const run = !stopped && visible && !document.hidden && !paused && near < 0 && focus < 0;
    if (run && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  function setPaused(value) {
    paused = value;
    play.textContent = paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', play.textContent + ' rotation');
    schedule();
  }
  function labelTip() {
    if (near < 0) return;
    const r = DATA.entries[near];
    tip.textContent = '#' + num(r.id) + '  ' + r.a + ' / ' + r.b + ' · ' +
      (mode ? states[r.state] : r.both ? 'Shared peak' : 'Other peak');
  }
  function setMode(m) {
    mode = m;
    modes.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.mode) === m));
    legend.innerHTML = m ? '<i></i>Split peak <i class="navy"></i>Same peak <i class="mute"></i>Outside test'
      : '<i></i>Shared peak <i class="navy"></i>Other peak';
    labelTip();
    draw();
  }
  function highlight(entry = -1, sector = -1, popup = false) {
    if (near === entry && focus === sector && tip.hidden === !popup) return;
    near = entry;
    focus = sector;
    canvas.style.cursor = popup ? 'pointer' : 'default';
    tip.hidden = !popup;
    if (popup) labelTip();
    schedule();
    draw();
  }
  function point(e) {
    const b = canvas.getBoundingClientRect();
    const x = (e.clientX - b.left) * 1000 / b.width - 500;
    const y = (e.clientY - b.top) * 1000 / b.height - 500;
    let best = ch ? 80 : 47, id = -1;
    for (const leaf of leaves) {
      if (ch && Math.floor(leaf.id / 10) !== ch - 1) continue;
      const d = hypot(x - leaf.x, y - leaf.y);
      if (d < best) {best = d; id = leaf.id}
    }
    highlight(id, -1, id >= 0);
    return id;
  }
  canvas.onpointermove = point;
  canvas.onpointerdown = point;
  canvas.onpointerleave = canvas.onpointercancel = () => highlight();
  canvas.onclick = e => {
    const id = point(e);
    if (id >= 0) location.hash = 'idea/' + (id + 1);
  };
  document.querySelectorAll('[data-sector]').forEach(el => {
    const index = Number(el.dataset.sector);
    el.onmouseenter = el.onfocus = () => ch ? highlight(index) : highlight(-1, index);
    el.onmouseleave = el.onblur = () => highlight();
  });
  modes.forEach(b => b.onclick = () => setMode(Number(b.dataset.mode)));
  play.onclick = () => setPaused(!paused);
  const preference = e => setPaused(e.matches);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  const dimensions = new ResizeObserver(resize);
  resize();
  setMode(0);
  observer.observe(canvas);
  dimensions.observe(canvas);
  motion.addEventListener('change', preference);
  document.addEventListener('visibilitychange', schedule);
  setPaused(paused);
  stopBloom = () => {
    stopped = true;
    schedule();
    observer.disconnect();
    dimensions.disconnect();
    motion.removeEventListener('change', preference);
    document.removeEventListener('visibilitychange', schedule);
  };
}
