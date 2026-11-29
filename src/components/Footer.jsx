import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import "../styles/footer.css";

const EMAIL = "sanudking@gmail.com";
const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#";
const SCRAMBLE_DURATION_MS = 150;

const socials = [
  {
    label: "GitHub",
    href: "https://github.com/sanudking",
    icon: "/images/github.png",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sudhanshu-kumar-9ba993239/",
    icon: "/images/linkedin.png",
  },
  {
    label: "X",
    href: "https://x.com/sanudking2",
    icon: "/images/x.png",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sudhanshu._.01/",
    icon: "/images/instagram.png",
  },
];

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/#experience", label: "Experience", hash: true },
  { to: "/projects", label: "Projects" },
  { to: "/#skills", label: "Skills", hash: true },
  { to: "/#education", label: "Education", hash: true },
  { to: "/#achievements", label: "Achievements", hash: true },
  { to: "/#github", label: "GitHub", hash: true },
  { to: "/#reading", label: "Reading", hash: true },
  { to: "/writing", label: "Writing" },
  { to: "/contact", label: "Contact" },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function impulseBody(body, vxRange, vyBase, vyRange, rotRange) {
  body.vx = (Math.random() - 0.5) * vxRange;
  body.vy = -(vyBase + Math.random() * vyRange);
  body.vRot = (Math.random() - 0.5) * rotRange;
}

function ScrambleText({ text, reducedMotion }) {
  const [display, setDisplay] = useState(null);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startScramble = () => {
    if (reducedMotion) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / SCRAMBLE_DURATION_MS);
      const lockedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " " || i < lockedCount) {
          next += text[i];
        } else {
          next +=
            SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setDisplay(null);
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  return (
    <span onMouseEnter={startScramble} onFocus={startScramble}>
      {display ?? text}
    </span>
  );
}

function Footer() {
  const footerRef = useRef(null);
  const pillElsRef = useRef([]);
  const bodiesRef = useRef([]);
  const physicsRafRef = useRef(0);
  const copyTimerRef = useRef(0);

  const reducedMotion = usePrefersReducedMotion();
  const [copied, setCopied] = useState(false);
  const [broken, setBroken] = useState(false);

  const physicsItems = useMemo(
    () => [
      ...navLinks.map((item) => ({ label: item.label, kind: "nav" })),
      ...socials.map((item) => ({ label: item.label, kind: "social" })),
    ],
    []
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (physicsRafRef.current) window.cancelAnimationFrame(physicsRafRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const input = document.createElement("textarea");
      input.value = EMAIL;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }

    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const spawnBodies = useCallback(() => {
    const container = footerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    bodiesRef.current = physicsItems.map((_, index) => {
      const el = pillElsRef.current[index];
      const pillW = el ? el.offsetWidth : 96;
      const pillH = el ? el.offsetHeight : 32;
      const cols = 4;
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = Math.min(
        Math.max(12, ((col + 0.5) / cols) * width - pillW / 2),
        Math.max(12, width - pillW - 12)
      );
      const y = Math.min(20 + row * 44, Math.max(12, height - pillH - 12));

      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 7,
        vy: -2 - Math.random() * 4,
        rot: (Math.random() - 0.5) * 18,
        vRot: (Math.random() - 0.5) * 6,
        w: pillW,
        h: pillH,
      };
    });
  }, [physicsItems]);

  useEffect(() => {
    if (!broken || reducedMotion) {
      if (physicsRafRef.current) {
        window.cancelAnimationFrame(physicsRafRef.current);
        physicsRafRef.current = 0;
      }
      return;
    }

    spawnBodies();
    let lastTime = performance.now();

    const step = (now) => {
      const container = footerRef.current;
      if (!container) return;

      const dtScale = Math.min(2, (now - lastTime) / 16.667);
      lastTime = now;

      const maxW = container.clientWidth;
      const maxH = container.clientHeight;
      const bodies = bodiesRef.current;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = pillElsRef.current[i];
        if (!el) continue;

        b.w = el.offsetWidth;
        b.h = el.offsetHeight;

        b.vy += 0.48 * dtScale;
        b.x += b.vx * dtScale;
        b.y += b.vy * dtScale;
        b.rot += b.vRot * dtScale;

        // Floor bounce
        if (b.y + b.h >= maxH) {
          b.y = maxH - b.h;
          b.vy = -Math.abs(b.vy) * 0.56;
          if (Math.abs(b.vy) < 0.8) b.vy = 0;
          b.vx *= 0.94;
          b.vRot *= 0.9;
        }
        // Ceiling bounce
        if (b.y <= 0) {
          b.y = 0;
          b.vy = Math.abs(b.vy) * 0.65;
        }
        // Wall bounces
        if (b.x <= 0) {
          b.x = 0;
          b.vx = Math.abs(b.vx) * 0.72;
          b.vRot = -b.vRot * 0.8;
        } else if (b.x + b.w >= maxW) {
          b.x = maxW - b.w;
          b.vx = -Math.abs(b.vx) * 0.72;
          b.vRot = -b.vRot * 0.8;
        }

        b.vx *= 0.995;
        b.vRot *= 0.99;

        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.rot.toFixed(1)}deg)`;
      }

      physicsRafRef.current = window.requestAnimationFrame(step);
    };

    physicsRafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (physicsRafRef.current) {
        window.cancelAnimationFrame(physicsRafRef.current);
        physicsRafRef.current = 0;
      }
    };
  }, [broken, reducedMotion, spawnBodies]);

  const handleShake = useCallback(() => {
    for (const b of bodiesRef.current) {
      impulseBody(b, 14, 8, 7, 14);
    }
  }, []);

  const handlePillLaunch = useCallback((index) => {
    const b = bodiesRef.current[index];
    if (b) impulseBody(b, 12, 9, 6, 16);
  }, []);

  return (
    <>
      <footer ref={footerRef} className="footer-curtain">
        <div className={`footer-bento${broken ? " is-broken" : ""}`}>
          {/* Cell 1 — Expanded Status, CTA, Quote & Copy Email */}
          <div className="footer-cell footer-cell-intro">
            <div className="footer-status">
              <span className="footer-status-dot" aria-hidden="true" />
              <span>OPEN TO INTERNSHIPS &amp; FREELANCE</span>
            </div>

            <div className="footer-cta-copy">
              <h3 className="footer-cta-title">Let&apos;s build something together</h3>
              <p className="footer-cta-desc">
                I&apos;m open to internships, freelance work and side projects. If you
                have an idea, I&apos;d love to hear about it.
              </p>
            </div>

            <div className="footer-cta-actions">
              <Link to="/contact" className="footer-cta-primary">
                Get in touch
              </Link>
              <Link to="/projects" className="footer-mono-btn">
                Browse projects
              </Link>
              <button
                type="button"
                className={`footer-copy-btn${copied ? " is-copied" : ""}`}
                onClick={handleCopyEmail}
              >
                {copied ? "✓ Copied to clipboard" : `Copy Email · ${EMAIL}`}
              </button>
            </div>

            <blockquote className="footer-quote-block">
              “You can’t connect the dots looking forward; you can only connect
              them looking backwards. So you have to trust that the dots will
              somehow connect in your future.”
              <cite className="footer-quote-cite">— Steve Jobs</cite>
            </blockquote>
          </div>

          {/* Cell 2 — Navigation */}
          <div className="footer-cell footer-cell-nav">
            <span className="footer-col-label">Navigation</span>
            <nav className="footer-nav-grid" aria-label="Footer navigation">
              {navLinks.map((link) =>
                link.hash ? (
                  <HashLink
                    key={link.to}
                    smooth
                    to={link.to}
                    className="footer-nav-link"
                  >
                    <ScrambleText
                      text={link.label}
                      reducedMotion={reducedMotion}
                    />
                  </HashLink>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="footer-nav-link"
                  >
                    <ScrambleText
                      text={link.label}
                      reducedMotion={reducedMotion}
                    />
                  </Link>
                )
              )}
            </nav>
          </div>

          {/* Cell 3 — Elsewhere / Socials */}
          <div className="footer-cell footer-cell-social">
            <span className="footer-col-label">Elsewhere</span>
            <div className="footer-social-list">
              {socials.map((social) => (
                <a
                  key={social.label}
                  className="footer-social-row"
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="footer-social-left">
                    <img src={social.icon} alt="" loading="lazy" />
                    <ScrambleText
                      text={social.label}
                      reducedMotion={reducedMotion}
                    />
                  </span>
                  <span className="footer-social-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Utility Bar */}
        <div className="footer-utility">
          <p className="footer-built">Built with ❤️ by Sudhanshu</p>
          {!reducedMotion && (
            <div className="footer-utility-actions">
              {broken ? (
                <>
                  <button
                    type="button"
                    className="footer-mono-btn"
                    onClick={handleShake}
                  >
                    ✦ Shake
                  </button>
                  <button
                    type="button"
                    className="footer-mono-btn"
                    onClick={() => setBroken(false)}
                  >
                    ↺ Reset
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="footer-mono-btn"
                  onClick={() => setBroken(true)}
                >
                  ⚡ Break Footer
                </button>
              )}
            </div>
          )}
        </div>

        {/* Edge-to-Edge Wordmark */}
        <div className="footer-wordmark" aria-hidden="true">
          SUDHANSHU.DEV
        </div>

        {/* Gravity Physics Pills */}
        {broken && !reducedMotion && (
          <div className="footer-physics-layer" aria-label="Interactive footer pills">
            {physicsItems.map((item, index) => (
              <button
                key={item.label}
                ref={(el) => {
                  pillElsRef.current[index] = el;
                }}
                type="button"
                className="footer-pill"
                onClick={() => handlePillLaunch(index)}
                title="Tap to launch"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </footer>

      <div role="status" aria-live="polite">
        {copied && (
          <div className="footer-toast">✓ Copied {EMAIL} to clipboard</div>
        )}
      </div>
    </>
  );
}

export default Footer;
