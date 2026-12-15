/**
 * Self-contained dual-layer CSS Keyframes animation system (Revision 10 — Story Mode).
 * 1. One-shot Entrance animations (1 forwards): play once on load without replaying.
 * 2. Fast, visible Ambient Loop animations (2.5s - 4.4s): continuous motion for 10-15s recordings.
 * - Includes prefers-reduced-motion static fallback.
 */

export function buildAnimationStyles(_config, extraCss = '') {
  return `
    /* === 1. ONE-SHOT ENTRANCE ANIMATIONS === */
    @keyframes ccBgInit {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }

    @keyframes ccBorderInit {
      0% { opacity: 0; stroke-dashoffset: 60; }
      100% { opacity: 1; stroke-dashoffset: 0; }
    }

    @keyframes ccSectionEnter {
      0% { opacity: 0; transform: translateY(10px); filter: blur(2px); }
      100% { opacity: 1; transform: translateY(0); filter: blur(0px); }
    }

    @keyframes ccBlurSilhouette {
      0% { opacity: 0; transform: scale(0.8); filter: blur(4px); }
      45% { opacity: 0.85; transform: scale(1.04); filter: blur(3px); }
      100% { opacity: 0; transform: scale(1); filter: blur(0.5px); }
    }

    @keyframes ccCharReveal {
      0% { opacity: 0; transform: scale(0.88); filter: blur(3px); }
      65% { opacity: 1; transform: scale(1.02); filter: blur(0.4px); }
      100% { opacity: 1; transform: scale(1); filter: blur(0px); }
    }

    @keyframes ccNameGlowBrief {
      0% { filter: drop-shadow(0 0 0px rgba(225, 29, 72, 0)); }
      55% { filter: drop-shadow(0 0 8px rgba(225, 29, 72, 0.55)); }
      100% { filter: drop-shadow(0 0 3px rgba(225, 29, 72, 0.28)); }
    }

    @keyframes ccReveal {
      0% { opacity: 0; transform: scale(0.84); }
      100% { opacity: 1; transform: scale(1); }
    }

    @keyframes ccFadeIn {
      0% { opacity: 0; transform: translateY(5px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    @keyframes ccLineDraw {
      0% { opacity: 0; transform: scaleX(0); }
      100% { opacity: 1; transform: scaleX(1); }
    }

    @keyframes ccLayerRise {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }

    /* === 2. CONTINUOUS STORY MODE AMBIENT LOOPS (2.5s - 4.4s) === */
    @keyframes ccAmbientRadial {
      0% { opacity: 0.1; transform: translate(-12px, 4px) scale(0.96); }
      100% { opacity: 0.24; transform: translate(22px, -10px) scale(1.1); }
    }

    @keyframes ccGridScan {
      0% { transform: translateX(-160px); opacity: 0; }
      15% { opacity: 0.22; }
      85% { opacity: 0.22; }
      100% { transform: translateX(1320px); opacity: 0; }
    }

    @keyframes ccBorderLight {
      0% { transform: translateX(-200px); opacity: 0; }
      15% { opacity: 0.95; }
      85% { opacity: 0.95; }
      100% { transform: translateX(1320px); opacity: 0; }
    }

    @keyframes ccBorderPulse {
      0% { opacity: 0.42; }
      100% { opacity: 1; }
    }

    @keyframes ccParticleFloatA {
      0% { opacity: 0.25; transform: translate(0px, 0px) scale(0.9); }
      100% { opacity: 0.85; transform: translate(8px, -18px) scale(1.15); }
    }

    @keyframes ccParticleFloatB {
      0% { opacity: 0.22; transform: translate(0px, 0px) scale(0.9); }
      100% { opacity: 0.78; transform: translate(-10px, -15px) scale(1.12); }
    }

    @keyframes ccAmbientBreath {
      0% { filter: drop-shadow(0 0 2px rgba(225, 29, 72, 0.22)); }
      100% { filter: drop-shadow(0 0 9px rgba(225, 29, 72, 0.68)); }
    }

    @keyframes ccCellPulse {
      0% { opacity: 0.62; transform: scale(0.94); }
      100% { opacity: 1; transform: scale(1.04); }
    }

    @keyframes ccStackFloat {
      0% { transform: translateY(0px); }
      100% { transform: translateY(-3.5px); }
    }

    @keyframes ccStatsPulse {
      0% { opacity: 0.78; }
      100% { opacity: 1; }
    }

    @keyframes ccAmbientGlow {
      0% { opacity: 0.52; }
      100% { opacity: 1; }
    }

    /* === CLASS BINDINGS === */
    .bg-init {
      opacity: 0;
      animation: ccBgInit 0.6s ease-out 0s 1 forwards;
    }

    .border-init {
      opacity: 0;
      animation: ccBorderInit 0.6s ease-out 0.35s 1 forwards;
    }

    .section-enter {
      opacity: 0;
      animation: ccSectionEnter 0.65s cubic-bezier(0.22, 1, 0.36, 1) 1 both;
    }

    .name-group {
      animation:
        ccNameGlowBrief 0.55s ease-out 1.45s 1 forwards,
        ccAmbientBreath 2.5s ease-in-out 2.0s infinite alternate;
    }

    .char-blur-px {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccBlurSilhouette 0.55s ease-out 1 forwards;
    }

    .name-char {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccCharReveal 0.5s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .px-sq {
      transform-box: fill-box;
      transform-origin: center;
      opacity: 0;
      animation: ccReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .px-layer {
      opacity: 0;
      animation: ccLayerRise 0.4s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .anim-line {
      opacity: 0;
      animation: ccFadeIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .anim-trace {
      transform-box: fill-box;
      transform-origin: left center;
      opacity: 0;
      animation: ccLineDraw 0.55s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
    }

    .ambient-radial {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccAmbientRadial 4s ease-in-out infinite alternate;
    }

    .grid-scan {
      animation: ccGridScan 3s linear infinite;
    }

    .border-light {
      animation: ccBorderLight 2.5s linear infinite;
    }

    .border-pulse {
      animation: ccBorderPulse 2.5s ease-in-out infinite alternate;
    }

    .ambient-particle-a {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccParticleFloatA 3.4s ease-in-out infinite alternate;
    }

    .ambient-particle-b {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccParticleFloatB 4.2s ease-in-out infinite alternate;
    }

    .ambient-cell {
      transform-box: fill-box;
      transform-origin: center;
      animation: ccCellPulse 3s ease-in-out infinite alternate;
    }

    .stack-float {
      animation: ccStackFloat 4s ease-in-out infinite alternate;
    }

    .stats-pulse {
      animation: ccStatsPulse 3.5s ease-in-out infinite alternate;
    }

    .ambient-glow {
      animation: ccAmbientGlow 2.5s ease-in-out infinite alternate;
    }

    .anim-sweep {
      animation: ccGridScan 3s linear infinite;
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
      .anim-trace,
      .ambient-cell,
      .stack-float,
      .stats-pulse,
      .ambient-glow,
      .border-pulse {
        animation: none !important;
        opacity: 1 !important;
        transform: none !important;
        filter: none !important;
      }
      .char-blur-px,
      .anim-sweep,
      .grid-scan,
      .ambient-radial,
      .ambient-particle-a,
      .ambient-particle-b,
      .border-light {
        animation: none !important;
        opacity: 0 !important;
      }
    }

    ${extraCss}
  `.trim();
}
