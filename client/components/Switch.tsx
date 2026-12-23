// glide-ui: 46
//
// Switch — Radix toggle. Smaller than typical shadcn default; don't resize via className.
// props: all Radix SwitchPrimitive.Root props (checked, onCheckedChange, defaultChecked, disabled, name, aria-invalid)
// Use for on/off settings; use Checkbox for form selection
// <Switch defaultChecked />

import React, { forwardRef } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@glide/cn";
import { haptic } from "./Haptic";

export const Switch = forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, onCheckedChange, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    data-slot="switch"
    className={cn(
      "peer inline-flex h-[1.15rem] w-8 shrink-0 cursor-pointer items-center rounded-full border border-transparent",
      "transition-colors",
      "outline-none focus-visible:border-focus-ring focus-visible:ring-focus-ring/50 focus-visible:ring-[3px]",
      "disabled:cursor-not-allowed disabled:opacity-50",
      // The ON track stays the BRAND fill — that is the whole point of an accent.
      // What it gains is an EDGE, because OFF is a light grey (#d4d4d4) and a
      // pale accent ON measured 1.03:1 against it — worse, ON read LIGHTER than
      // OFF, so the switch looked off while on. The border is what separates them
      // at any accent; the thumb position alone is too subtle to carry the state.
      //
      // `accent-edge` (3:1), not `accent-ink` (4.5:1): an outline is found, not
      // read, so it takes WCAG's non-text bar. On the ink a pale yellow wore a
      // dark olive ring that read as a border drawn AROUND the brand rather than
      // an edge on it. Identical for any mid-tone accent.
      // `not-aria-invalid` on the CHECKED border, because Tailwind emits
      // `data-*` AFTER `aria-*` at equal specificity (0,2,0), so a plain
      // `data-[state=checked]:border-accent` outranks `aria-invalid:border-error`
      // below and a checked INVALID control loses its error border entirely —
      // `aria-invalid:ring-error/20` sets a ring colour with no width utility,
      // so nothing else marks it either. This was safe before only because the
      // accent border sat on the BASE layer (0,1,0) and correctly lost.
      "data-[state=checked]:bg-accent",
      "data-[state=checked]:not-aria-invalid:border-accent-edge",
      "data-[state=unchecked]:bg-border-strong",
      "aria-invalid:border-error aria-invalid:ring-error/20",
      className,
    )}
    onCheckedChange={(checked) => {
      haptic("selection");
      onCheckedChange?.(checked);
    }}
    {...props}
  >
    <SwitchPrimitive.Thumb
      data-slot="switch-thumb"
      className={cn(
        "pointer-events-none block size-4 rounded-full bg-raised shadow-lg ring-0",
        "transition-transform",
        "data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;
