type BrandMarkProps = {
  size?: number;
  className?: string;
  /** Show product name beside the official mark */
  withWordmark?: boolean;
  /** Larger wordmark for auth / splash surfaces */
  hero?: boolean;
};

/**
 * Official System logo (black mark on transparent).
 * Rendered flush — no light chip, border, or padded frame.
 * `invert` adapts the black mark for the dark UI without changing the PNG.
 */
export function BrandMark({
  size = 40,
  className = "",
  withWordmark = false,
  hero = false,
}: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-3.5 ${className}`.trim()}>
      <img
        src="/branding/system-logo.png"
        alt="System"
        width={size}
        height={size}
        className="shrink-0 object-contain invert"
        style={{ width: size, height: size }}
        draggable={false}
      />
      {withWordmark && (
        <span
          className={[
            "font-display font-semibold tracking-tight text-accent",
            hero ? "text-4xl sm:text-5xl" : "text-2xl",
          ].join(" ")}
        >
          System
        </span>
      )}
    </div>
  );
}
