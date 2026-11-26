import { cn } from "@/lib/utils";
import { Grid } from "@/components/effects/grid";

const defaultColors = [
  "hsla(215, 98%, 61%, 1)",
  "hsla(125, 98%, 72%, 1)",
  "hsla(354, 98%, 61%, 1)",
  "hsla(256, 96%, 67%, 1)",
  "hsla(38, 60%, 74%, 1)",
  "hsla(222, 67%, 73%, 1)",
  "hsla(343, 68%, 79%, 1)",
];

// Fixed positions for each blob; colors cycle through them.
const positions = ["27% 37%", "97% 21%", "52% 99%", "10% 29%", "97% 96%", "33% 50%", "79% 53%"];

/** Decorative page background: faint grid, vignette, and a blurred mesh gradient. */
export function Background({
  colors = defaultColors,
  opacity = 0.15,
  showGrid = true,
  className,
}: {
  /** Up to 7 CSS colors for the mesh gradient. */
  colors?: string[];
  /** Opacity of the gradient layer. */
  opacity?: number;
  showGrid?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 flex justify-center overflow-hidden",
        className,
      )}
    >
      {showGrid && <Grid cellSize={60} className="text-content-emphasis/[0.06]" />}
      <div className="absolute inset-0 z-[2] bg-[radial-gradient(circle,transparent_0,rgb(var(--bg-default))_100%)]" />
      <div
        className="absolute top-20 z-[3] h-full w-full max-w-2xl blur-[100px] saturate-150"
        style={{
          opacity,
          backgroundImage: colors
            .slice(0, positions.length)
            .map((c, i) => `radial-gradient(at ${positions[i]}, ${c} 0px, transparent ${i ? 50 : 0}%)`)
            .join(", "),
        }}
      />
    </div>
  );
}
