import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WebServe.css";
import ScrollBeam from "../ScrollBeam";

const tags = [
  "Business Profile Creation",
  "Web Development",
  "App Development",
  "Digital Marketing",
  "Social Media Management",
  "UI/UX Design",
  "Graphics Design",
  "Branding & Marketing",
  "Row Calling Data",
  "Content Creation, Editing & Managing",
  "Business Consultancy",
];

/* ---------- Constellation settings ---------- */

// RGB triplets for nodes and their connecting lines
const NODE_COLORS = ["34, 211, 238", "168, 85, 247", "236, 72, 153"];
const LINK_DISTANCE = 150; // px between nodes before they connect
const CURSOR_RADIUS = 200; // px around the cursor that pulls nodes in

const WebServe = () => {
  const [activeTagIndex, setActiveTagIndex] = useState(0);
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  // Rotate the service pills (skipped for reduced motion)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const intervalId = window.setInterval(() => {
      setActiveTagIndex((previous) => (previous + 1) % tags.length);
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, []);

  // Constellation network: drifting nodes, live connections, cursor magnet
  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let nodes = [];
    let frameId = 0;
    let running = false;
    const pointer = { x: 0, y: 0, active: false };

    const buildNodes = () => {
      const density = width < 600 ? 20000 : 13000;
      const count = Math.min(
        110,
        Math.max(18, Math.floor((width * height) / density))
      );

      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: 1 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        color: NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)],
      }));
    };

    const update = () => {
      for (const n of nodes) {
        // Cursor magnet: nudge nodes toward the pointer by position,
        // so the pull doesn't build up speed after the cursor leaves
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < CURSOR_RADIUS) {
            const pull = Math.min((1 - dist / CURSOR_RADIUS) * 0.9, dist);
            n.x += (dx / dist) * pull;
            n.y += (dy / dist) * pull;
          }
        }

        n.x += n.vx;
        n.y += n.vy;

        // Bounce off the edges
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.min(Math.max(n.x, 0), width);
        n.y = Math.min(Math.max(n.y, 0), height);
      }
    };

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Cursor spotlight
      if (pointer.active) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          CURSOR_RADIUS * 1.4
        );
        glow.addColorStop(0, "rgba(34, 211, 238, 0.16)");
        glow.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.lineWidth = 1;

      // Lines between nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(${a.color}, ${
              (1 - dist / LINK_DISTANCE) * 0.3
            })`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Lines from the cursor to the nodes it is pulling
      if (pointer.active) {
        for (const n of nodes) {
          const dist = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (dist < CURSOR_RADIUS) {
            ctx.strokeStyle = `rgba(${n.color}, ${
              (1 - dist / CURSOR_RADIUS) * 0.7
            })`;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      // Nodes with a soft pulsing glow
      for (const n of nodes) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.0015 + n.phase);

        ctx.fillStyle = `rgba(${n.color}, ${0.12 + pulse * 0.12})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${n.color}, ${0.6 + pulse * 0.4})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const newWidth = hero.clientWidth;
      const newHeight = hero.clientHeight;
      if (!newWidth || !newHeight) return;

      const widthChanged = newWidth !== width;
      width = newWidth;
      height = newHeight;

      // Sharp rendering on high-DPI screens (capped for performance)
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rebuild only when the width changes, so mobile address-bar
      // height changes don't reshuffle the network
      if (widthChanged || nodes.length === 0) buildNodes();
      if (reduceMotion) render(0);
    };

    const loop = (time) => {
      update();
      render(time);
      frameId = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      frameId = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frameId);
    };

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    if (!reduceMotion) {
      hero.addEventListener("pointermove", handlePointerMove);
      hero.addEventListener("pointerleave", handlePointerLeave);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(hero);

    // Pause the animation when the hero is scrolled out of view
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    visibilityObserver.observe(hero);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      if (!reduceMotion) {
        hero.removeEventListener("pointermove", handlePointerMove);
        hero.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, []);

  return (
    <>
      <section className="home-hero" ref={heroRef}>
        {/* Animated background: decorative only */}
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-base" />
          <canvas ref={canvasRef} className="hero-canvas" />
          <div className="hero-vignette" />
        </div>

        <div className="home-container">
          <h1 className="hero-title">
            <span className="title-line">Empowering</span>
            <br />
            <span className="title-highlight">Your Digital Journey</span>
          </h1>

          <p className="hero-bio">
            We Build, Promote &amp; Grow Your Business Online with Result-Driven
            Digital Solutions.
          </p>

          <div className="pill-group">
            {tags.map((tag, index) => (
              <span
                key={tag}
                className={`pill ${index === activeTagIndex ? "pill--active" : ""}`}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="hero-bottom-row">
            <div className="home-buttons">
              <button
                className="main-btn-primary"
                onClick={() => navigate("/services")}
              >
                Get Started
              </button>

              <button
                className="btn-secondary"
                onClick={() => navigate("/portfolio")}
              >
                View Portfolio
              </button>
            </div>
          </div>
        </div>
      </section>

      <ScrollBeam />
    </>
  );
};

export default WebServe;