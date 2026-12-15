/**
 * Self-contained one-shot CSS Keyframes animation system for SVG cards.
 * Principle: ENTER ONCE, STAY VISIBLE.
 * - All entrances run once (1 forwards) and settle permanently.
 * - Only subtle ambient crimson glow breathing is allowed to loop, never hiding or moving content.
 * - Includes prefers-reduced-motion static fallback.
 */

export function buildAnimationStyles(_config, extraCss = '') {
  return `
    @keyframes ccBgInit {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }

    @keyframes ccBorderInit {
      0% { opacity: 0; stroke-dashoffset: 60; }
      100% { opacity: 1; stroke-dashoffset: 0; }
    }

    @keyframes ccSectionEnter {
      0% {
        opacity: 0;
        transform: translateY(8px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes ccBlurSilhouette {
      0% {
        opacity: 0;
        transform: scale(0.8);
        filter: blur(4px);
      }
      45% {
        opacity: 0.85;
        transform: scale(1.04);
        filter: blur(3px);
      }
      100% {
        opacity: 0;
        transform: scale(1);
        filter: blur(0.5px);
      }
    }

    @keyframes ccCharReveal {
      0% {
        opacity: 0;
        transform: scale(0.88);
        filter: blur(3px);
      }
      65% {
        opacity: 1;
        transform: scale(1.02);
        filter: blur(0.4px);
      }
      100% {
        opacity: 1;
        transform: scale(1);
        filter: blur(0px);
      }
    }

    @keyframes ccNameGlowBrief {
      0% {
        filter: drop-shadow(0 0 0px rgba(225, 29, 72, 0));
      }
      55% {
        filter: drop-shadow(0 0 7px rgba(225, 29, 72, 0.5));
      }
      100% {
        filter: drop-shadow(0 0 2px rgba(225, 29, 72, 0.22));
      }
    }

    @keyframes ccAmbientBreath {
      0%, 100% {
        filter: drop-shadow(0 0 1.5px rgba(225, 29, 72, 0.18));
      }
      50% {
        filter: drop-shadow(0 0 4px rgba(225, 29, 72, 0.34));
      }
    }

    @keyframes ccReveal {
      0% {
        opacity: 0;
        transform: scale(0.84);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes ccFadeIn {
      0% {
        opacity: 0;
        transform: translateY(5px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes ccLineDraw {
      0% {
        opacity: 0;
        transform: scaleX(0);
      }
      100% {
        opacity: 1;
        transform: scaleX(1);
      }
    }

    @keyframes ccLayerRise {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes ccSweepOnce {
      0% {
        transform: translateX(-180px);
        opacity: 0;
      }
      25% {
        opacity: 0.22;
      }
      100% {
        transform: translateX(1320px);
        opacity: 0;
      }
    }

    .bg-init {
      opacity: 0;
      animation: ccBgInit 0.65s ease-out 0s 1 forwards;
    }

    .border-init {
      opacity: 0;
      animation: ccBorderInit 0.65s ease-out 0.4s 1 forwards;
    }

    .section-enter {
      animation: ccSectionEnter 0.75s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .name-group {
      animation:
        ccNameGlowBrief 0.8s ease-out 3.6s 1 forwards,
        ccAmbientBreath 4.5s ease-in-out 4.4s infinite;
    }

    .char-blur-px {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccBlurSilhouette 0.6s ease-out 1 forwards;
    }

    .name-char {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccCharReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .px-sq {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccReveal 0.5s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .px-layer {
      opacity: 0;
      animation: ccLayerRise 0.45s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .anim-line {
      opacity: 0;
      animation: ccFadeIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .anim-trace {
      transform-box: fill-box;
      transform-origin: left center;
      opacity: 0;
      animation: ccLineDraw 0.6s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .anim-sweep {
      opacity: 0;
      animation: ccSweepOnce 1.4s ease-out 3.5s 1 forwards;
    }

    @media (prefers-reduced-motion: reduce) {
      .bg-init,
      .border-init,
      .section-enter,
      .name-group,
      .name-char,
      .px-sq,
      .px-layer,
      .anim-line,
      .anim-trace {
        animation: none !important;
        opacity: 1 !important;
        transform: none !important;
        filter: none !important;
      }
      .char-blur-px,
      .anim-sweep {
        animation: none !important;
        opacity: 0 !important;
      }
    }

    ${extraCss}
  `.trim();
}
