// Section call-to-action pill: magnetic on hover (see MagneticButtons), rises in via ctaIn() in lib/motion.
export default function CtaLink({ href, children, variant = "solid", className = "" }: { href: string; children: React.ReactNode; variant?: "solid" | "outline"; className?: string }) {
  const look =
    variant === "solid"
      ? "bg-brand text-white hover:bg-brand-hover"
      : "border border-ink/15 bg-white/60 text-ink backdrop-blur hover:border-brand hover:text-brand";
  return (
    <a data-magnetic data-cta-in href={href} className={`inline-flex items-center rounded-full py-2 pl-6 pr-2 text-[15px] font-medium transition-colors ${look} ${className}`}>
      <span data-magnetic-label className="flex items-center gap-4 whitespace-nowrap">
        {children}
        <span aria-hidden className={`grid size-9 place-items-center rounded-full ${variant === "solid" ? "bg-white text-brand" : "bg-brand text-white"}`}>↗</span>
      </span>
    </a>
  );
}
