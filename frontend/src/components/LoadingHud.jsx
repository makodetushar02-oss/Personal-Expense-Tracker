import { useId } from 'react'

/**
 * Futuristic dark HUD loading screen featuring liquid-wave outlined typography,
 * subtle horizontal slice accents, corner telemetry labels, crosshairs, and a
 * bottom-right progress bar — styled with a glossy obsidian glass surface.
 */
function LoadingHud({
  label = 'LOADING',
  fileTag = '[ FILE_08 ]',
  codeTag = 'DV50254-2K26',
  statusText = 'PLEASE WAIT...',
  variant = 'panel',
  className = '',
}) {
  const rawId = useId()
  const safeId = rawId.replace(/:/g, '')
  const waveClipId = `hud-wave-clip-${safeId}`
  const sliceClipId = `hud-slice-clip-${safeId}`
  const textGradId = `hud-text-grad-${safeId}`

  const isFullscreen = variant === 'fullscreen'
  const isOverlay = variant === 'overlay'
  const isCompact = variant === 'compact'

  const containerVariants = {
    fullscreen:
      'fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center bg-[#030406] p-4 sm:p-8',
    overlay:
      'absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#040508]/95 p-5 backdrop-blur-xl',
    panel:
      'relative flex min-h-[320px] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-[#040508] p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] sm:min-h-[360px]',
    compact:
      'relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#040508] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_30px_-12px_rgba(0,0,0,0.65)]',
  }

  const displayText = String(label || 'LOADING').toUpperCase()
  const fontSize =
    displayText.length > 9
      ? 54
      : displayText.length > 7
        ? 64
        : 76

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${displayText} — ${statusText}`}
      className={`${containerVariants[variant] || containerVariants.panel} ${className}`}
    >
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
          isFullscreen
            ? 'max-w-5xl rounded-2xl border border-white/12 bg-[#050608] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_30px_90px_-20px_rgba(0,0,0,0.95)] sm:min-h-[460px] sm:p-10'
            : ''
        }`}
      >
        {/* Glossy obsidian surface sheen & subtle HUD scanline texture */}
        <div
          aria-hidden="true"
          className="hud-gloss-layer pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="hud-scanlines pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="hud-glint-sweep pointer-events-none absolute inset-0"
        />

        {/* Top HUD telemetry row */}
        <div
          className={`relative z-10 flex items-center justify-between font-mono uppercase tracking-[0.22em] text-white/65 ${
            isCompact ? 'text-[9px]' : 'text-[10px] sm:text-xs'
          }`}
        >
          <span>{fileTag}</span>
          <span>{codeTag}</span>
        </div>

        {/* Centerpiece with left/right crosshairs and liquid-wave typography */}
        <div className="relative z-10 my-auto flex items-center justify-between gap-2 py-2 sm:gap-4">
          <span
            aria-hidden="true"
            className={`select-none font-mono text-white/55 ${
              isCompact ? 'text-xs' : 'text-sm sm:text-base'
            }`}
          >
            +
          </span>

          <div
            className={`relative flex flex-1 items-center justify-center ${
              isCompact ? 'max-w-[260px]' : 'max-w-[660px]'
            }`}
          >
            <svg
              viewBox="0 0 680 120"
              className="w-full overflow-visible select-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={textGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="52%" stopColor="#f1f5f9" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>

                {/* Liquid wave sweep clip path moving horizontally across the letters */}
                <clipPath id={waveClipId}>
                  <g className="hud-wave-sweep">
                    <path
                      d="M -520 0 L 220 0 C 258 22 195 45 245 64 C 292 82 215 102 255 120 L -500 120 C -540 100 -475 78 -525 58 C -568 38 -495 18 -520 0 Z"
                    />
                  </g>
                </clipPath>

                {/* Subtle horizontal glitch slice band */}
                <clipPath id={sliceClipId}>
                  <rect x="0" y="38" width="680" height="10" />
                  <rect x="0" y="72" width="680" height="8" />
                </clipPath>
              </defs>

              {/* Layer 1: Subtle ghost offset outline for cybernetic edge depth */}
              <text
                x="340"
                y="84"
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight="900"
                letterSpacing="10"
                fill="transparent"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
                className="hud-text-font hud-ghost-shift"
              >
                {displayText}
              </text>

              {/* Layer 2: Crisp hollow outline */}
              <text
                x="340"
                y="84"
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight="900"
                letterSpacing="10"
                fill="transparent"
                stroke="rgba(255,255,255,0.8)"
                strokeWidth="1.45"
                className="hud-text-font"
              >
                {displayText}
              </text>

              {/* Layer 3: Animated liquid-wave solid glossy white fill */}
              <g clipPath={`url(#${waveClipId})`}>
                <text
                  x="340"
                  y="84"
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontWeight="900"
                  letterSpacing="10"
                  fill={`url(#${textGradId})`}
                  stroke="rgba(255,255,255,0.95)"
                  strokeWidth="1.2"
                  className="hud-text-font"
                >
                  {displayText}
                </text>
              </g>

              {/* Layer 4: Subtle horizontal slice shimmer on the wave edge */}
              <g clipPath={`url(#${sliceClipId})`} className="hud-slice-jitter">
                <g clipPath={`url(#${waveClipId})`}>
                  <text
                    x="340"
                    y="84"
                    textAnchor="middle"
                    fontSize={fontSize}
                    fontWeight="900"
                    letterSpacing="10"
                    fill="#ffffff"
                    opacity="0.92"
                    className="hud-text-font"
                  >
                    {displayText}
                  </text>
                </g>
              </g>
            </svg>
          </div>

          <span
            aria-hidden="true"
            className={`select-none font-mono text-white/55 ${
              isCompact ? 'text-xs' : 'text-sm sm:text-base'
            }`}
          >
            +
          </span>
        </div>

        {/* Bottom HUD status & animated progress track */}
        <div
          className={`relative z-10 flex items-center justify-between gap-4 font-mono uppercase tracking-[0.22em] text-white/60 ${
            isCompact ? 'text-[9px]' : 'text-[10px] sm:text-xs'
          }`}
        >
          <span className="hud-status-pulse truncate">{statusText}</span>

          <div
            aria-hidden="true"
            className={`relative overflow-hidden border border-white/55 bg-black/70 ${
              isCompact ? 'h-1.5 w-14' : 'h-2 w-16 sm:w-24'
            }`}
          >
            <div className="hud-progress-bar h-full bg-gradient-to-r from-white/80 via-white to-slate-200 shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
          </div>
        </div>
      </div>

      {isOverlay && (
        <span className="sr-only">{statusText}</span>
      )}
    </div>
  )
}

export default LoadingHud
