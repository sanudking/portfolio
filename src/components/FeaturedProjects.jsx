import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import projectsData, { projectSlug } from "../data/projects";
import ProjectCard from "./ProjectCard";
import Inertial, { FocusInertial } from "./Inertial";
import "../styles/featured.css";

const FEATURED_TITLES = [
  "Distributed LLM Inference",
  "JobMatch",
  "Physics Simulator",
  "Portfolio Website",
];

const featuredProjects = FEATURED_TITLES.map((title) =>
  projectsData.find((project) => project.title === title)
).filter(Boolean);

function FeaturedProjects() {
  const trackRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(featuredProjects.length - 1, index));
    const slide = track.children[clamped];
    if (!slide) return;
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.scrollTo({
      left: Math.max(0, slide.offsetLeft - padLeft),
      behavior: "smooth",
    });
    setActiveIndex(clamped);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children);
    if (slides.length === 0) return;

    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    let closest = 0;
    let minDiff = Infinity;
    slides.forEach((slide, i) => {
      const diff = Math.abs(slide.offsetLeft - padLeft - track.scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closest = i;
      }
    });
    setActiveIndex(closest);
  };

  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 5) drag.moved = true;
    track.scrollLeft = drag.startScroll - dx;
  };

  const handlePointerEnd = () => {
    dragRef.current.active = false;
  };

  const handleClickCapture = (event) => {
    if (dragRef.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragRef.current.moved = false;
    }
  };

  return (
    <section id="featured-projects" className="section featured-section">
      <Inertial className="inertial-block" depth={0.8} lag={5}>
        <div className="section-head featured-head">
          <div>
            <span className="eyebrow">Artifacts</span>
            <h2 className="section-title">Featured projects</h2>
            <p className="section-sub">
              Four things I&apos;m proud of — swipe to explore, or view all on
              the projects page.
            </p>
          </div>

          <div className="featured-nav" aria-label="Featured projects controls">
            <button
              type="button"
              className="featured-nav-btn"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous project"
            >
              ‹
            </button>
            <button
              type="button"
              className="featured-nav-btn"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === featuredProjects.length - 1}
              aria-label="Next project"
            >
              ›
            </button>
          </div>
        </div>
      </Inertial>

      <div
        ref={trackRef}
        className="featured-grid"
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onClickCapture={handleClickCapture}
        role="region"
        aria-label="Featured projects carousel"
      >
        {featuredProjects.map((project) => (
          <FocusInertial
            key={project.id}
            className="featured-slide"
            depth={1}
            lag={9}
            tilt={1.2}
          >
            <ProjectCard
              project={project}
              compact
              href={`/projects#${projectSlug(project)}`}
            />
          </FocusInertial>
        ))}
      </div>

      <div className="featured-dots" role="tablist" aria-label="Choose project">
        {featuredProjects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            aria-label={`Show ${project.title}`}
            className={`featured-dot${activeIndex === index ? " is-active" : ""}`}
            onClick={() => scrollToIndex(index)}
          />
        ))}
      </div>

      <div className="featured-more">
        <Link className="btn btn-ghost btn-sm" to="/projects">
          See all projects <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

export default FeaturedProjects;
