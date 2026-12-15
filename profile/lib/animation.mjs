/**
 * Self-contained looping CSS Keyframes animation system for SVG cards.
 * Zero pause between entrance and exit, while keeping all elements visible
 * (never dropping to opacity: 0 so no section ever disappears).
 * Includes prefers-reduced-motion static fallback.
 */

export function buildAnimationStyles(_config, extraCss = '') {
  return `
    @keyframes ccBgInit {
      0%, 100% { opacity: 0.75; }
      50% { opacity: 1; }
    }

    @keyframes ccBorderInit {
      0%, 100% { opacity: 0.65; stroke-dashoffset: 18; }
      50% { opacity: 1; stroke-dashoffset: 0; }
    }

    @keyframes ccSectionEnter {
      0% {
        opacity: 0.72;
        transform: translateY(3px);
        filter: blur(0.5px);
      }
      50% {
        opacity: 1;
        transform: translateY(0);
        filter: blur(0px);
      }
      100% {
        opacity: 0.72;
        transform: translateY(-3px);
        filter: blur(0.5px);
      }
    }

    @keyframes ccBlurSilhouette {
      0%, 100% {
        opacity: 0.12;
        transform: scale(0.94);
        filter: blur(3px);
      }
      25% {
        opacity: 0.55;
        transform: scale(1.03);
        filter: blur(2.5px);
      }
      50% {
        opacity: 0;
        transform: scale(1);
        filter: blur(0.5px);
      }
      75% {
        opacity: 0.45;
        transform: scale(0.97);
        filter: blur(2.5px);
      }
    }

    @keyframes ccCharReveal {
      0%, 100% {
        opacity: 0.48;
        transform: scale(0.95);
        filter: blur(1.4px);
      }
      50% {
        opacity: 1;
        transform: scale(1);
        filter: blur(0px);
      }
    }

    @keyframes ccNameGlowLoop {
      0%, 100% {
        filter: drop-shadow(0 0 1px rgba(225, 29, 72, 0.12));
      }
      50% {
        filter: drop-shadow(0 0 7px rgba(225, 29, 72, 0.5));
      }
    }

    @keyframes ccReveal {
      0%, 100% {
        opacity: 0.38;
        transform: scale(0.9);
      }
      50% {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes ccFadeIn {
      0% {
        opacity: 0.45;
        transform: translateY(3px);
      }
      50% {
        opacity: 1;
        transform: translateY(0);
      }
      100% {
        opacity: 0.45;
        transform: translateY(-3px);
      }
    }

    @keyframes ccLineDraw {
      0%, 100% {
        opacity: 0.35;
        transform: scaleX(0.35);
      }
      50% {
        opacity: 1;
        transform: scaleX(1);
      }
    }

    @keyframes ccLayerRise {
      0%, 100% {
        opacity: 0.4;
        transform: translateY(4px);
        filter: blur(0.6px);
      }
      50% {
        opacity: 1;
        transform: translateY(0);
        filter: blur(0px);
      }
    }

    @keyframes ccSweepLoop {
      0% {
        transform: translateX(-180px);
        opacity: 0;
      }
      45% {
        opacity: 0.22;
      }
      100% {
        transform: translateX(1320px);
        opacity: 0;
      }
    }

    .bg-init {
      animation: ccBgInit 6s ease-in-out infinite both;
    }

    .border-init {
      animation: ccBorderInit 6s ease-in-out infinite both;
    }

    .section-enter {
      animation: ccSectionEnter 6s ease-in-out infinite both;
    }

    .name-group {
      animation: ccNameGlowLoop 6s ease-in-out infinite both;
    }

    .char-blur-px {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccBlurSilhouette 6s ease-in-out infinite both;
    }

    .name-char {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccCharReveal 6s ease-in-out infinite both;
    }

    .px-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccReveal 5s ease-in-out infinite both;
    }

    .px-layer {
      animation: ccLayerRise 5s ease-in-out infinite both;
    }

    .anim-line {
      animation: ccFadeIn 5s ease-in-out infinite both;
    }

    .anim-trace {
      transform-box: fill-box;
      transform-origin: left center;
      animation: ccLineDraw 5s ease-in-out infinite both;
    }

    .anim-sweep {
      animation: ccSweepLoop 6s ease-in-out infinite;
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
