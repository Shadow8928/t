type BrandMarkProps = {
  size?: number;
  className?: string;
  /** Show product name beside the official mark */
  withWordmark?: boolean;
};

/**
 * Official System logo (black mark on transparent).
 * Rendered flush — no light chip, border, or padded frame.
 * `invert` adapts the black mark for the dark UI without changing the PNG.
 */
export function BrandMark({ size = 40, className = "", withWordmark = false }: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`.trim()}>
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
        <span className="font-display text-2xl font-semibold tracking-tight text-accent">System</span>
      )}
    </div>
  );
}
