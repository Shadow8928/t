type BrandMarkProps = {
  size?: number;
  className?: string;
  /** Show product name beside the official mark */
  withWordmark?: boolean;
  /** Larger wordmark for auth / splash surfaces */
  hero?: boolean;
};

/**
 * Official System logo geometry on the dark UI.
 * Uses the on-dark display derivative (jester/stars from the official PNG holes)
 * so the mark sits on charcoal with no white tile, chip, or invert.
 * Source file assets/branding/original-logo/system-logo.png is unchanged.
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
        src="/branding/system-logo-on-dark.png"
        alt="System"
        width={size}
        height={size}
        className="shrink-0 object-contain"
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
