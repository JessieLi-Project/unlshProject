import { useEffect, useRef } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';

const EASE_LUXE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

const C = {
  dark900:          '#1A1A1A',
  offWhite:         '#F5F5F0',
  muted:            '#E8E8E2',
  green:            '#D9CFBB',
  greenHover:       '#c4b9a4',
  textOnLight:      '#1A1A1A',
  textOnLightMuted: '#4A4A42',
  textOnLightFaint: 'rgba(26,26,26,0.45)',
  borderLight:      'rgba(26,26,26,0.10)',
};

const GOOGLE_CALENDAR_URL = 'https://calendar.app.google/SaySzmkCQBSSPptc9';
const ASSESSMENT_URL = 'https://www.careeralignmentlab.com/unlsh';

function useReveal(ref: React.RefObject<Element | null>, threshold = 0.08) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('is-visible'); obs.disconnect(); } },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, threshold]);
}

export default function LetsGetItStartedPage() {
  const headlineRef = useRef<HTMLDivElement>(null);
  const bodyRef     = useRef<HTMLDivElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);

  useReveal(headlineRef as React.RefObject<Element>, 0.01);
  useReveal(bodyRef as React.RefObject<Element>, 0.05);
  useReveal(ctaRef as React.RefObject<Element>, 0.05);

  useEffect(() => {
    const trigger = () => {
      const items: [React.RefObject<HTMLDivElement | null>, number][] = [
        [headlineRef, 0],
        [bodyRef,     180],
        [ctaRef,      360],
      ];
      items.forEach(([r, ms]) => {
        if (r.current) setTimeout(() => r.current?.classList.add('is-visible'), ms);
      });
    };

    const el = headlineRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        const raf = requestAnimationFrame(trigger);
        return () => cancelAnimationFrame(raf);
      }
    }

    const fallback = setTimeout(trigger, 800);
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { clearTimeout(fallback); trigger(); obs.disconnect(); }
    }, { threshold: 0.01 });
    if (headlineRef.current) obs.observe(headlineRef.current);
    return () => { obs.disconnect(); clearTimeout(fallback); };
  }, []);

  return (
    <>
      <Helmet>
        <title>Let's Get It Started — Unlsh</title>
        <meta
          name="description"
          content="Before joining Unlsh, complete our Career Alignment Assessment and schedule a call with our team. We'll map the most aligned roadmap for your next chapter." />
        <link rel="canonical" href="https://unlsh.com/lets-get-it-started" />
      </Helmet>

      <style>{`
        .lgi-headline-reveal {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 700ms ${EASE_LUXE}, transform 700ms ${EASE_LUXE};
        }
        .lgi-headline-reveal.is-visible { opacity: 1; transform: translateY(0); }

        .lgi-body-reveal {
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 700ms ${EASE_LUXE} 180ms, transform 700ms ${EASE_LUXE} 180ms;
        }
        .lgi-body-reveal.is-visible { opacity: 1; transform: translateY(0); }

        .lgi-cta-reveal {
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 700ms ${EASE_LUXE} 360ms, transform 700ms ${EASE_LUXE} 360ms;
        }
        .lgi-cta-reveal.is-visible { opacity: 1; transform: translateY(0); }

        .lgi-eyebrow-rule {
          display: block;
          width: 40px;
          height: 1px;
          background-color: ${C.green};
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 500ms ${EASE_LUXE} 100ms;
        }
        .lgi-headline-reveal.is-visible .lgi-eyebrow-rule { transform: scaleX(1); }

        .btn-primary-green {
          display: inline-block;
          background-color: ${C.green};
          color: #000;
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 14px 40px;
          border-radius: 2px;
          text-decoration: none;
          line-height: 1;
          white-space: nowrap;
          transition: background-color 300ms ${EASE_LUXE};
        }
        .btn-primary-green:hover { background-color: ${C.greenHover}; }
        .btn-primary-green:focus-visible { outline: 2px solid ${C.green}; outline-offset: 3px; }

        .btn-outline-dark {
          display: inline-block;
          background-color: transparent;
          color: ${C.textOnLight};
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 13px 40px;
          border: 1px solid ${C.textOnLight};
          border-radius: 2px;
          text-decoration: none;
          line-height: 1;
          white-space: nowrap;
          transition: background-color 300ms ${EASE_LUXE}, color 300ms ${EASE_LUXE};
        }
        .btn-outline-dark:hover { background-color: ${C.textOnLight}; color: ${C.offWhite}; }
        .btn-outline-dark:focus-visible { outline: 2px solid ${C.textOnLight}; outline-offset: 3px; }

        .lgi-cta-row {
          display: flex;
          align-items: center;
          gap: clamp(20px, 4vw, 48px);
          flex-wrap: wrap;
        }

        .lgi-or-divider {
          font-family: var(--font-sans);
          font-size: 11px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          color: ${C.textOnLightFaint};
          flex-shrink: 0;
        }

        @media (max-width: 600px) {
          .lgi-cta-row { flex-direction: column; align-items: flex-start; gap: 20px; }
          .lgi-or-divider { align-self: center; }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <main
        style={{
          backgroundColor: C.offWhite,
          minHeight: '100svh',
          padding: 'clamp(100px, 14vw, 180px) clamp(24px, 5vw, 80px) clamp(80px, 10vw, 140px)',
        }}
        aria-labelledby="lgi-heading">

        <div style={{ maxWidth: '720px' }}>

          {/* Eyebrow + headline */}
          <div ref={headlineRef} className="lgi-headline-reveal" style={{ marginBottom: 'clamp(36px, 5vw, 64px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: 'clamp(24px, 3.5vw, 36px)' }}>
              <span className="lgi-eyebrow-rule" aria-hidden="true" />
              <span style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 500,
                textTransform: 'uppercase' as const,
                letterSpacing: '0.14em',
                color: C.textOnLightFaint,
              }}>
                Let&apos;s Get It Started
              </span>
            </div>

            <h1
              id="lgi-heading"
              style={{
                fontFamily: "Futura, 'Trebuchet MS', sans-serif",
                "--font-heading": "Futura, 'Trebuchet MS', sans-serif",
                fontWeight: 400,
                fontSize: 'clamp(36px, 5.5vw, 56px)',
                lineHeight: 1.06,
                letterSpacing: '0.01em',
                color: C.textOnLight,
              } as React.CSSProperties}>
              Let&apos;s Understand Where You Are Before We Map What&apos;s Next
            </h1>
          </div>

          {/* Body copy */}
          <div ref={bodyRef} className="lgi-body-reveal" style={{ marginBottom: 'clamp(48px, 7vw, 80px)' }}>
            <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 'clamp(18px, 2.5vw, 24px)' }}>
              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(15px, 1.8vw, 18px)',
                fontWeight: 400,
                lineHeight: 1.8,
                color: C.textOnLightMuted,
                letterSpacing: '0.01em',
              }}>
                At UNLSH, we believe meaningful transformation starts with clarity.
              </p>

              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(15px, 1.8vw, 18px)',
                fontWeight: 400,
                lineHeight: 1.8,
                color: C.textOnLightMuted,
                letterSpacing: '0.01em',
              }}>
                Before joining us, we&apos;d love to understand where you currently stand in your career
                path, what you&apos;re navigating, and what kind of support will best serve your next chapter.
              </p>

              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(15px, 1.8vw, 18px)',
                fontWeight: 400,
                lineHeight: 1.8,
                color: C.textOnLightMuted,
                letterSpacing: '0.01em',
              }}>
                We invite you to begin by completing our Career Alignment Assessment and scheduling
                a call with our team.
              </p>

              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(15px, 1.8vw, 18px)',
                fontWeight: 400,
                lineHeight: 1.8,
                color: C.textOnLightMuted,
                letterSpacing: '0.01em',
              }}>
                This helps us ensure that, before bringing you on board, we can offer the most
                aligned roadmap to support you in unlocking what&apos;s next.
              </p>
            </div>
          </div>

          {/* CTA row: assessment (left) | OR (centre) | book the call (right) */}
          <div ref={ctaRef} className="lgi-cta-reveal lgi-cta-row">
            <a
              href={ASSESSMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-green">
              Take Your Career Alignment Assessment
            </a>

            <span className="lgi-or-divider" aria-hidden="true">or</span>

            <a
              href={GOOGLE_CALENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-dark">
              Book the Call
            </a>
          </div>

        </div>
      </main>
    </>
  );
}
