/*
  Loanable funds graph and shared settings for Curve Coach.

  Model (index numbers, not dollars):
    Demand for loanable funds (D):  r = 100 + d - Q   (slopes down; d > 0 shifts it right)
    Supply of loanable funds (S):   r = Q - s         (slopes up;   s > 0 shifts it right)
  With no shifts, they cross at Q = 50, r = 50.
*/
const LF = (() => {
  const W = 560, H = 420;
  const M = { l: 62, r: 74, t: 26, b: 52 };
  const PW = W - M.l - M.r, PH = H - M.t - M.b;
  const LO = 6, HI = 96;
  const COLORS = { d: "#1f5fbf", s: "#c2410c", priv: "#7a3db8", old: "#9aa3b2", ink: "#1d2433", muted: "#5b6577" };

  const x = (Q) => M.l + (Q / 100) * PW;
  const y = (r) => M.t + PH - (r / 100) * PH;
  const NEUTRAL = { d: 0, s: 0 };

  const eq = (st) => ({ Q: (100 + st.d + st.s) / 2, r: (100 + st.d - st.s) / 2 });

  function dSeg(st) {
    const q1 = Math.max(LO, 100 + st.d - HI), q2 = Math.min(HI, 100 + st.d - LO);
    return [[q1, 100 + st.d - q1], [q2, 100 + st.d - q2]];
  }
  function sSeg(st) {
    const q1 = Math.max(LO, LO + st.s), q2 = Math.min(HI, HI + st.s);
    return [[q1, q1 - st.s], [q2, q2 - st.s]];
  }

  const rd = (n) => Math.round(n * 10) / 10;
  const sub = (n) => `<tspan font-size="11" dy="4">${n}</tspan>`;
  const line = (seg, color, w, dash) =>
    `<line x1="${rd(x(seg[0][0]))}" y1="${rd(y(seg[0][1]))}" x2="${rd(x(seg[1][0]))}" y2="${rd(y(seg[1][1]))}" stroke="${color}" stroke-width="${w}" ${dash ? 'stroke-dasharray="7 6"' : ""} stroke-linecap="round"/>`;
  const text = (X, Y, t, color, anchor = "start", weight = 700) =>
    `<text x="${rd(X)}" y="${rd(Y)}" fill="${color}" font-size="15" font-weight="${weight}" text-anchor="${anchor}">${t}</text>`;

  function arrow(Q1, Q2, r, color) {
    Q1 = Math.max(LO, Math.min(HI, Q1)); Q2 = Math.max(LO, Math.min(HI, Q2));
    if (Math.abs(Q2 - Q1) < 2) return "";
    return `<line x1="${rd(x(Q1))}" y1="${rd(y(r))}" x2="${rd(x(Q2))}" y2="${rd(y(r))}" stroke="${color}" stroke-width="2.5" marker-end="url(#${color.slice(1)})"/>`;
  }

  function point(e, name, s, color) {
    const px = x(e.Q), py = y(e.r);
    return `
      <line x1="${rd(px)}" y1="${rd(py)}" x2="${rd(px)}" y2="${y(0)}" stroke="${color}" stroke-dasharray="3 4"/>
      <line x1="${rd(px)}" y1="${rd(py)}" x2="${x(0)}" y2="${rd(py)}" stroke="${color}" stroke-dasharray="3 4"/>
      <circle cx="${rd(px)}" cy="${rd(py)}" r="6" fill="${color}" stroke="#fff" stroke-width="2"/>
      ${text(px + 9, py - 9, name, color)}
      ${text(x(0) - 8, py + 5, "r" + s, color, "end", 600)}
      ${text(px, y(0) + 20, "Q" + s, color, "middle", 600)}`;
  }

  /*
    draw(svg, state, opts)
      opts.before   : starting state; a curve that moved is drawn faded with subscript 1
      opts.along    : { curve: "D" | "S", pd: 1 | -1 } movement ALONG a curve when the real interest rate changes
      opts.privateQ : quantity of PRIVATE investment at the new interest rate (crowding out)
  */
  function draw(svg, st, opts = {}) {
    const b = opts.before;
    const moved = { d: b && Math.abs(b.d - st.d) > 0.01, s: b && Math.abs(b.s - st.s) > 0.01 };
    const any = moved.d || moved.s;
    let g = "<defs>" + Object.values(COLORS).map((c) =>
      `<marker id="${c.slice(1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join("") + "</defs>";

    g += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(100)}" y2="${y(0)}" stroke="${COLORS.ink}" stroke-width="2"/>`;
    g += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(0)}" y2="${y(100)}" stroke="${COLORS.ink}" stroke-width="2"/>`;
    g += text(x(100), y(0) + 42, "Quantity of loanable funds (Q)", COLORS.muted, "end", 600);
    g += `<text transform="translate(${x(0) - 44},${y(100)}) rotate(-90)" fill="${COLORS.muted}" font-size="15" font-weight="600" text-anchor="end">Real interest rate (r)</text>`;

    if (moved.d) { const sg = dSeg(b); g += line(sg, COLORS.old, 2.5, true) + text(x(sg[1][0]) + 6, y(sg[1][1]) + 5, "D" + sub(1), COLORS.old); }
    if (moved.s) { const sg = sSeg(b); g += line(sg, COLORS.old, 2.5, true) + text(x(sg[1][0]) + 6, y(sg[1][1]) + 5, "S" + sub(1), COLORS.old); }

    const ds = dSeg(st), ss = sSeg(st);
    g += line(ds, COLORS.d, 3.5) + text(x(ds[1][0]) + 6, y(ds[1][1]) + 5, "D" + (moved.d ? sub(2) : ""), COLORS.d);
    g += line(ss, COLORS.s, 3.5) + text(x(ss[1][0]) + 6, y(ss[1][1]) + 5, "S" + (moved.s ? sub(2) : ""), COLORS.s);

    if (moved.d) g += arrow(100 + b.d - 78, 100 + st.d - 78, 78, COLORS.d);
    if (moved.s) g += arrow(22 + b.s, 22 + st.s, 22, COLORS.s);

    const e2 = eq(st);
    if (any) {
      const e1 = eq(b);
      if (Math.abs(e1.Q - e2.Q) > 0.5 || Math.abs(e1.r - e2.r) > 0.5) g += point(e1, "E" + sub(1), sub(1), COLORS.old);
      g += point(e2, "E" + sub(2), sub(2), COLORS.ink);
    } else if (opts.along) {
      const rA = e2.r, rB = e2.r + 14 * opts.along.pd;
      const qB = opts.along.curve === "D" ? 100 + st.d - rB : rB + st.s;
      const c = opts.along.curve === "D" ? COLORS.d : COLORS.s;
      g += point(e2, "A", sub("A"), COLORS.ink);
      g += point({ Q: qB, r: rB }, "B", sub("B"), c);
      g += `<line x1="${rd(x(e2.Q))}" y1="${rd(y(rA))}" x2="${rd(x(qB))}" y2="${rd(y(rB))}" stroke="${c}" stroke-width="3" marker-end="url(#${c.slice(1)})" opacity=".85"/>`;
    } else {
      g += point(e2, "E", "", COLORS.ink);
    }

    // Crowding out: private investment at the new, higher interest rate
    if (typeof opts.privateQ === "number" && Math.abs(opts.privateQ - e2.Q) > 0.5) {
      const px = x(opts.privateQ), py = y(e2.r);
      g += `<line x1="${rd(px)}" y1="${rd(py)}" x2="${rd(px)}" y2="${y(0)}" stroke="${COLORS.priv}" stroke-dasharray="3 4"/>`;
      g += `<circle cx="${rd(px)}" cy="${rd(py)}" r="6" fill="#fff" stroke="${COLORS.priv}" stroke-width="3"/>`;
      g += text(px - 10, py - 10, "private I", COLORS.priv, "end");
    }

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = g;
  }

  function animate(from, to, ms, frame, done) {
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    function step(now) {
      const t = Math.min(1, (now - t0) / ms), k = ease(t);
      frame({ d: from.d + (to.d - from.d) * k, s: from.s + (to.s - from.s) * k });
      if (t < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }

  /* ---------- How your class draws a government deficit ----------
     "demand": government borrowing adds to DEMAND for loanable funds (AP / Krugman style)
     "supply": a deficit lowers public saving, so SUPPLY of loanable funds falls (Mankiw style) */
  const KEY = "curveCoach.deficitStyle";
  function convention() {
    try { return localStorage.getItem(KEY) === "supply" ? "supply" : "demand"; } catch { return "demand"; }
  }
  function setConvention(v) { try { localStorage.setItem(KEY, v); } catch {} }

  // Puts the "how does your class show a deficit?" switch into an element
  function conventionPicker(el, onChange) {
    const cur = convention();
    el.innerHTML = `
      <fieldset class="convention">
        <legend>How does your class graph a government budget deficit?</legend>
        <label><input type="radio" name="conv" value="demand" ${cur === "demand" ? "checked" : ""}>
          Government borrowing shifts <strong>demand</strong> right (AP / Krugman style)</label>
        <label><input type="radio" name="conv" value="supply" ${cur === "supply" ? "checked" : ""}>
          Lower public saving shifts <strong>supply</strong> left (Mankiw style)</label>
        <p class="hint">Check your notes. Both ways end the same: the real interest rate rises and private investment falls.</p>
      </fieldset>`;
    el.querySelectorAll("input").forEach((i) => i.addEventListener("change", () => { setConvention(i.value); if (onChange) onChange(i.value); }));
  }

  return { draw, animate, eq, NEUTRAL, convention, conventionPicker };
})();
