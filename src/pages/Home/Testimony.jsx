import React, { useCallback, useEffect, useRef, useState } from "react";
import "./Testimony.css";
import ScrollBeam from "../ScrollBeam";

const testimonials = [
  {
    name: "Rohit Sharma",
    role: "Startup Founder",
    text: "They didn't just design-they gave us a whole new look. Logo to packaging, everything feels premium and polished. Our brand finally stands out. Perfect mix of art and strategy.",
    img: "/tech/rohit-sharma.webp",
  },
  {
    name: "Ananya Verma",
    role: "Product Manager",
    text: "Finding genuine leads was our biggest headache - until Indo Sparsh stepped in. They now supply bulk data to our telecaller team regularly. Fresh numbers, minimal junk, and good conversion. Our callers are actually hitting targets now.",
    img: "/tech/ananya-verma.webp",
  },
  {
    name: "Priya Singh",
    role: "Marketing Lead",
    text: "Our old logistics software was too rigid. They created a custom solution with basic automation that fits our workflow perfectly. Not just a quick fix-it's a perfect fit! Saved us time, money and daily headaches.",
    img: "/tech/priya-singh.webp",
  },
  {
    name: "Alex Morgan",
    role: "Tech Entrepreneur",
    text: "Honestly, Three months back, our leads were almost dead. Today, we can't keep up! Their marketing team knows their stuff-practical, result-driven and honest with limited budgets. They deliver what they promise.",
    img: "/tech/alex-morgan.webp",
  },
  {
    name: "Neha Kapoor",
    role: "Business Owner",
    text: "I recently needed a website and came across Indo Sparsh. They built a really solid website-responsive, fast and exactly matched our vision. The team patiently handled every small change we asked for. I highly recommend their services!",
    img: "/tech/neha-kapoor.webp",
  },
  {
    name: "Saurabh Jain",
    role: "Startup Mentor",
    text: "Three months back, zero leads. Now? Regular inquiries coming in. Their marketing team is down-to-earth, result-focused, and budget-conscious. No empty promises just like others - just results.  Highly recommended for startups looking for real ROI.",
    img: "/tech/saurabh-jain.webp",
  },
  {
    name: "Emily Watson",
    role: "Design Head",
    text: "I needed a website for my India operations and was nervous about working remotely. It's made it seamless. They understood my requirements perfectly, communicated clearly across time zones and delivered a clean, fast and professional site ahead of schedule. No miscommunication, no delays-just solid work. Highly recommended for anyone looking for reliable development partners with lower budget in India.",
    img: "/tech/emily-watson.webp",
  },
  {
    name: "Amit Patel",
    role: "Founder",
    text: "I came across their post in early 2024 and reached out about my struggling business. They didn’t just give reports-they gave a clear, actionable roadmap. Their strategies turned our loss into profit in 12 months. A true business dost in the digital world.",
    img: "/tech/amit-patel.webp",
  },
];

const AUTOPLAY_MS = 4500;
const SWIPE_THRESHOLD = 50; // px
const VISIBLE_RANGE = 2; // cards shown on each side of the active one
const pad = (n) => String(n).padStart(2, "0");

const HomeTestomanies = () => {
  const total = testimonials.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStartX = useRef(null);

  const next = useCallback(() => setActive((a) => (a + 1) % total), [total]);
  const prev = useCallback(
    () => setActive((a) => (a - 1 + total) % total),
    [total]
  );

  // Autoplay, paused while the pointer is over the stage
  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, next]);

  // Shortest signed distance from the active card, so the loop wraps seamlessly
  const offsetFor = (i) => {
    let d = i - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
  };

  const handlePointerDown = (e) => {
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (delta <= -SWIPE_THRESHOLD) next();
    else if (delta >= SWIPE_THRESHOLD) prev();
  };

  return (
    <>
      <section className="testimonials-section">
        <div className="testimonials-hero">
          <h1>
            What Our <span>Clients Say</span>
          </h1>
          <p>
            Trusted by startups, founders, and enterprises worldwide - here’s
            what they say about working with us.
          </p>
        </div>

        <div
          className="testimonials-stage"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            swipeStartX.current = null;
          }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {testimonials.map((t, i) => {
            const d = offsetFor(i);
            const abs = Math.abs(d);
            const isActive = d === 0;
            const isHidden = abs > VISIBLE_RANGE;

            return (
              <article
                key={t.name}
                className={[
                  "testimonial-card",
                  i % 2 === 0 ? "glow" : "",
                  isActive ? "is-active" : "",
                  isHidden ? "is-hidden" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  "--d": d,
                  "--abs": abs,
                  zIndex: total - abs,
                  opacity: isHidden ? 0 : 1 - abs * 0.25,
                }}
                onClick={() => setActive(i)}
                aria-hidden={!isActive}
              >
                <div className="testimonial-glow"></div>
                <span className="testimonial-index">no. {pad(i + 1)}</span>

                {/* avatar */}
                <div className="testimonial-avatar">
                  <img src={t.img} alt={t.name} />
                </div>

                {/* stars */}
                <div className="testimonial-stars">
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span className="half">★</span>
                </div>

                <p className="testimonial-text">{t.text}</p>
                <h3>{t.name}</h3>
                <span className="testimonial-role">{t.role}</span>
              </article>
            );
          })}
        </div>

        <div className="testimonials-controls">
          <button type="button" onClick={prev} aria-label="Previous testimonial">
            ‹
          </button>
          <span className="testimonials-counter">
            {pad(active + 1)} / {pad(total)}
          </span>
          <button type="button" onClick={next} aria-label="Next testimonial">
            ›
          </button>
        </div>
      </section>
      <ScrollBeam />
    </>
  );
};

export default HomeTestomanies;