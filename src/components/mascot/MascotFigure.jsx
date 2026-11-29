// The mascot: the CodeCoach logo come to life. The rounded violet→fuchsia square is its
// body, the "<" and ">" brackets are its arms, and it gets a face. Pure SVG + CSS so it
// stays crisp at any size and respects prefers-reduced-motion (see index.css).
//
// moods: idle | happy | thinking | concerned | celebrate | wave | sleepy | surprised | dizzy

import { useId } from 'react';

const EYES = {
  idle: 'open',
  wave: 'open',
  thinking: 'up',
  concerned: 'open',
  happy: 'arc',
  celebrate: 'arc',
  sleepy: 'closed',
  surprised: 'wide',
  dizzy: 'x',
};

const MOUTHS = {
  idle: 'M27 41 Q32 45 37 41',
  wave: 'M26 40 Q32 47 38 40',
  thinking: 'M29 42 L35 42',
  concerned: 'M27 44 Q32 40 37 44',
  happy: 'M25 39 Q32 49 39 39 Z',
  celebrate: 'M25 39 Q32 50 39 39 Z',
  sleepy: 'M29 42 Q32 44 35 42',
  surprised: 'M32 39.5 a3 3.6 0 1 0 0.01 0 Z',
  dizzy: 'M25 43 q2.3 -2.4 4.6 0 t4.6 0 t4.6 0',
};

export function MascotFigure({ mood = 'idle', size = 64, className = '', walking = false, title = 'Brackets, the CodeCoach mascot' }) {
  const id = useId().replace(/:/g, '');
  const eyes = EYES[mood] ?? 'open';
  const filledMouth = mood === 'happy' || mood === 'celebrate' || mood === 'surprised';

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`cc-mascot cc-mascot--${mood} ${walking ? 'cc-mascot--walking' : ''} overflow-visible ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#d946ef" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.3" cy="0.2" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft ground shadow */}
      <ellipse className="cc-mascot__shadow" cx="32" cy="61" rx="16" ry="2.5" fill="currentColor" opacity="0.15" />

      <g className="cc-mascot__body">
        {/* left arm "<" */}
        <path
          className="cc-mascot__arm-left"
          d="M8 24 L1 32 L8 40"
          fill="none"
          stroke={`url(#${id}-body)`}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* right arm ">" */}
        <path
          className="cc-mascot__arm-right"
          d="M56 24 L63 32 L56 40"
          fill="none"
          stroke={`url(#${id}-body)`}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect x="9" y="9" width="46" height="46" rx="13" fill={`url(#${id}-body)`} />
        <rect x="9" y="9" width="46" height="46" rx="13" fill={`url(#${id}-shine)`} />

        {/* antenna "/" — the slash of </> */}
        <g className="cc-mascot__antenna">
          <path d="M36 9 L40 2" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40.5" cy="2" r="2.6" fill="#f0abfc" />
        </g>

        {/* cheeks */}
        {(mood === 'happy' || mood === 'celebrate' || mood === 'wave') && (
          <>
            <ellipse cx="18" cy="38" rx="3.2" ry="2" fill="#fda4af" opacity="0.75" />
            <ellipse cx="46" cy="38" rx="3.2" ry="2" fill="#fda4af" opacity="0.75" />
          </>
        )}

        {/* eyebrows for concern */}
        {mood === 'concerned' && (
          <g stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <path d="M19 22 L26 24" />
            <path d="M45 22 L38 24" />
          </g>
        )}

        {/* eyes */}
        <g className="cc-mascot__eyes">
          {eyes === 'open' && (
            <>
              <ellipse cx="24" cy="31" rx="4.6" ry="5.4" fill="#fff" />
              <ellipse cx="40" cy="31" rx="4.6" ry="5.4" fill="#fff" />
              <circle className="cc-mascot__pupil" cx="25" cy="32" r="2.6" fill="#1e1b4b" />
              <circle className="cc-mascot__pupil" cx="41" cy="32" r="2.6" fill="#1e1b4b" />
              <circle cx="26" cy="30.6" r="0.9" fill="#fff" />
              <circle cx="42" cy="30.6" r="0.9" fill="#fff" />
            </>
          )}
          {eyes === 'wide' && (
            <>
              <ellipse cx="24" cy="30" rx="5.6" ry="6.4" fill="#fff" />
              <ellipse cx="40" cy="30" rx="5.6" ry="6.4" fill="#fff" />
              <circle className="cc-mascot__pupil" cx="24" cy="30" r="2" fill="#1e1b4b" />
              <circle className="cc-mascot__pupil" cx="40" cy="30" r="2" fill="#1e1b4b" />
            </>
          )}
          {eyes === 'x' && (
            <g stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
              <path d="M20.5 27.5 l7 7 M27.5 27.5 l-7 7" />
              <path d="M36.5 27.5 l7 7 M43.5 27.5 l-7 7" />
            </g>
          )}
          {eyes === 'up' && (
            <>
              <ellipse cx="24" cy="31" rx="4.6" ry="5.4" fill="#fff" />
              <ellipse cx="40" cy="31" rx="4.6" ry="5.4" fill="#fff" />
              <circle cx="26" cy="28.5" r="2.6" fill="#1e1b4b" />
              <circle cx="42" cy="28.5" r="2.6" fill="#1e1b4b" />
            </>
          )}
          {eyes === 'arc' && (
            <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
              <path d="M19.5 32 Q24 26 28.5 32" />
              <path d="M35.5 32 Q40 26 44.5 32" />
            </g>
          )}
          {eyes === 'closed' && (
            <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
              <path d="M19.5 31 Q24 34 28.5 31" />
              <path d="M35.5 31 Q40 34 44.5 31" />
            </g>
          )}
        </g>

        {/* mouth */}
        <path
          d={MOUTHS[mood] ?? MOUTHS.idle}
          fill={filledMouth ? '#4c0519' : 'none'}
          stroke={filledMouth ? 'none' : '#fff'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* thinking dots */}
        {mood === 'thinking' && (
          <g className="cc-mascot__dots" fill="#c4b5fd">
            <circle cx="50" cy="6" r="1.8" />
            <circle cx="55" cy="3" r="2.2" />
            <circle cx="61" cy="-1" r="2.6" />
          </g>
        )}
        {/* dizzy stars orbiting the antenna */}
        {mood === 'dizzy' && (
          <g className="cc-mascot__orbit" fill="#fbbf24">
            <circle cx="22" cy="4" r="2" />
            <circle cx="42" cy="4" r="2" />
            <circle cx="32" cy="0" r="1.6" />
          </g>
        )}
        {/* sleepy z */}
        {mood === 'sleepy' && (
          <text className="cc-mascot__dots" x="50" y="6" fontSize="10" fontWeight="700" fill="#c4b5fd" fontFamily="var(--font-sans)">
            z
          </text>
        )}
      </g>

      {/* celebration sparkles */}
      {mood === 'celebrate' && (
        <g className="cc-mascot__sparkles" fill="#fbbf24">
          <path d="M4 8 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5z" />
          <path d="M58 10 l1.2 2.4 2.4 1.2 -2.4 1.2 -1.2 2.4 -1.2 -2.4 -2.4 -1.2 2.4 -1.2z" />
          <circle cx="60" cy="46" r="1.6" />
          <circle cx="3" cy="48" r="1.3" />
        </g>
      )}
    </svg>
  );
}
