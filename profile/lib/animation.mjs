/**
 * Self-contained CSS Keyframes animation system for SVG cards.
 * Implements the 10-14s cycle: Build -> Hold -> Clear -> Rebuild
 * with static fallback and prefers-reduced-motion support.
 */

export function buildAnimationStyles(config, extraCss = '') {
  const cycle = config?.animation?.cycleDurationSec ?? 12;
  const buildEnd = config?.animation?.buildEndPct ?? 22;
  const holdEnd = config?.animation?.holdEndPct ?? 82;
  const clearEnd = config?.animation?.clearEndPct ?? 92;

  return `
    @keyframes ccReveal {
      0%, 100% { opacity: 0.08; transform: scale(0.86); }
      ${buildEnd}% { opacity: 1; transform: scale(1); }
      ${holdEnd}% { opacity: 1; transform: scale(1); }
      ${clearEnd}% { opacity: 0.08; transform: scale(0.86); }
    }

    @keyframes ccFadeIn {
      0%, 100% { opacity: 0; transform: translateY(4px); }
      ${buildEnd}% { opacity: 1; transform: translateY(0); }
      ${holdEnd}% { opacity: 1; transform: translateY(0); }
      ${clearEnd}% { opacity: 0; transform: translateY(-2px); }
    }

    @keyframes ccNoiseFade {
      0% { opacity: 0.55; }
      ${Math.max(4, buildEnd - 6)}% { opacity: 0.45; }
      ${buildEnd}% { opacity: 0; }
      ${holdEnd}% { opacity: 0; }
      ${clearEnd}% { opacity: 0.45; }
      100% { opacity: 0.55; }
    }

    @keyframes ccSweep {
      0% { transform: translateX(-180px); opacity: 0; }
      12% { opacity: 0.32; }
      35% { transform: translateX(1320px); opacity: 0; }
      100% { transform: translateX(1320px); opacity: 0; }
    }

    @keyframes ccPulse {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 1; }
    }

    .px-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccReveal ${cycle}s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }

    .px-noise {
      animation: ccNoiseFade ${cycle}s ease-in-out infinite both;
    }

    .anim-line {
      animation: ccFadeIn ${cycle}s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
    }

    .anim-sweep {
      animation: ccSweep ${cycle}s ease-in-out infinite;
    }

    .anim-pulse {
      animation: ccPulse 2.4s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .px-sq, .anim-line, .anim-pulse {
        animation: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
      .px-noise, .anim-sweep {
        animation: none !important;
        opacity: 0 !important;
      }
    }

    ${extraCss}
  `.trim();
}
