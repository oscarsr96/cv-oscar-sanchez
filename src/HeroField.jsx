import { useEffect, useRef } from "react";

// Ambient particle field behind the hero. It reacts to the CV agent:
//  idle     → slow drift along a flow field, nudged away from the cursor
//  thinking → particles orbit the question box and link up like neurons
//  matching → they stream down the page, as if reorganising the CV below
export default function HeroField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0;
    let h = 0;
    let particles = [];
    let mode = "idle";
    let energy = 0; // eased 0..1 for thinking
    let stream = 0; // eased 0..1 for matching
    let pointer = { x: -9999, y: -9999 };
    let target = { x: 0, y: 0, rx: 200, ry: 60 };
    let colors = readColors();
    let visible = true;
    let raf;
    let t = 0;

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      return {
        a: cs.getPropertyValue("--color-primary").trim() || "#a85438",
        b: cs.getPropertyValue("--color-secondary").trim() || "#9a7b41",
      };
    }

    function measureTarget() {
      const box = hero.querySelector(".agent-field");
      const hr = hero.getBoundingClientRect();
      if (!box) return;
      const r = box.getBoundingClientRect();
      target = {
        x: r.left - hr.left + r.width / 2,
        y: r.top - hr.top + r.height / 2,
        rx: r.width / 2 + 40,
        ry: r.height / 2 + 46,
      };
    }

    function resize() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(160, (w * h) / 9000));
      const make = (i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        r: 0.6 + Math.random() * 1.6,
        hue: i % 3 === 0 ? "b" : "a",
        phase: Math.random() * Math.PI * 2,
        orbit: 0.75 + Math.random() * 0.6,
      });
      // Keep existing particles so the field doesn't jump when the hero grows.
      particles = Array.from({ length: count }, (_, i) => particles[i] || make(i));
      measureTarget();
    }

    function step() {
      t += 1;
      energy +=
        ((mode === "thinking" || mode === "matching" ? 1 : 0) - energy) * 0.04;
      stream += ((mode === "matching" ? 1 : 0) - stream) * 0.05;
      if (t % 30 === 0) measureTarget();

      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        // Flow field drift
        const angle =
          Math.sin(p.x * 0.004 + t * 0.002) +
          Math.cos(p.y * 0.005 - t * 0.0015);
        let ax = Math.cos(angle * Math.PI) * 0.02;
        let ay = Math.sin(angle * Math.PI) * 0.02;

        // Orbit around the agent box while it thinks
        if (energy > 0.01) {
          p.phase += 0.008 * p.orbit * (1 + energy);
          const ox = target.x + Math.cos(p.phase) * target.rx * p.orbit;
          const oy = target.y + Math.sin(p.phase) * target.ry * p.orbit;
          ax += (ox - p.x) * 0.0016 * energy;
          ay += (oy - p.y) * 0.0016 * energy;
        }

        // Stream downward when the CV is being reorganised
        if (stream > 0.01) ay += 0.22 * stream;

        // Cursor repulsion
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const f = (1 - Math.sqrt(d2) / 130) * 0.35;
          ax += (dx / (Math.sqrt(d2) + 0.01)) * f;
          ay += (dy / (Math.sqrt(d2) + 0.01)) * f;
        }

        p.vx = (p.vx + ax) * 0.94;
        p.vy = (p.vy + ay) * 0.94;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        if (p.y < -10) p.y = h + 10;
      }

      // Synapses: link nearby particles, stronger while thinking
      const linkDist = 70 + energy * 40;
      const baseAlpha = 0.05 + energy * 0.22;
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = colors.a;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            ctx.globalAlpha = baseAlpha * (1 - Math.sqrt(d2) / linkDist);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        ctx.globalAlpha = 0.28 + energy * 0.4;
        ctx.fillStyle = colors[p.hue];
        ctx.beginPath();
        if (stream > 0.05) {
          // Motion-blurred streak
          ctx.ellipse(
            p.x,
            p.y,
            p.r,
            p.r + Math.abs(p.vy) * 2.2,
            0,
            0,
            Math.PI * 2,
          );
        } else {
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop() {
      if (visible && !document.hidden) step();
      raf = requestAnimationFrame(loop);
    }

    const onState = (e) => {
      mode = e.detail;
      measureTarget();
    };
    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      pointer = { x: -9999, y: -9999 };
    };
    const onTheme = () => {
      colors = readColors();
      if (reduce) step();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(hero);
    window.addEventListener("theme:change", onTheme);

    if (reduce) {
      step();
    } else {
      window.addEventListener("agent:state", onState);
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("theme:change", onTheme);
      window.removeEventListener("agent:state", onState);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-field" aria-hidden="true" />;
}
