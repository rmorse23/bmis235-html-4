/*
  AD / SRAS / LRAS graph, shared by the Curve Lab and the Shift Drill.

  Model (index numbers, not dollars):
    AD:   P = 100 + ad - Y      (slopes down; ad > 0 shifts it right)
    SRAS: P = Y - sras          (slopes up;   sras > 0 shifts it right)
    LRAS: Y = 50 + lras         (vertical at potential output)
  With no shifts, everything meets at Y = 50, P = 50.
*/
const ADAS = (() => {
  const W = 560, H = 420;
  const M = { l: 62, r: 70, t: 26, b: 52 };
  const PW = W - M.l - M.r, PH = H - M.t - M.b;
  const LO = 6, HI = 96;

  const COLORS = { ad: "#1f5fbf", sras: "#c2410c", lras: "#1d7a3a", old: "#9aa3b2", ink: "#1d2433", muted: "#5b6577" };

  const x = (Y) => M.l + (Y / 100) * PW;
  const y = (P) => M.t + PH - (P / 100) * PH;

  const NEUTRAL = { ad: 0, sras: 0, lras: 0 };

  function eq(s) {
    return { Y: (100 + s.ad + s.sras) / 2, P: (100 + s.ad - s.sras) / 2 };
  }
  function potential(s) { return 50 + s.lras; }

  // Visible piece of each curve, clipped to the plot box
  function adSeg(s) {
    const y1 = Math.max(LO, 100 + s.ad - HI), y2 = Math.min(HI, 100 + s.ad - LO);
    return [[y1, 100 + s.ad - y1], [y2, 100 + s.ad - y2]];
  }
  function srasSeg(s) {
    const y1 = Math.max(LO, LO + s.sras), y2 = Math.min(HI, HI + s.sras);
    return [[y1, y1 - s.sras], [y2, y2 - s.sras]];
  }

  const r = (n) => Math.round(n * 10) / 10;
  const line = (seg, color, w, dash) =>
    `<line x1="${r(x(seg[0][0]))}" y1="${r(y(seg[0][1]))}" x2="${r(x(seg[1][0]))}" y2="${r(y(seg[1][1]))}" stroke="${color}" stroke-width="${w}" ${dash ? 'stroke-dasharray="7 6"' : ""} stroke-linecap="round"/>`;
  const label = (X, Y, text, color, anchor = "start", weight = 700) =>
    `<text x="${r(X)}" y="${r(Y)}" fill="${color}" font-size="15" font-weight="${weight}" text-anchor="${anchor}">${text}</text>`;

  function arrow(Y1, Y2, P, color) {
    Y1 = Math.max(LO, Math.min(HI, Y1)); Y2 = Math.max(LO, Math.min(HI, Y2));
    if (Math.abs(Y2 - Y1) < 2) return "";
    const id = color.replace("#", "a");
    return `<line x1="${r(x(Y1))}" y1="${r(y(P))}" x2="${r(x(Y2))}" y2="${r(y(P))}" stroke="${color}" stroke-width="2.5" marker-end="url(#${id})"/>`;
  }

  function point(e, name, sub, color) {
    const px = x(e.Y), py = y(e.P);
    return `
      <line x1="${r(px)}" y1="${r(py)}" x2="${r(px)}" y2="${y(0)}" stroke="${color}" stroke-dasharray="3 4"/>
      <line x1="${r(px)}" y1="${r(py)}" x2="${x(0)}" y2="${r(py)}" stroke="${color}" stroke-dasharray="3 4"/>
      <circle cx="${r(px)}" cy="${r(py)}" r="6" fill="${color}" stroke="#fff" stroke-width="2"/>
      ${label(px + 9, py - 9, name, color)}
      ${label(x(0) - 8, py + 5, "P" + sub, color, "end", 600)}
      ${label(px, y(0) + 20, "Y" + sub, color, "middle", 600)}`;
  }

  /*
    draw(svg, state, opts)
      opts.before : the starting state; any curve that moved is drawn faded with subscript 1
      opts.along  : { curve: "AD" | "SRAS", pd: 1 | -1 }  shows a movement ALONG a curve
  */
  function draw(svg, s, opts = {}) {
    const b = opts.before;
    const moved = {
      ad: b && Math.abs(b.ad - s.ad) > 0.01,
      sras: b && Math.abs(b.sras - s.sras) > 0.01,
      lras: b && Math.abs(b.lras - s.lras) > 0.01,
    };
    const anyMoved = moved.ad || moved.sras || moved.lras;
    const sub = (k, n) => (moved[k] ? `<tspan font-size="11" dy="4">${n}</tspan>` : "");

    let g = "";

    // Arrowheads
    g += "<defs>" + Object.values(COLORS).map((c) =>
      `<marker id="${c.replace("#", "a")}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`
    ).join("") + "</defs>";

    // Axes
    g += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(100)}" y2="${y(0)}" stroke="${COLORS.ink}" stroke-width="2"/>`;
    g += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(0)}" y2="${y(100)}" stroke="${COLORS.ink}" stroke-width="2"/>`;
    g += label(x(100), y(0) + 42, "Real GDP (Y)", COLORS.muted, "end", 600);
    g += `<text transform="translate(${x(0) - 44},${y(100)}) rotate(-90)" fill="${COLORS.muted}" font-size="15" font-weight="600" text-anchor="end">Price level (P)</text>`;

    // Faded starting curves
    if (moved.lras) g += line([[potential(b), LO], [potential(b), HI]], COLORS.old, 2.5, true) + label(x(potential(b)), y(HI) - 8, `LRAS<tspan font-size="11" dy="4">1</tspan>`, COLORS.old, "middle");
    if (moved.ad) { const sg = adSeg(b); g += line(sg, COLORS.old, 2.5, true) + label(x(sg[1][0]) + 6, y(sg[1][1]) + 5, `AD<tspan font-size="11" dy="4">1</tspan>`, COLORS.old); }
    if (moved.sras) { const sg = srasSeg(b); g += line(sg, COLORS.old, 2.5, true) + label(x(sg[1][0]) + 6, y(sg[1][1]) + 5, `SRAS<tspan font-size="11" dy="4">1</tspan>`, COLORS.old); }

    // Current curves
    const yp = potential(s);
    g += line([[yp, LO], [yp, HI]], COLORS.lras, 3.5) + label(x(yp), y(HI) - 8, "LRAS" + sub("lras", 2), COLORS.lras, "middle");
    const ad = adSeg(s), sr = srasSeg(s);
    g += line(ad, COLORS.ad, 3.5) + label(x(ad[1][0]) + 6, y(ad[1][1]) + 5, "AD" + sub("ad", 2), COLORS.ad);
    g += line(sr, COLORS.sras, 3.5) + label(x(sr[1][0]) + 6, y(sr[1][1]) + 5, "SRAS" + sub("sras", 2), COLORS.sras);

    // Shift arrows
    if (moved.ad) g += arrow(100 + b.ad - 74, 100 + s.ad - 74, 74, COLORS.ad);
    if (moved.sras) g += arrow(22 + b.sras, 22 + s.sras, 22, COLORS.sras);
    if (moved.lras) g += arrow(potential(b), potential(s), 70, COLORS.lras);

    // Equilibrium points
    const e2 = eq(s);
    if (anyMoved) {
      const e1 = eq(b);
      if (Math.abs(e1.Y - e2.Y) > 0.5 || Math.abs(e1.P - e2.P) > 0.5) g += point(e1, "E<tspan font-size='11' dy='4'>1</tspan>", "<tspan font-size='11' dy='4'>1</tspan>", COLORS.old);
      g += point(e2, "E<tspan font-size='11' dy='4'>2</tspan>", "<tspan font-size='11' dy='4'>2</tspan>", COLORS.ink);
    } else if (opts.along) {
      // Movement along a curve: price level changes, curves stay put
      const pA = e2.P, pB = e2.P + 14 * opts.along.pd;
      const yB = opts.along.curve === "AD" ? 100 + s.ad - pB : pB + s.sras;
      const c = opts.along.curve === "AD" ? COLORS.ad : COLORS.sras;
      g += point(e2, "A", "<tspan font-size='11' dy='4'>A</tspan>", COLORS.ink);
      g += point({ Y: yB, P: pB }, "B", "<tspan font-size='11' dy='4'>B</tspan>", c);
      g += `<line x1="${r(x(e2.Y))}" y1="${r(y(pA))}" x2="${r(x(yB))}" y2="${r(y(pB))}" stroke="${c}" stroke-width="3" marker-end="url(#${c.replace("#", "a")})" opacity=".85"/>`;
    } else {
      g += point(e2, "E", "", COLORS.ink);
    }

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = g;
  }

  // Smoothly move from one state to another
  function animate(from, to, ms, frame, done) {
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    function step(now) {
      const t = Math.min(1, (now - t0) / ms), k = ease(t);
      frame({
        ad: from.ad + (to.ad - from.ad) * k,
        sras: from.sras + (to.sras - from.sras) * k,
        lras: from.lras + (to.lras - from.lras) * k,
      });
      if (t < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }

  return { draw, animate, eq, potential, NEUTRAL };
})();
