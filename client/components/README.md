# client/components

## Overview
Reusable UI primitives, adaptive desktop/mobile overlays (Radix UI on desktop, Vaul drawer or native controls on mobile), authentication gate, navigation shell, and exercise tracking/editing components used across the application's routes.

## Interface
- **Auth & Profile**:
  - `[AuthGate.tsx:AuthGate]` — Email/password sign-in/sign-up gate wrapping `{children}`.
  - `[ProfileMenu.tsx:Account]`, `[ProfileMenu.tsx:useAccount]`, `[ProfileMenu.tsx:ProfileMenuProps]`, `[ProfileMenu.tsx:ProfileMenu]` — Account session menu (`variant`: `"avatar" | "row" | "floating"`).
- **Domain Components**:
  - `[ExerciseDetailView.tsx:ExerciseDetailViewProps]`, `[ExerciseDetailView.tsx:ExerciseDetailView]` — Generic `<T extends ExerciseRecord>` 4-set rep logger and exercise detail view.
  - `[ExerciseFormSheet.tsx:ExerciseFormSheetProps]`, `[ExerciseFormSheet.tsx:ExerciseFormSheet]` — Generic `<T extends ExerciseRecord>` create/edit sheet with rep target indicator.
  - `[ExerciseList.tsx:ExerciseListProps]`, `[ExerciseList.tsx:ExerciseList]` — Exercise list with loading skeletons, empty state, and `"Subir carga"` readiness badge.
- **Navigation & Layout**:
  - `[Nav.tsx:NavItem]`, `[Nav.tsx:NavProps]`, `[Nav.tsx:Nav]` — Top/sidebar desktop navigation and scrollable bottom pill mobile navigation.
  - `[PageHeader.tsx:Breadcrumb]`, `[PageHeader.tsx:PageHeaderProps]`, `[PageHeader.tsx:PageHeader]` — Page title header with optional breadcrumb trail and actions slot.
  - `[Card.tsx:Card]` — Surface panel container with design-register CSS tokens.
  - `[DetailList.tsx:DetailListProps]`, `[DetailList.tsx:DetailItemProps]`, `[DetailList.tsx:DetailList]`, `[DetailList.tsx:DetailItem]` — Key-value `<dl>` list with optional link items.
  - `[EmptyState.tsx:EmptyStateProps]`, `[EmptyState.tsx:EmptyState]` — Empty-view placeholder with optional icon, description, and action.
  - `[List.tsx:ListProps]`, `[List.tsx:List]`, `[List.tsx:ListItemProps]`, `[List.tsx:ListItem]` — Divided list container with skeleton loading state and link/button/static row items.
- **Primitives, Inputs & Overlays**:
  - `[Badge.tsx:BadgeSentimentTone]`, `[Badge.tsx:BadgeIdentityTone]`, `[Badge.tsx:BadgeSeriesTone]`, `[Badge.tsx:BadgeTone]`, `[Badge.tsx:BadgeProps]`, `[Badge.tsx:BADGE_TONE]`, `[Badge.tsx:BADGE_SENTIMENT_TONES]`, `[Badge.tsx:Badge]`
  - `[Button.tsx:ButtonProps]`, `[Button.tsx:Button]` — Polymorphic button (`asChild`, `isLoading`, `haptic`, 8 variants, 7 sizes).
  - `[DatePicker.tsx:DatePickerProps]`, `[DatePicker.tsx:parseDay]`, `[DatePicker.tsx:formatDay]`, `[DatePicker.tsx:DatePicker]` — Lazy `react-day-picker` popover on fine-pointer devices or native `<Input type="date">` on touch devices.
  - `[Dialog.tsx:DialogProps]`, `[Dialog.tsx:Dialog]`, `[Dialog.tsx:DialogTrigger]`, `[Dialog.tsx:DialogPortal]`, `[Dialog.tsx:DialogClose]`, `[Dialog.tsx:DialogOverlay]`, `[Dialog.tsx:DialogContentProps]`, `[Dialog.tsx:DialogContent]`, `[Dialog.tsx:DialogHeader]`, `[Dialog.tsx:DialogFooter]`, `[Dialog.tsx:DialogTitle]`, `[Dialog.tsx:DialogDescription]`
  - `[DropdownMenu.tsx:DropdownMenu]`, `[DropdownMenu.tsx:DropdownMenuTrigger]`, `[DropdownMenu.tsx:DropdownMenuPortal]`, `[DropdownMenu.tsx:DropdownMenuGroup]`, `[DropdownMenu.tsx:DropdownMenuRadioGroup]`, `[DropdownMenu.tsx:DropdownMenuSub]`, `[DropdownMenu.tsx:DropdownMenuSubTrigger]`, `[DropdownMenu.tsx:DropdownMenuSubContent]`, `[DropdownMenu.tsx:DropdownMenuContent]`, `[DropdownMenu.tsx:DropdownMenuItem]`, `[DropdownMenu.tsx:DropdownMenuCheckboxItem]`, `[DropdownMenu.tsx:DropdownMenuRadioItem]`, `[DropdownMenu.tsx:DropdownMenuLabel]`, `[DropdownMenu.tsx:DropdownMenuSeparator]`, `[DropdownMenu.tsx:DropdownMenuShortcut]`
  - `[Form.tsx:FormItemProps]`, `[Form.tsx:FormItem]`, `[Form.tsx:FormLabel]`, `[Form.tsx:FormControl]`, `[Form.tsx:FormDescription]`, `[Form.tsx:FormMessage]`
  - `[Gauge.tsx:GaugeProps]`, `[Gauge.tsx:Gauge]` — Circular SVG progress ring.
  - `[Haptic.tsx:HapticKind]`, `[Haptic.tsx:haptic]` — Cross-platform haptic feedback helper.
  - `[Input.tsx:InputProps]`, `[Input.tsx:Input]` — Text/search input with padding-class extraction for search wrapper.
  - `[Label.tsx:Label]` — Radix `LabelPrimitive.Root` wrapper.
  - `[Media.tsx:MediaRatio]`, `[Media.tsx:MediaRatioInput]`, `[Media.tsx:MediaSize]`, `[Media.tsx:MediaStyle]`, `[Media.tsx:MediaProps]`, `[Media.tsx:Media]` — Image/prompt-image/initials/icon media frame.
  - `[Popover.tsx:Popover]`, `[Popover.tsx:PopoverTrigger]`, `[Popover.tsx:PopoverAnchor]`, `[Popover.tsx:PopoverContent]`
  - `[Select.tsx:SelectGroup]`, `[Select.tsx:SelectValue]`, `[Select.tsx:SelectTrigger]`, `[Select.tsx:SelectScrollUpButton]`, `[Select.tsx:SelectScrollDownButton]`, `[Select.tsx:SelectContent]`, `[Select.tsx:SelectLabel]`, `[Select.tsx:SelectItem]`, `[Select.tsx:SelectSeparator]`, `[Select.tsx:Select]`
  - `[Switch.tsx:Switch]` — Radix `SwitchPrimitive.Root` with haptic selection feedback.
  - `[Textarea.tsx:TextareaProps]`, `[Textarea.tsx:Textarea]`
  - `[Toast.tsx:toast]`, `[Toast.tsx:Toaster]` — Sonner toast wrapper with haptic triggers and DOM color-scheme sync.

## Invariants
- `[AuthGate.tsx:AuthGate]` Immediately renders `{children}` without session checks when `!isAmplifyBackendConfigured()`.
- `[AuthGate.tsx:handleSubmit]` Guards concurrent submits via `if (submitting) return;` and enforces `minLength={8}` in signup mode.
- `[Button.tsx:Button]` Suppresses `onClick` (`preventDefault()` + `stopPropagation()`) when `disabled || isLoading`, omits loading UI and native `disabled` when `asChild` is true, and defaults `type="button"` only when `!asChild`.
- `[DatePicker.tsx:parseDay]` Accepts only strict `YYYY-MM-DD` strings with valid leap-year-aware calendar dates; `[DatePicker.tsx:toDate]` constructs `Date` at 12:00 noon local time to avoid DST gaps.
- `[DetailList.tsx:DetailItem]` Renders `"—"` and suppresses the `<a>` link whenever value is `undefined`, `null`, or `""`.
- `[Dialog.tsx:Dialog]`, `[DropdownMenu.tsx:DESKTOP_QUERY]`, `[Popover.tsx:useIsDesktop]` Switch between Radix UI (`(min-width: 768px)`) and Vaul bottom sheets (`MobileSheetContext=true`), defaulting to desktop during SSR; `[Dialog.tsx:DialogContent]` omits overlay and sets `modal: false` in desktop `sheet=true` mode.
- `[Select.tsx:EMPTY_VALUE]` Encodes `""` item values to `" "` and decodes back to `""` in `onValueChange`; `[Select.tsx:FINE_POINTER_QUERY]` switches to native `<select>` (`MobileNativeSelect`) when `(any-hover: hover) and (any-pointer: fine)` does not match.
- `[ExerciseDetailView.tsx:SET_KEYS]` Uses fixed 4-set keys (`serie1`..`serie4`), normalizing empty/`"-"` to `""` in drafts and blank values to `"-"` on save, clamping stepped reps at `>= 0`, syncing drafts on `exercise.id` change or `!pendingRef.current`, and skipping `updateExercise` when no field changed.
- `[ExerciseFormSheet.tsx:loaded]` Disables submission until the edited record loads; clamps active `series` to `[0, 4]` and requires non-deload phase plus all active sets `>= upperTarget` in `rangoReps` for `atUpperTarget`.
- `[ExerciseList.tsx:Badge]` Renders `"Subir carga"` only when `metrics.allAtTarget && !metrics.isDeload`.
- `[Form.tsx:useFormItem]` Throws if `FormLabel`, `FormControl`, `FormDescription`, or `FormMessage` renders outside `<FormItem>`.
- `[Gauge.tsx:Gauge]` Clamps divisor (`max > 0 ? max : 1`), non-finite values to `0`, fraction to `[0, 1]`, and `aria-valuenow` to `[0, safeMax]`.
- `[Haptic.tsx:haptic]` No-ops during SSR, hidden visibility, within `MIN_GAP_MS` (50 ms), or under `prefers-reduced-motion: reduce` for web fallbacks, and never throws or leaks unhandled rejections.
- `[Media.tsx:Media]` Enforces precedence `image > prompt > initials > icon`, scopes `failedSrc` to the exact URL string, and enforces `"no text, no lettering, no typography"` on prompt-generated URLs.
- `[Nav.tsx:Nav]` Returns `null` when `items.length <= 1`; `[ProfileMenu.tsx:ProfileMenu]` returns `null` when `meta[name="glide-profile-menu"]` is not `"on"`, while `account` is `null` during the initial `session.state()` fetch, when the user cannot sign in and is signed out, or when `variant === "floating"` with a `<Nav>` on the page.
- `[Toast.tsx:readScheme]` Resolves `"dark"` only when `document.documentElement` has `data-scheme="dark"` or class `"dark"`; `[Toast.tsx:toast]` adds haptics only to `.success`, `.warning`, and `.error`.

## Side Effects
- `[AuthGate.tsx:AuthGate]` Calls `backend().auth.getSession()`, `signIn.email()`, `signUp.email()`, and `queryClient.invalidateQueries()` when Amplify backend is configured.
- `[ExerciseDetailView.tsx:scheduleSave]` Schedules a 450 ms debounced save timer, flushes immediately on `onBlur`, calls `updateExercise`, triggers `toast.error` on failure, and navigates to edit routes.
- `[ExerciseFormSheet.tsx:handleSubmit]` Calls `create`/`update`, triggers `toast.success`/`toast.error`, and navigates via `react-router-dom`.
- `[Haptic.tsx:haptic]` Mutates module-level `lastAt` and `iosSwitch`, calls `window.glideNative.haptic`, `navigator.vibrate`, or appends/clicks a hidden `<input type="checkbox" switch>` in `document.body` with `setTimeout` ticks (120 ms gap).
- `[Media.tsx:Media]` Renders lazy `<img>` elements (fetching `https://glide-os.imagegpt.host/image` when `prompt` is provided).
- `[Nav.tsx:Nav]`, `[ProfileMenu.tsx:ProfileMenu]` Query DOM `<meta>`/`<link>` tags, subscribe to `document` scroll and `window` resize listeners, mutate `barRef.current.dataset.scrolled`, invoke `session.state()` via a shared module-level promise, and call `signIn()`/`signOut()` from `../../auth`.
- `[DatePicker.tsx:useCanHover]`, `[Dialog.tsx:useIsDesktop]`, `[DropdownMenu.tsx:useIsDesktop]`, `[Popover.tsx:useIsDesktop]`, `[Select.tsx:useCanHover]` Register and clean up `window.matchMedia` `"change"` listeners; `[DatePicker.tsx:DayPicker]` lazy-loads `react-day-picker`.
- `[Toast.tsx:Toaster]` Registers and disconnects a `MutationObserver` on `document.documentElement` attributes `["data-scheme", "class"]`.

## Verification
- Run: `npm run typecheck && npm run build`
