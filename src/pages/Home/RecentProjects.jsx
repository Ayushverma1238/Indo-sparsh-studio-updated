import React, { useCallback, useEffect, useRef, useState } from "react";
import "./RecentProject.css";
import ScrollBeam from "../ScrollBeam";

const projects = [
  {
    title: "Hola 9",
    date: "Feb 2025",
    tag: "Website",
    image: "/tech/project1.jpeg",
    link: "https://hola9.com",
  },
  {
    title: "Laser Eye Institute",
    date: "Jul 2023",
    tag: "Website",
    image: "/tech/project3.jpeg",
    link: "https://www.lasereyeinstitute.com/",
  },
  {
    title: "I Smart Business Solutions",
    date: "Jan 2024",
    tag: "Website",
    image: "/tech/project4.jpeg",
    link: "https://ibspl.com/",
  },
  {
    title: "Co-Branding & Advertising Rights",
    date: "March 2026",
    tag: "Presentation",
    image:
      "https://res.cloudinary.com/ob3nb2li/image/upload/v1791719620/Viranch_Metro_Advertising_Proposal.png",
    link: "https://drive.google.com/file/d/1bLglWQo3iIkuuOs_aaK6cwQEmcu5jjKD/view",
  },
];

const AUTOPLAY_MS = 4500;
const SWIPE_THRESHOLD = 50; // px
const VISIBLE_RANGE = 2; // cards shown on each side of the active one

const RecentProjects = () => {
  const total = projects.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStartX = useRef(null);
  const dragged = useRef(false); // true after a swipe, so the click that follows is ignored

  const next = useCallback(() => setActive((a) => (a + 1) % total), [total]);
  const prev = useCallback(
    () => setActive((a) => (a - 1 + total) % total),
    [total]
  );

  // Autoplay, paused while the mouse is over the carousel
  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, next]);

  // Shortest signed distance from the active card, so the loop wraps cleanly
  const offsetFor = (i) => {
    let d = i - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const handlePointerDown = (e) => {
    swipeStartX.current = e.clientX;
    dragged.current = false;
  };

  const handlePointerUp = (e) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) >= SWIPE_THRESHOLD) {
      dragged.current = true;
      if (delta < 0) next();
      else prev();
    }
  };

  return (
    <>
      <section className="recent-projects-section" id="recent-project">
        <div className="recent-hero">
          <h1>
            Our <span>Recent Projects</span>
          </h1>
          <p>Latest work moving forward with innovation and performance.</p>
        </div>

        <div
          className="projects-stage"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Recent projects"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            swipeStartX.current = null;
          }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {projects.map((p, i) => {
            const d = offsetFor(i);
            const abs = Math.abs(d);
            const isActive = d === 0;
            const isHidden = abs > VISIBLE_RANGE;

            return (
              <article
                key={p.title}
                className={[
                  "project-card-home",
                  isActive ? "is-active" : "",
                  isHidden ? "is-hidden" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  "--d": d,
                  "--abs": abs,
                  zIndex: total - abs,
                  opacity: isHidden ? 0 : 1 - abs * 0.2,
                }}
                onClick={() => {
                  if (!dragged.current) setActive(i);
                }}
              >
                <div
                  className="project-img"
                  style={{ backgroundImage: `url(${p.image})` }}
                ></div>
                <h3>{p.title}</h3>
                <span className="project-date">{p.date}</span>
                <button
                  type="button"
                  className="project-card-btn"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    // Only the front card opens its link; a side card just comes forward
                    if (!isActive || dragged.current) return;
                    window.open(p.link, "_blank", "noopener,noreferrer");
                  }}
                >
                  {p.tag}
                </button>
              </article>
            );
          })}
        </div>

        <div className="projects-controls">
          <button
            type="button"
            className="projects-arrow"
            onClick={prev}
            aria-label="Previous project"
          >
            ‹
          </button>

          <div className="projects-dots">
            {projects.map((p, i) => (
              <button
                key={p.title}
                type="button"
                className={`projects-dot${i === active ? " is-on" : ""}`}
                onClick={() => setActive(i)}
                aria-label={`Show ${p.title}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="projects-arrow"
            onClick={next}
            aria-label="Next project"
          >
            ›
          </button>
        </div>
      </section>
      <ScrollBeam />
    </>
  );
};

export default RecentProjects;