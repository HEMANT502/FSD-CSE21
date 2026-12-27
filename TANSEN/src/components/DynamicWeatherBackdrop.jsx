import { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';

function pseudoRandom(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export default function DynamicWeatherBackdrop() {
  const { effectiveTheme, reducedMotion } = useApp();

  const raindrops = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(pseudoRandom(i + 1) * 100).toFixed(2)}%`,
        delay: `${(pseudoRandom(i + 51) * 2.5).toFixed(2)}s`,
        duration: `${(0.85 + pseudoRandom(i + 101) * 0.7).toFixed(2)}s`,
        opacity: (0.28 + pseudoRandom(i + 201) * 0.5).toFixed(2),
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const size = 1.5 + pseudoRandom(i + 301) * 2.2;
        return {
          id: i,
          top: `${(pseudoRandom(i + 401) * 70).toFixed(2)}%`,
          left: `${(pseudoRandom(i + 501) * 100).toFixed(2)}%`,
          size: `${size.toFixed(1)}px`,
          duration: `${(2.8 + pseudoRandom(i + 601) * 4).toFixed(2)}s`,
          delay: `${(pseudoRandom(i + 701) * 3).toFixed(2)}s`,
        };
      }),
    []
  );

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const size = 2.5 + pseudoRandom(i + 801) * 4;
        return {
          id: i,
          left: `${(pseudoRandom(i + 901) * 100).toFixed(2)}%`,
          size: `${size.toFixed(1)}px`,
          duration: `${(6 + pseudoRandom(i + 1001) * 7).toFixed(2)}s`,
          delay: `${(pseudoRandom(i + 1101) * 6).toFixed(2)}s`,
        };
      }),
    []
  );

  return (
    <div className="weather-backdrop" aria-hidden="true">
      {!reducedMotion && (effectiveTheme === 'rainy' || effectiveTheme === 'thunderstorm') && (
        <div className="rain-layer">
          {raindrops.map((d) => (
            <span
              key={d.id}
              className="rain-drop"
              style={{
                left: d.left,
                animationDelay: d.delay,
                animationDuration: d.duration,
                opacity: d.opacity,
              }}
            />
          ))}
        </div>
      )}

      {!reducedMotion && effectiveTheme === 'thunderstorm' && <div className="lightning-flash" />}

      {effectiveTheme === 'sunny' && <div className="sun-orb" />}

      {effectiveTheme === 'clear_night' && (
        <>
          <div className="moon-glow" />
          {stars.map((s) => (
            <span
              key={s.id}
              className="star-dot"
              style={{
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                animationDuration: s.duration,
                animationDelay: s.delay,
              }}
            />
          ))}
        </>
      )}

      {!reducedMotion && effectiveTheme === 'cloudy' && (
        <>
          <div
            className="cloud-band"
            style={{ top: '8%', left: '-10%', width: '65vw', height: '180px', animationDuration: '28s' }}
          />
          <div
            className="cloud-band"
            style={{ top: '26%', right: '-15%', width: '58vw', height: '210px', animationDuration: '36s', animationDirection: 'reverse' }}
          />
        </>
      )}

      {!reducedMotion && effectiveTheme === 'cold' && (
        <>
          {snowflakes.map((f) => (
            <span
              key={f.id}
              className="snow-flake"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                animationDuration: f.duration,
                animationDelay: f.delay,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
