// glide-ui: 46
//
// Gauge — a progress ring, nothing else. Pure SVG, no library needed.
// <Gauge value={4} max={6} aria-label="Habits today" />
// <Gauge value={3} max={5} className="size-6" aria-label="Morning run" />
// <Gauge value={3400} max={5000} className="size-24"><span>$3.4k</span></Gauge>

import React from "react";
import { cn } from "@glide/cn";

// Ring geometry in viewBox units. JS numbers, not CSS tokens, because SVG
// geometry — strokeDasharray arithmetic, cx/cy/r attributes — requires numeric
// values at render time. The SVG fills its box, so the stroke keeps this
// proportion at any size.
const SIZE = 132;
const STROKE = 12;
const R = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;

export interface GaugeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
	/** Current value. */
	value: number;
	/** The target — used to compute the fill fraction. */
	max: number;
	/**
	 * Ring fill colour — the filled arc.
	 * Pass a CSS custom property (`"var(--color-accent)"`) or hex colour.
	 */
	color?: string;
	/**
	 * What sits in the centre. Defaults to the percentage; pass your own figure
	 * ("4/6", "$3.4k") or `null` for a bare ring.
	 */
	children?: React.ReactNode;
}

// The ring is a figure like an icon or a Badge: it brings no label, count or
// caption, and it sizes from `className` (`size-6` in a list row, `size-10`
// beside a figure, the default `size-16`, `size-24` for a goal card), never
// from the space around it. The
// old Gauge drew its own label block beside a ring that sized itself, which
// doubled the heading in a stat tile, repeated a row's own count, and could
// not be made small; the page now writes its own text around the ring.
export const Gauge = React.forwardRef<HTMLDivElement, GaugeProps>(function GaugeRing(
	{
		value,
		max,
		// The arc IS the brand colour, verbatim — the same trade Progress's bar
		// makes. Darkening it to clear contrast recolours it (a #facc15 brand drew
		// a brown #b3910c arc) and haloing it puts a second colour on a ring; a
		// pale accent instead reads by its edge against the track.
		color = "var(--color-accent)",
		className,
		children,
		...rest
	},
	ref,
) {
	const safeMax = max > 0 ? max : 1;
	// Guard NaN: Number.isFinite rejects NaN and ±Infinity.
	const safeValue = Number.isFinite(value) ? value : 0;
	const frac = Math.min(1, Math.max(0, safeValue / safeMax));
	const pct = Math.round(frac * 100);
	const filledDash = frac * CIRCUMFERENCE;

	// Round caps add a visible semicircle at each endpoint of a zero-length dash,
	// falsely implying progress at 0. Use "butt" to suppress it.
	const linecap = frac > 0 ? "round" : "butt";
	const centre = children === undefined ? `${pct}%` : children;

	return (
		<div
			ref={ref}
			data-slot="gauge"
			role="meter"
			aria-valuenow={Math.min(Math.max(safeValue, 0), safeMax)}
			aria-valuemin={0}
			aria-valuemax={safeMax}
			{...rest}
			// A size container, so the centre scales with the ring: its text is
			// 20% of the ring's width (13px on the default 64px ring) and hides
			// below 4rem, where it would be too small to read.
			className={cn(
				"@container relative inline-grid size-16 shrink-0 place-items-center align-middle",
				className,
			)}
		>
			<svg
				viewBox={`0 0 ${SIZE} ${SIZE}`}
				className="col-start-1 row-start-1 block size-full -rotate-90"
				aria-hidden="true"
			>
				{/* track — the same recessed-surface token Progress's groove takes.
				    It used to be `color` at 20% opacity, which tied the track's
				    contrast to whatever the arc was: a pale accent drew no track at
				    all, and a caller passing `var(--color-success)` got a green
				    groove for no reason. The arc carries the meaning; the groove is
				    chrome. `--color-inset` is 5% black relative to its surface, so
				    it neither vanishes on the page (a fixed neutral-100 would, the
				    page being #f5f5f5) nor sits at a pale accent's own luminance. */}
				<circle
					cx={SIZE / 2}
					cy={SIZE / 2}
					r={R}
					fill="none"
					stroke="var(--color-inset)"
					strokeWidth={STROKE}
				/>
				<circle
					cx={SIZE / 2}
					cy={SIZE / 2}
					r={R}
					fill="none"
					stroke={color}
					strokeWidth={STROKE}
					strokeLinecap={linecap}
					strokeDasharray={`${filledDash} ${CIRCUMFERENCE}`}
					style={{ transition: "stroke-dasharray 0.4s ease" }}
				/>
			</svg>
			{centre !== null && centre !== false && (
				<span
					data-slot="gauge-value"
					className="col-start-1 row-start-1 whitespace-nowrap text-center text-[20cqi] font-semibold leading-tight tabular-nums @max-[4rem]:hidden"
				>
					{centre}
				</span>
			)}
		</div>
	);
});
