import { useState, useEffect, useRef, useCallback } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

/* ─── PALETTE ─────────────────────────────────────────────────────── */
const P = {
  black:   "#080808",
  ink:     "#0f0e0d",
  charcoal:"#1a1916",
  ash:     "#2a2825",
  smoke:   "#3d3a35",
  muted:   "#6b6560",
  warm:    "#9a8f85",
  sand:    "#c4b5a5",
  peach:   "#d4a882",
  skin:    "#c9917a",
  blush:   "#e8c4a0",
  cream:   "#f0dcc8",
  white:   "#faf6f0",
};

/* ─── GLOBAL STYLES ────────────────────────────────────────────────── */
const G = {
  page: {
    background: P.black, color: P.sand, fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    minHeight: "100vh", overflowX: "hidden", margin: 0, padding: 0,
  },
  mono: { fontFamily: "'SF Mono', 'Fira Code', monospace" },
  label: { fontSize: 11, letterSpacing: 3, color: P.muted, textTransform: "uppercase" },
  h1: { fontSize: "clamp(36px,6vw,72px)", fontWeight: 300, letterSpacing: -2, color: P.white, lineHeight: 1.05, margin: 0 },
  h2: { fontSize: "clamp(24px,4vw,44px)", fontWeight: 300, letterSpacing: -1, color: P.white, lineHeight: 1.1, margin: 0 },
  h3: { fontSize: 18, fontWeight: 400, color: P.blush, margin: 0 },
  body: { fontSize: 15, lineHeight: 1.7, color: P.warm, margin: 0 },
};

/* ─── LOGO MARK ───────────────────────────────────────────────────── */
// Minimal vector mark: a tilted ring echoing an orbit/halo motif.
// Pure SVG so it scales perfectly and tints with the site's gradient at any size.
function QuelmMark({ size = 32, glow = true, animate = false }) {
  const id = "quelmRingGrad";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={glow ? { filter: "drop-shadow(0 0 6px rgba(212,168,130,0.35))" } : undefined}
    >
      <defs>
        <linearGradient id={id} x1="20" y1="80" x2="100" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={P.warm} />
          <stop offset="45%" stopColor={P.peach} />
          <stop offset="75%" stopColor={P.blush} />
          <stop offset="100%" stopColor={P.skin} />
        </linearGradient>
      </defs>
      <ellipse
        cx="60" cy="60" rx="44" ry="19"
        fill="none" stroke={`url(#${id})`} strokeWidth="3" strokeLinecap="round"
        transform="rotate(-35 60 60)"
      >
        {animate && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="-35 60 60"
            to="325 60 60"
            dur="14s"
            repeatCount="indefinite"
          />
        )}
      </ellipse>
    </svg>
  );
}


function Counter({ to, duration = 1800, suffix = "" }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const start = Date.now();
      const tick = () => {
        const p = Math.min((Date.now() - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(ease * to));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    if (el) obs.observe(el);
    return () => obs.disconnect();
  }, [to, duration]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ─── FADE-IN ON SCROLL ─────────────────────────────────────────────── */
function FadeIn({ children, delay = 0, style = {} }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVis(true); obs.disconnect(); }
    }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? "translateY(0)" : "translateY(24px)",
      transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      ...style
    }}>
      {children}
    </div>
  );
}

/* ─── ORBITAL VISUAL ─────────────────────────────────────────────────── */
function OrbitalVisual() {
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    let frame;
    const tick = () => { setAngle(a => a + 0.003); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  const orbits = [
    { r: 70, speed: 1, color: P.peach, label: "Perfectionist", size: 8 },
    { r: 110, speed: 0.6, color: P.skin, label: "Pragmatist", size: 6 },
    { r: 150, speed: 0.35, color: P.blush, label: "Speed-Runner", size: 10 },
  ];
  return (
    <svg viewBox="0 0 340 340" width="340" height="340" style={{ overflow: "visible", maxWidth: "100%" }}>
      <defs>
        <linearGradient id="orbitalRingGrad" x1="130" y1="190" x2="210" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={P.warm} />
          <stop offset="45%" stopColor={P.peach} />
          <stop offset="75%" stopColor={P.blush} />
          <stop offset="100%" stopColor={P.skin} />
        </linearGradient>
      </defs>
      <ellipse
        cx="170" cy="170" rx="32" ry="14"
        fill="none" stroke="url(#orbitalRingGrad)" strokeWidth="3" strokeLinecap="round"
        transform="rotate(-35 170 170)"
        style={{ filter: "drop-shadow(0 0 8px rgba(212,168,130,0.3))" }}
      />
      {orbits.map((o, i) => {
        const a = angle * o.speed + (i * Math.PI * 2 / 3);
        const cx = 170 + Math.cos(a) * o.r;
        const cy = 170 + Math.sin(a) * o.r;
        return (
          <g key={i}>
            <circle cx="170" cy="170" r={o.r} fill="none" stroke={o.color} strokeWidth="0.5" strokeDasharray="4 6" opacity="0.25" />
            <circle cx={cx} cy={cy} r={o.size} fill={o.color} opacity="0.9" />
            <circle cx={cx} cy={cy} r={o.size + 4} fill="none" stroke={o.color} strokeWidth="0.5" opacity="0.3" />
          </g>
        );
      })}
    </svg>
  );
}

/* ─── PARTICLE FIELD (canvas) ─────────────────────────────────────────── */
function ParticleField() {
  const cRef = useRef(null);
  useEffect(() => {
    const c = cRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const W = c.width = c.offsetWidth || 800;
    const H = c.height = c.offsetHeight || 500;
    const pts = Array.from({ length: 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
    }));
    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(212,168,130,0.4)";
        ctx.fill();
      });
      pts.forEach((a, i) => pts.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(212,168,130,${0.08 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={cRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.6 }} />;
}

/* ─── NAV ─────────────────────────────────────────────────────────────── */
function Nav({ page, setPage }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = ["home", "about", "how it works", "engine"];
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: scrolled ? "rgba(8,8,8,0.92)" : "transparent",
      borderBottom: scrolled ? `1px solid ${P.ash}` : "1px solid transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      transition: "all 0.4s ease",
      padding: "0 32px", display: "flex", alignItems: "center",
      justifyContent: "space-between", height: 64,
    }}>
      <button onClick={() => setPage("home")} style={{
        background: "none", border: "none", cursor: "pointer",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <QuelmMark size={34} />
        <span style={{ fontSize: 16, fontWeight: 500, color: P.white, letterSpacing: 2 }}>QUELM</span>
      </button>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {links.map(l => (
          <button key={l} onClick={() => setPage(l === "home" ? "home" : l.replace(/ /g, "-"))}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: 13, letterSpacing: 1,
              color: page === (l === "home" ? "home" : l.replace(/ /g, "-")) ? P.peach : P.muted,
              transition: "color 0.2s", textTransform: "capitalize",
              padding: 0,
            }}
            onMouseEnter={e => e.currentTarget.style.color = P.blush}
            onMouseLeave={e => e.currentTarget.style.color = page === (l === "home" ? "home" : l.replace(/ /g, "-")) ? P.peach : P.muted}
          >{l}</button>
        ))}
        <button onClick={() => setPage("engine")} style={{
          background: "none", border: `1px solid ${P.peach}40`,
          borderRadius: 100, padding: "8px 20px", cursor: "pointer",
          fontSize: 12, color: P.peach, letterSpacing: 1,
          transition: "all 0.2s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = P.peach + "18"; e.currentTarget.style.borderColor = P.peach; }}
          onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = P.peach + "40"; }}
        >Run simulation</button>
      </div>
    </nav>
  );
}

/* ─── HERO PAGE ─────────────────────────────────────────────────────── */
function HeroPage({ setPage }) {
  const [typed, setTyped] = useState("");
  const phrases = ["life decisions.", "career pivots.", "hard trade-offs.", "uncertain futures."];
  const [pi, setPi] = useState(0);
  useEffect(() => {
    let i = 0; let adding = true; let timeout;
    const tick = () => {
      const phrase = phrases[pi];
      if (adding) {
        if (i < phrase.length) { setTyped(phrase.slice(0, ++i)); timeout = setTimeout(tick, 55); }
        else { adding = false; timeout = setTimeout(tick, 1800); }
      } else {
        if (i > 0) { setTyped(phrase.slice(0, --i)); timeout = setTimeout(tick, 30); }
        else { adding = true; setPi(p => (p + 1) % phrases.length); timeout = setTimeout(tick, 300); }
      }
    };
    timeout = setTimeout(tick, 400);
    return () => clearTimeout(timeout);
  }, [pi]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0 }}><ParticleField /></div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "40%", background: `linear-gradient(transparent, ${P.black})`, pointerEvents: "none" }} />

      <div style={{ flex: 1, display: "flex", alignItems: "center", position: "relative", zIndex: 1, padding: "100px 48px 60px", maxWidth: 1200, margin: "0 auto", width: "100%", boxSizing: "border-box", gap: 60, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 480px", minWidth: 0 }}>
          <FadeIn>
            <div style={{ ...G.label, marginBottom: 24 }}>Stochastic Decision Engine</div>
          </FadeIn>
          <FadeIn delay={100}>
            <h1 style={{ ...G.h1, marginBottom: 16 }}>
              Simulate your<br />
              <span style={{ color: P.peach }}>{typed}</span>
              <span style={{ color: P.peach, animation: "blink 1s step-end infinite" }}>|</span>
            </h1>
          </FadeIn>
          <FadeIn delay={200}>
            <p style={{ ...G.body, maxWidth: 480, marginBottom: 40, marginTop: 20 }}>
              Quelm runs three AI personas simultaneously through your dilemma — injecting chaos, uncertainty, and real-world noise — so you can see divergent outcomes before you commit.
            </p>
          </FadeIn>
          <FadeIn delay={300}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button onClick={() => setPage("engine")} style={{
                background: P.peach, color: P.black, border: "none",
                borderRadius: 100, padding: "14px 32px", fontSize: 14,
                fontWeight: 500, cursor: "pointer", letterSpacing: 0.5,
                transition: "all 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = P.blush}
                onMouseLeave={e => e.currentTarget.style.background = P.peach}
              >Start simulating</button>
              <button onClick={() => setPage("about")} style={{
                background: "none", color: P.sand, border: `1px solid ${P.ash}`,
                borderRadius: 100, padding: "14px 32px", fontSize: 14, cursor: "pointer",
                transition: "all 0.2s",
              }}
                onMouseEnter={e => e.currentTarget.style.borderColor = P.smoke}
                onMouseLeave={e => e.currentTarget.style.borderColor = P.ash}
              >Learn more</button>
            </div>
          </FadeIn>
        </div>
        <FadeIn delay={200} style={{ flex: "0 0 auto", display: "flex", justifyContent: "center" }}>
          <OrbitalVisual />
        </FadeIn>
      </div>

      <div style={{ position: "relative", zIndex: 1, borderTop: `1px solid ${P.ash}`, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))" }}>
        {[
          { n: 94, s: "%", label: "decision clarity" },
          { n: 3, s: "×", label: "simulated paths" },
          { n: 12000, s: "+", label: "dilemmas resolved" },
          { n: 0.42, s: "", label: "avg entropy factor" },
        ].map((m, i) => (
          <div key={i} style={{ padding: "28px 32px", borderRight: i < 3 ? `1px solid ${P.ash}` : "none" }}>
            <div style={{ fontSize: 28, fontWeight: 300, color: P.peach, fontVariantNumeric: "tabular-nums" }}>
              <Counter to={typeof m.n === "number" && m.n < 10 ? m.n * 100 : m.n} />{m.s}
            </div>
            <div style={{ ...G.label, marginTop: 4 }}>{m.label}</div>
          </div>
        ))}
      </div>

      <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
    </div>
  );
}

/* ─── ABOUT PAGE ─────────────────────────────────────────────────────── */
function AboutPage({ setPage }) {
  const [hovered, setHovered] = useState(null);
  const values = [
    { icon: "◈", title: "Radical transparency", body: "Every simulation shows its reasoning. No black boxes — you see probability scores, entropy factors, and the chaos variables injected into each run." },
    { icon: "◎", title: "Structured uncertainty", body: "Real decisions live in fog. Quelm doesn't pretend otherwise. It quantifies the fog and gives you three coherent paths through it." },
    { icon: "◉", title: "Divergent thinking", body: "Three personas. Three philosophies. The Perfectionist, the Pragmatist, and the Speed-Runner will each tell you something the others miss." },
  ];
  return (
    <div style={{ padding: "120px 48px 80px", maxWidth: 1100, margin: "0 auto" }}>
      <FadeIn>
        <div style={{ ...G.label, marginBottom: 16 }}>About Quelm</div>
        <h2 style={{ ...G.h2, marginBottom: 24, maxWidth: 600 }}>
          Decisions aren't made in clarity. Quelm meets you in the uncertainty.
        </h2>
        <p style={{ ...G.body, maxWidth: 580, marginBottom: 72 }}>
          Most tools give you a single answer. Quelm gives you a map. By running parallel simulations with injected stochastic noise, it surfaces the hidden trade-offs, improbable outcomes, and second-order effects that linear thinking misses.
        </p>
      </FadeIn>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 1, border: `1px solid ${P.ash}`, borderRadius: 16, overflow: "hidden", marginBottom: 80 }}>
        {values.map((v, i) => (
          <FadeIn key={i} delay={i * 120}>
            <div
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                padding: "40px 36px",
                background: hovered === i ? P.charcoal : P.ink,
                transition: "background 0.3s",
                borderRight: i < 2 ? `1px solid ${P.ash}` : "none",
                cursor: "default",
              }}
            >
              <div style={{ fontSize: 28, color: P.peach, marginBottom: 20, transition: "transform 0.3s", transform: hovered === i ? "scale(1.15)" : "scale(1)", display: "inline-block" }}>{v.icon}</div>
              <h3 style={{ ...G.h3, marginBottom: 12, fontSize: 16, color: P.blush }}>{v.title}</h3>
              <p style={{ ...G.body, fontSize: 14 }}>{v.body}</p>
            </div>
          </FadeIn>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center", flexWrap: "wrap" }}>
        <FadeIn>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ ...G.label }}>The philosophy</div>
            <p style={{ ...G.body, fontSize: 15 }}>
              Quelm is named after the Old Norse concept of <em style={{ color: P.peach }}>qualm</em> — a moment of sudden doubt before action. We believe that doubt, when structured, is wisdom.
            </p>
            <p style={{ ...G.body, fontSize: 15 }}>
              The engine doesn't tell you what to do. It shows you what each version of yourself would do — and what it would cost.
            </p>
            <button onClick={() => setPage("how-it-works")} style={{
              alignSelf: "flex-start",
              background: "none", border: `1px solid ${P.peach}40`,
              borderRadius: 100, padding: "12px 28px",
              color: P.peach, fontSize: 13, cursor: "pointer",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = P.peach + "12"; e.currentTarget.style.borderColor = P.peach; }}
              onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = P.peach + "40"; }}
            >How it works →</button>
          </div>
        </FadeIn>
        <FadeIn delay={150}>
          <div style={{ background: P.charcoal, borderRadius: 16, padding: 40, border: `1px solid ${P.ash}` }}>
            {[
              ["Input", "You describe your dilemma — in any language, any detail level."],
              ["Noise injection", "The engine seeds each simulation with randomized chaos factors."],
              ["Parallel runs", "Three AI personas reason through your dilemma simultaneously."],
              ["Output", "Probability scores, path steps, and a radar chart for each path."],
            ].map(([t, b], i) => (
              <div key={i} style={{ display: "flex", gap: 20, paddingBottom: i < 3 ? 24 : 0, borderBottom: i < 3 ? `1px solid ${P.ash}` : "none", marginBottom: i < 3 ? 24 : 0 }}>
                <div style={{ fontSize: 11, color: P.smoke, fontFamily: "monospace", minWidth: 20, paddingTop: 2 }}>0{i + 1}</div>
                <div>
                  <div style={{ fontSize: 13, color: P.peach, marginBottom: 4 }}>{t}</div>
                  <div style={{ fontSize: 13, color: P.muted, lineHeight: 1.6 }}>{b}</div>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

/* ─── HOW IT WORKS PAGE ───────────────────────────────────────────────── */
function HowItWorksPage({ setPage }) {
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    {
      n: "01", title: "Submit your dilemma",
      body: "Type anything — a career crossroads, a financial decision, a relationship fork. The engine parses intent, context, and stakes automatically.",
      detail: "The input layer strips filler and isolates the core tension in your dilemma. You can be vague or detailed — the AI normalizes both.",
    },
    {
      n: "02", title: "Noise is injected",
      body: "A stochastic coefficient (0.1–0.5) and three random chaos factors are seeded into the simulation environment before any persona runs.",
      detail: "Chaos factors include: market volatility, social resistance, timing misalignment, regulatory shift, black swan probability, and five others — drawn randomly per session.",
    },
    {
      n: "03", title: "Three personas simulate",
      body: "The Perfectionist, Pragmatist, and Speed-Runner each receive the same dilemma — but reason differently about risk, time, and acceptable loss.",
      detail: "Each persona has a fixed reasoning style encoded into its system prompt. But because noise is injected differently, even the same persona produces varied output across runs.",
    },
    {
      n: "04", title: "Outputs are structured",
      body: "Every simulation returns a JSON object with probability score, risk level, entropy impact, and a 5-step execution path.",
      detail: "The structured schema is enforced at inference time, so outputs are always parseable and comparable — enabling radar chart visualization and side-by-side analysis.",
    },
    {
      n: "05", title: "You see the map",
      body: "Results render as three parallel cards with radar charts and path steps. Compare them, explore the entropy, then decide with full visibility.",
      detail: "The goal is never to tell you what to do. It's to make the invisible dimensions of your decision visible — so you choose with your eyes open.",
    },
  ];
  return (
    <div style={{ padding: "120px 48px 80px", maxWidth: 1100, margin: "0 auto" }}>
      <FadeIn>
        <div style={{ ...G.label, marginBottom: 16 }}>How it works</div>
        <h2 style={{ ...G.h2, marginBottom: 48, maxWidth: 500 }}>Five steps from dilemma to clarity</h2>
      </FadeIn>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {steps.map((s, i) => (
            <FadeIn key={i} delay={i * 80}>
              <div
                onClick={() => setActiveStep(i)}
                style={{
                  padding: "20px 24px", cursor: "pointer",
                  background: activeStep === i ? P.charcoal : "transparent",
                  borderLeft: `2px solid ${activeStep === i ? P.peach : P.ash}`,
                  borderRadius: "0 8px 8px 0",
                  transition: "all 0.25s",
                }}
                onMouseEnter={e => { if (activeStep !== i) e.currentTarget.style.background = P.ink; }}
                onMouseLeave={e => { if (activeStep !== i) e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 11, color: activeStep === i ? P.peach : P.smoke, fontFamily: "monospace", paddingTop: 2 }}>{s.n}</span>
                  <div>
                    <div style={{ fontSize: 14, color: activeStep === i ? P.white : P.sand, marginBottom: 4, transition: "color 0.2s" }}>{s.title}</div>
                    <div style={{ fontSize: 13, color: P.muted, lineHeight: 1.6 }}>{s.body}</div>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
        <div style={{ position: "sticky", top: 100 }}>
          <FadeIn>
            <div style={{
              background: P.charcoal, borderRadius: 16, padding: 40, border: `1px solid ${P.ash}`,
              transition: "all 0.3s",
            }}>
              <div style={{ ...G.label, marginBottom: 20 }}>Step {steps[activeStep].n}</div>
              <h3 style={{ ...G.h3, fontSize: 20, marginBottom: 16, color: P.peach }}>{steps[activeStep].title}</h3>
              <p style={{ ...G.body, fontSize: 14, marginBottom: 24 }}>{steps[activeStep].detail}</p>
              <div style={{ height: 1, background: P.ash, marginBottom: 24 }} />
              <div style={{ display: "flex", gap: 8 }}>
                {steps.map((_, i) => (
                  <div key={i} onClick={() => setActiveStep(i)} style={{
                    height: 3, borderRadius: 2, cursor: "pointer",
                    flex: i === activeStep ? 3 : 1,
                    background: i === activeStep ? P.peach : P.ash,
                    transition: "all 0.3s",
                  }} />
                ))}
              </div>
            </div>
          </FadeIn>
          <FadeIn delay={200}>
            <button onClick={() => setPage("engine")} style={{
              marginTop: 20, width: "100%",
              background: P.peach, color: P.black, border: "none",
              borderRadius: 12, padding: "16px", fontSize: 14,
              fontWeight: 500, cursor: "pointer",
              transition: "background 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = P.blush}
              onMouseLeave={e => e.currentTarget.style.background = P.peach}
            >Try the engine →</button>
          </FadeIn>
        </div>
      </div>

      <div style={{ marginTop: 100 }}>
        <FadeIn>
          <div style={{ ...G.label, marginBottom: 32 }}>The three personas</div>
        </FadeIn>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
          {[
            { icon: "◈", name: "The Perfectionist", color: "#c9917a", traits: ["Minimises regret", "High-detail planning", "Risk-averse", "Long time horizons"], desc: "Optimises for the ideal outcome. Will sacrifice speed and comfort to reach the best possible result." },
            { icon: "◎", name: "The Pragmatist", color: P.peach, traits: ["Balances trade-offs", "Iterative approach", "Moderate risk", "Mid-term focus"], desc: "Finds the reliable path. Not the best, not the fastest — the most durable and defensible." },
            { icon: "◉", name: "The Speed-Runner", color: P.blush, traits: ["Move fast", "High entropy tolerance", "Accepts losses", "Short time horizons"], desc: "Maximises velocity. Tolerates chaos and breakage in exchange for compressing timelines." },
          ].map((p, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div style={{ background: P.ink, border: `1px solid ${P.ash}`, borderRadius: 14, padding: "28px 24px", transition: "border-color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = P.smoke}
                onMouseLeave={e => e.currentTarget.style.borderColor = P.ash}
              >
                <div style={{ fontSize: 32, color: p.color, marginBottom: 16 }}>{p.icon}</div>
                <div style={{ fontSize: 15, color: P.white, marginBottom: 10 }}>{p.name}</div>
                <p style={{ ...G.body, fontSize: 13, marginBottom: 16 }}>{p.desc}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {p.traits.map(t => (
                    <span key={t} style={{ fontSize: 11, color: p.color, border: `1px solid ${p.color}30`, borderRadius: 100, padding: "4px 10px" }}>{t}</span>
                  ))}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── PERSONA CARD ───────────────────────────────────────────────────── */
const PERSONAS = [
  { id: "perfectionist", label: "The Perfectionist", icon: "◈", color: "#c9917a" },
  { id: "pragmatist", label: "The Pragmatist", icon: "◎", color: P.peach },
  { id: "speed_runner", label: "The Speed-Runner", icon: "◉", color: P.blush },
];

function RadarViz({ sim, color }) {
  const risk = sim.risk_level === "Low" ? 20 : sim.risk_level === "Medium" ? 50 : sim.risk_level === "High" ? 75 : 92;
  const data = [
    { axis: "Probability", value: Math.round((sim.probability_score || 0) * 100) },
    { axis: "Entropy", value: Math.round((sim.entropy_impact || 0) * 100) },
    { axis: "Risk", value: risk },
    { axis: "Reward", value: Math.round((1 - sim.entropy_impact * 0.4) * sim.probability_score * 100) },
    { axis: "Stability", value: 100 - risk },
  ];
  return (
    <ResponsiveContainer width="100%" height={160}>
      <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke={P.ash} />
        <PolarAngleAxis dataKey="axis" tick={{ fill: P.muted, fontSize: 9, fontFamily: "monospace" }} />
        <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.12} dot={{ fill: color, r: 2 }} />
        <Tooltip
          contentStyle={{ background: P.charcoal, border: `1px solid ${P.ash}`, borderRadius: 8, fontFamily: "monospace", fontSize: 11 }}
          labelStyle={{ color: P.peach }} itemStyle={{ color: P.sand }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

function PersonaCard({ sim, persona, visible }) {
  const [expanded, setExpanded] = useState(null);
  const riskCol = { Low: "#7fb88e", Medium: P.peach, High: P.skin, Critical: "#c97a7a" };
  const rc = riskCol[sim.risk_level] || P.peach;
  return (
    <div style={{
      background: P.ink, border: `1px solid ${P.ash}`, borderRadius: 16,
      overflow: "hidden", opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(20px)",
      transition: "opacity 0.6s ease, transform 0.6s ease",
    }}>
      <div style={{ borderBottom: `1px solid ${P.ash}`, padding: "20px 24px", background: P.charcoal }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 24, color: persona.color }}>{persona.icon}</span>
          <span style={{ fontSize: 14, color: P.white }}>{sim.persona || persona.label}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: rc, border: `1px solid ${rc}40`, borderRadius: 100, padding: "2px 10px" }}>{sim.risk_level} risk</span>
          <span style={{ fontSize: 11, color: P.muted }}>P={Math.round((sim.probability_score || 0) * 100)}%</span>
          <span style={{ fontSize: 11, color: P.muted }}>E={Math.round((sim.entropy_impact || 0) * 100)}%</span>
        </div>
      </div>
      <div style={{ padding: "20px 24px" }}>
        <p style={{ fontSize: 13, color: P.warm, lineHeight: 1.7, marginBottom: 16, margin: "0 0 16px" }}>{sim.summary}</p>
        <RadarViz sim={sim} color={persona.color} />
        <div style={{ marginTop: 16 }}>
          <div style={{ ...G.label, marginBottom: 10, fontSize: 10 }}>Execution path</div>
          {(sim.path_steps || []).map((step, i) => (
            <div key={i} onClick={() => setExpanded(expanded === i ? null : i)}
              style={{
                display: "flex", gap: 12, alignItems: "flex-start",
                padding: "8px 10px", marginBottom: 4, cursor: "pointer",
                borderRadius: 8,
                background: expanded === i ? P.charcoal : "transparent",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => { if (expanded !== i) e.currentTarget.style.background = P.charcoal + "80"; }}
              onMouseLeave={e => { if (expanded !== i) e.currentTarget.style.background = "transparent"; }}
            >
              <span style={{
                minWidth: 20, height: 20, borderRadius: "50%",
                background: P.ash, border: `1px solid ${P.smoke}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 9, fontFamily: "monospace", color: persona.color,
              }}>{i + 1}</span>
              <span style={{ fontSize: 12, color: P.sand, lineHeight: 1.5 }}>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── ENGINE PAGE ─────────────────────────────────────────────────────── */
function EnginePage() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [vis, setVis] = useState([false, false, false]);
  const [analysisVis, setAnalysisVis] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const inputRef = useRef(null);

  const STEPS = ["Parsing dilemma...", "Injecting stochastic noise...", "Spawning personas...", "Structuring output..."];

  const run = async (dilemma) => {
    if (!dilemma.trim() || loading) return;
    setLoading(true); setError(null); setResult(null);
    setVis([false, false, false]); setAnalysisVis(false); setLoadingStep(0);

    const noiseCoeff = (Math.random() * 0.4 + 0.1).toFixed(2);
    const chaos = ["market volatility", "social friction", "timing misalignment", "resource scarcity", "regulatory shift", "black swan event", "emotional bias", "technological disruption"];
    const injected = chaos.sort(() => Math.random() - 0.5).slice(0, 3).join(", ");

    const stepInterval = setInterval(() => setLoadingStep(s => s < 3 ? s + 1 : s), 900);

    const systemPrompt = `You are the Simulation Core for Quelm, a Stochastic Decision Engine. Analyze the given dilemma through three lenses: Perfectionist, Pragmatist, Speed-Runner.

STOCHASTIC NOISE COEFFICIENT: ${noiseCoeff}
INJECTED CHAOS FACTORS: ${injected}

Output ONLY valid JSON — no preamble, no markdown fences, no explanation:
{"dilemma_analysis":"2-3 sentence analysis of the core tension","simulations":[{"persona":"The Perfectionist","summary":"2-3 sentences","probability_score":0.0,"risk_level":"Low|Medium|High|Critical","path_steps":["step","step","step","step","step"],"entropy_impact":0.0},{"persona":"The Pragmatist","summary":"...","probability_score":0.0,"risk_level":"Low|Medium|High|Critical","path_steps":["step","step","step","step","step"],"entropy_impact":0.0},{"persona":"The Speed-Runner","summary":"...","probability_score":0.0,"risk_level":"Low|Medium|High|Critical","path_steps":["step","step","step","step","step"],"entropy_impact":0.0}]}

Rules: vary scores meaningfully. Let chaos factors influence outcomes subtly. Keep path_steps concrete and actionable.`;

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dilemma, system: systemPrompt })
      });
      const parsed = await res.json();
      if (parsed.error) throw new Error(parsed.error);
      setResult(parsed);
      setTimeout(() => setAnalysisVis(true), 100);
      setTimeout(() => setVis([true, false, false]), 400);
      setTimeout(() => setVis([true, true, false]), 700);
      setTimeout(() => setVis([true, true, true]), 1000);
    } catch (e) {
      setError(e.message);
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "100px 48px 80px", maxWidth: 1200, margin: "0 auto" }}>
      <FadeIn>
        <div style={{ ...G.label, marginBottom: 12 }}>Simulation engine</div>
        <h2 style={{ ...G.h2, marginBottom: 40, maxWidth: 480 }}>Enter your dilemma</h2>
      </FadeIn>

      <FadeIn delay={100}>
        <div style={{
          background: P.ink, border: `1px solid ${P.ash}`,
          borderRadius: 14, padding: "20px 24px", marginBottom: 16,
          transition: "border-color 0.2s",
        }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[P.skin, P.peach, P.blush].map((c, i) => (
              <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: c, opacity: 0.7 }} />
            ))}
          </div>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && e.metaKey && run(input)}
            placeholder="Describe your dilemma in any format, any detail level..."
            rows={3}
            style={{
              width: "100%", background: "transparent", border: "none", outline: "none",
              color: P.white, fontSize: 15, lineHeight: 1.7, resize: "none",
              fontFamily: "inherit", boxSizing: "border-box",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
            <span style={{ fontSize: 11, color: P.smoke }}>⌘ + Enter to run</span>
            <button onClick={() => run(input)} disabled={loading || !input.trim()} style={{
              background: loading ? P.ash : P.peach,
              color: loading ? P.muted : P.black,
              border: "none", borderRadius: 100, padding: "10px 24px",
              fontSize: 13, fontWeight: 500, cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}>
              {loading ? STEPS[loadingStep] : "Run simulation"}
            </button>
          </div>
        </div>
      </FadeIn>

      {!result && !loading && !error && (
        <FadeIn delay={200}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 40 }}>
            {["Should I leave my stable job for a startup?", "Move abroad or stay near family?", "Go all-in on one project or diversify?"].map(ex => (
              <button key={ex} onClick={() => { setInput(ex); run(ex); }} style={{
                background: "none", border: `1px solid ${P.ash}`,
                borderRadius: 100, padding: "8px 16px",
                color: P.muted, fontSize: 12, cursor: "pointer",
                transition: "all 0.2s",
              }}
                onMouseEnter={e => { e.currentTarget.style.color = P.sand; e.currentTarget.style.borderColor = P.smoke; }}
                onMouseLeave={e => { e.currentTarget.style.color = P.muted; e.currentTarget.style.borderColor = P.ash; }}
              >{ex}</button>
            ))}
          </div>
        </FadeIn>
      )}

      {loading && (
        <div style={{ padding: "40px 0" }}>
          {PERSONAS.map((p, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: p.color }}>{p.icon} {p.label}</span>
                <span style={{ ...G.mono, fontSize: 11, color: P.smoke }}>{i <= loadingStep ? "active" : "waiting"}</span>
              </div>
              <div style={{ height: 2, background: P.ash, borderRadius: 1, overflow: "hidden" }}>
                <div style={{
                  height: "100%", background: p.color, borderRadius: 1,
                  width: i <= loadingStep ? "100%" : "0%",
                  transition: "width 0.8s ease",
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div style={{ background: "rgba(180,80,80,0.08)", border: "1px solid rgba(180,80,80,0.25)", borderRadius: 10, padding: "16px 20px", color: "#c97a7a", fontSize: 13, marginBottom: 32 }}>
          Simulation error: {error}
        </div>
      )}

      {result && (
        <>
          <div style={{
            background: P.charcoal, border: `1px solid ${P.ash}`,
            borderRadius: 12, padding: "18px 24px", marginBottom: 28,
            opacity: analysisVis ? 1 : 0,
            transform: analysisVis ? "translateY(0)" : "translateY(-10px)",
            transition: "opacity 0.4s ease, transform 0.4s ease",
          }}>
            <div style={{ ...G.label, fontSize: 10, marginBottom: 8 }}>Dilemma analysis</div>
            <p style={{ fontSize: 13, color: P.warm, lineHeight: 1.7, margin: 0 }}>{result.dilemma_analysis}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
            {(result.simulations || []).map((sim, i) => (
              <PersonaCard key={i} sim={sim} persona={PERSONAS[i] || PERSONAS[0]} visible={vis[i]} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── FOOTER ─────────────────────────────────────────────────────────── */
function Footer({ setPage }) {
  return (
    <footer style={{ borderTop: `1px solid ${P.ash}`, padding: "48px 48px 32px", marginTop: 60 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 48 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <QuelmMark size={28} />
            <span style={{ fontSize: 14, fontWeight: 500, color: P.white, letterSpacing: 2 }}>QUELM</span>
          </div>
          <p style={{ fontSize: 13, color: P.muted, lineHeight: 1.7, maxWidth: 300 }}>
            Stochastic decision intelligence. Helping you see the fog before you walk into it.
          </p>
        </div>
        <div>
          <div style={{ ...G.label, marginBottom: 16 }}>Navigate</div>
          {["home", "about", "how-it-works", "engine"].map(p => (
            <div key={p} style={{ marginBottom: 10 }}>
              <button onClick={() => setPage(p)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 13, color: P.muted, textTransform: "capitalize", transition: "color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = P.sand}
                onMouseLeave={e => e.currentTarget.style.color = P.muted}
              >{p.replace(/-/g, " ")}</button>
            </div>
          ))}
        </div>
        <div>
          <div style={{ ...G.label, marginBottom: 16 }}>System</div>
          <div style={{ fontSize: 12, color: P.smoke, ...G.mono }}>v2.4.1</div>
          <div style={{ fontSize: 12, color: P.smoke, marginTop: 6 }}>Powered by Claude</div>
          <div style={{ fontSize: 12, color: P.smoke, marginTop: 6 }}>Anthropic API</div>
        </div>
      </div>
      <div style={{ maxWidth: 1100, margin: "32px auto 0", paddingTop: 24, borderTop: `1px solid ${P.ash}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: P.smoke }}>© 2025 Quelm. All rights reserved.</span>
        <span style={{ fontSize: 11, color: P.smoke }}>Built with uncertainty, for uncertainty.</span>
      </div>
    </footer>
  );
}

/* ─── APP ROOT ─────────────────────────────────────────────────────── */
export default function App() {
  const [page, setPage] = useState("home");
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [page]);

  useEffect(() => {
    document.documentElement.style.colorScheme = "dark";
    document.documentElement.style.background = P.black;
    document.body.style.background = P.black;
    document.body.style.margin = "0";
    const meta = document.createElement("meta");
    meta.name = "color-scheme";
    meta.content = "dark";
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, []);

  return (
    <div style={{ ...G.page, colorScheme: "dark" }}>
      <style>{`
        * { scrollbar-color: ${P.smoke} ${P.black}; }
        ::-webkit-scrollbar { width: 10px; height: 10px; }
        ::-webkit-scrollbar-track { background: ${P.black}; }
        ::-webkit-scrollbar-thumb { background: ${P.ash}; border-radius: 6px; }
        ::-webkit-scrollbar-thumb:hover { background: ${P.smoke}; }
        ::selection { background: ${P.peach}33; color: ${P.white}; }
        textarea, input { color-scheme: dark; caret-color: ${P.peach}; }
        textarea::placeholder, input::placeholder { color: ${P.smoke}; }
        button:focus-visible, textarea:focus-visible, input:focus-visible {
          outline: 1px solid ${P.peach}80; outline-offset: 2px;
        }
        html, body { background: ${P.black} !important; }
      `}</style>
      <Nav page={page} setPage={setPage} />
      {page === "home" && <HeroPage setPage={setPage} />}
      {page === "about" && <AboutPage setPage={setPage} />}
      {page === "how-it-works" && <HowItWorksPage setPage={setPage} />}
      {page === "engine" && <EnginePage />}
      <Footer setPage={setPage} />
    </div>
  );
}
