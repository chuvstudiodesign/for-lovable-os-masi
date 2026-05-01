import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const BORDER_RADIUS = 10;
const CHAMFER_SIZE = 32;
const CHAMFER_RADIUS = 4.5;

// Section padding standard
const SECTION_PADDING_MOBILE = "px-[33px] py-[30px] pl-10";
const SECTION_PADDING_DESKTOP = "md:px-[50px] md:py-[45px]";

function buildChamferPath(
  width: number,
  height: number,
  chamfer: number,
  radius: number,
  chamferRadius: number,
) {
  if (!width || !height) return "";

  const w = width;
  const h = height;
  const r = Math.max(0, Math.min(radius, 24));
  const c = Math.max(0, Math.min(chamfer, Math.min(w * 0.35, h * 0.35)));
  const cr = Math.max(0, Math.min(chamferRadius, c * 0.45));

  return `
    M ${c + cr} 0
    H ${w - r}
    Q ${w} 0 ${w} ${r}
    V ${h - r}
    Q ${w} ${h} ${w - r} ${h}
    H ${r}
    Q 0 ${h} 0 ${h - r}
    V ${c + cr}
    Q 0 ${c} ${cr} ${c - cr}
    L ${c - cr} ${cr}
    Q ${c} 0 ${c + cr} 0
    Z
  `;
}

export const PageWrapper = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex w-full flex-col gap-[30px]", className)}
    {...props}
  >
    {children}
  </div>
));
PageWrapper.displayName = "PageWrapper";

const sectionVariants = cva("w-full bg-[hsl(var(--background-section))]", {
  variants: {
    variant: {
      default: "",
      subtle: "bg-[hsl(var(--background-section))]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  chamfered?: boolean;
}

export const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, variant, chamfered = false, children, ...props }, forwardedRef) => {
    const wrapperRef = React.useRef<HTMLElement | null>(null);
    const [size, setSize] = React.useState({ width: 0, height: 0 });
    const clipPathId = React.useId().replace(/:/g, "-");
    const setRefs = React.useCallback(
      (node: HTMLElement | null) => {
        wrapperRef.current = node;
        if (!forwardedRef) return;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    React.useEffect(() => {
      const element = wrapperRef.current;
      if (!element) return;

      const observer = new ResizeObserver(([entry]) => {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      });

      observer.observe(element);
      return () => observer.disconnect();
    }, []);

    const clipPath = buildChamferPath(
      size.width,
      size.height,
      CHAMFER_SIZE,
      BORDER_RADIUS,
      CHAMFER_RADIUS,
    );

    if (!chamfered) {
      return (
        <section
          ref={setRefs}
          className={cn(
            "relative overflow-hidden rounded-base border border-white shadow-[0_16px_40px_rgba(15,23,42,0.08)]",
            className,
          )}
          {...props}
        >
          <div className={cn("min-h-full w-full", sectionVariants({ variant }))}>
            {children}
          </div>
        </section>
      );
    }

    return (
      <section
        ref={setRefs}
        className={cn(
          "relative rounded-base shadow-[0_16px_40px_rgba(15,23,42,0.08)]",
          className,
        )}
        {...props}
      >
        <svg width="0" height="0" className="absolute">
          <defs>
            <clipPath id={clipPathId} clipPathUnits="userSpaceOnUse">
              <path d={clipPath} />
            </clipPath>
          </defs>
        </svg>

        <div
          className={cn("min-h-full w-full", sectionVariants({ variant }))}
          style={{
            clipPath: `url(#${clipPathId})`,
            WebkitClipPath: `url(#${clipPathId})`,
          }}
        >
          {children}
        </div>

        {clipPath ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${size.width} ${size.height}`}
            preserveAspectRatio="none"
          >
            <path
              d={clipPath}
              fill="none"
              stroke="white"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : null}
      </section>
    );
  },
);
Section.displayName = "Section";

export const SectionInner = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(SECTION_PADDING_MOBILE, SECTION_PADDING_DESKTOP, className)}
    {...props}
  >
    {children}
  </div>
));
SectionInner.displayName = "SectionInner";

const cardVariants = cva(
  "rounded-base border border-white bg-[hsl(var(--background-card))] p-5 text-[hsl(var(--text-primary))] shadow-[0_12px_28px_rgba(15,23,42,0.06)] md:p-[30px]",
  {
    variants: {
      variant: {
        default: "",
        muted: "bg-white/85",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface DSCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export const DSCard = React.forwardRef<HTMLDivElement, DSCardProps>(
  ({ className, variant, children, ...props }, ref) => (
    <div ref={ref} className={cn(cardVariants({ variant }), className)} {...props}>
      {children}
    </div>
  ),
);
DSCard.displayName = "DSCard";

export const TitleBlock = ({
  eyebrow,
  title,
  subtitle,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex flex-col gap-3", className)}>
    {eyebrow ? <span className="ds-label">{eyebrow}</span> : null}
    <div className="space-y-2">
      <h1 className="ds-h1">{title}</h1>
      {subtitle ? <p className="ds-body">{subtitle}</p> : null}
    </div>
  </div>
);

export const ContentGrid = ({
  cols = 2,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { cols?: 2 | 3 | 4 }) => (
  <div
    className={cn(
      "grid gap-6",
      cols === 2 && "grid-cols-1 xl:grid-cols-2",
      cols === 3 && "grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3",
      cols === 4 && "grid-cols-1 md:grid-cols-2 2xl:grid-cols-4",
      className,
    )}
    {...props}
  />
);

export const CardGrid = ContentGrid;
