---
name: Dreamboard
description: Vision boards that ride a cotton-candy carousel.
colors:
  floss: "#ffc2e2"
  floss-deep: "#ff9ccc"
  bubblegum: "#ff7ab8"
  hot-pink: "#e2367f"
  sky: "#bfe3ff"
  lilac: "#e6d4ff"
  lilac-deep: "#c7b2ff"
  sugar: "#fff8fc"
  page: "#fff1f8"
  canvas-floor: "#fbeef6"
  berry-ink: "#4a1942"
  berry-soft: "#7a4b72"
  hairline: "#f3cfe3"
  brass: "#e8b44c"
  danger: "#c4245f"
typography:
  display:
    fontFamily: "Shrikhand, Fredoka, cursive"
    fontSize: "clamp(42px, 5vw, 68px)"
    fontWeight: 400
    lineHeight: 1.02
  headline:
    fontFamily: "Shrikhand, Fredoka, cursive"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1.1
  title:
    fontFamily: "Fredoka, Nunito, sans-serif"
    fontSize: "22px"
    fontWeight: 600
  label:
    fontFamily: "Fredoka, Nunito, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  body:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: "10px"
  md: "16px"
  lg: "26px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "26px"
components:
  button-primary:
    backgroundColor: "{colors.floss-deep}"
    textColor: "{colors.berry-ink}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 20px"
  button-ghost:
    backgroundColor: "#ffffff"
    textColor: "{colors.berry-ink}"
    rounded: "{rounded.pill}"
    height: "44px"
  chip-on:
    backgroundColor: "{colors.berry-ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  sheet:
    backgroundColor: "{colors.sugar}"
    rounded: "{rounded.lg}"
  tag-monthly:
    backgroundColor: "{colors.sky}"
    textColor: "#1f3d6b"
  tag-yearly:
    backgroundColor: "{colors.lilac}"
    textColor: "#3a1f6e"
---

# Design System: Dreamboard

## Overview

**Creative North Star: "The Cotton-Candy Carousel"**

Dreamboard is a fairground ride at dusk: candy-striped canopy, brass poles, twinkling bulbs, and boards that bob like carousel horses. The home page is a showpiece (Persuade). The editor is a calm workbench (Operate) where the brand shows up only in details such as pink anchors, ticket-notched options and sticker die-cuts.

The page is light and sugary. Pink, sky and lilac carry the color, and berry ink carries every word. Nothing is glassy, blurred or neon. Softness comes from rounded pills, offset shadows and pastel gradients.

**Key Characteristics:**
- One authored motion moment: the carousel spin, plus a saved board arriving at the front seat.
- Berry ink (#4a1942) on pastel for all text. Never white text on pink.
- Pills for actions, ticket stubs for big choices, polaroids for photos.
- Brass (#e8b44c → #d99a2b) is reserved for the ride's hardware.

## Colors

The palette is a pastel tri-tone of floss pink, sky and lilac on sugar white, anchored by one deep berry ink.

- **Floss / Floss deep** (#ffc2e2 / #ff9ccc): primary action fill and selected rail tabs.
- **Hot pink** (#e2367f): focus rings and links only.
- **Sky / Lilac**: monthly vs yearly tags and gradient stops. Never used for actions.
- **Berry ink** (#4a1942): all text and the selected state for chips and segments. **Berry soft** (#7a4b72) is for secondary copy.
- **Brass**: carousel poles, canopy rim and the frame rings around seats.

## Typography

- **Shrikhand** is the display face: page headline, sheet titles, panel titles and the brand. Use it only at 26px and up.
- **Fredoka 500/600** is the UI voice: buttons, chips, labels and tags.
- **Nunito** is the body text.
- On-board lettering (Sacramento, Caveat, Gloock, Shrikhand, Fredoka) is rendered by Konva, never by SVG, so web fonts appear in exports.

## Layout

- Home: a two-column hero (copy on the left, ride on the right) from 1100px up. Below that, a single centred column. The carousel scales with `--k` (1 → 0.7 → 0.6).
- Editor: a CSS grid with areas `bar / rail / panel / canvas / insp`. The inspector row is reserved (min 84px) on desktop so the board never jumps when you select something.
- Mobile (≤760px): the rail becomes a bottom tab bar, the panel becomes a bottom sheet at 58dvh, and side sheets become bottom sheets.

## Elevation & Depth

Shadows are soft, berry-tinted and offset downwards (`--shadow-sm/md/lg`). The primary button adds a 3px solid under-lip (#e2679f), like a candy button. Real depth only appears in the carousel's CSS 3D. Back seats dim through `--depth` brightness and saturation, never through blur.

**The dusk sky** (`Sky.jsx`) sits behind every page:
- A lilac → pink → peach gradient, with a warm glow behind the ride.
- Twinkling stars.
- Three cloud bands (far, mid, near) that drift and shift with the mouse at 6, 16 and 32px. Each cloud is a cumulus: puffs with a flat base, a lilac or pink shaded underside, a blurred lit crown and white highlights. One shared fractal-noise displacement filter per band gives them fluffy edges. The far band adds faint wisps. The filters are static; only transforms animate.
- Sparkles and hearts rising at three depths.
- A multiply grain at 0.16.

The editor uses `soft`: the same sky under a sugar veil, with no floating sparkles. The ride stands on a glossy floor with a contact shadow and a mirrored platform reflection. Reduced motion stops the drift, the twinkle and the floaters.

## Shapes

- Pills (999px) for buttons, chips, tags and segmented controls.
- 16px for cards, inputs and options. 26px for sheets.
- Ticket notches (half-circle cut-outs) mark the monthly/yearly choice.
- Dashed pink borders mean "empty, tap to fill".

## Components

- **Carousel ride:** an ornate pale-pink and cream canopy (`Canopy.jsx`). Its domed striped roof has a gold finial, and its crown band of gold-framed cartouche panels is spaced on a cylinder. Below that are a lace fringe with bulbs, a cream and pink central drum, twisted gold poles, and a tiered platform. No sky blue on the ride. Board thumbnails render at the frame's own 3:4-ish window (fit mode, backdrop extends) so they never letterbox. Below 700px the ring radius is clamped to about 38% of the ride width so riders stay under the canopy.
- **Carousel seat:** white polaroid frame with a brass double ring (`0 0 0 5px #fff, 0 0 0 9px #f0c46a`). It always faces the viewer through the `--face` billboard rotation.
- **Inspector:** a white rounded toolbar showing per-type properties, then tools (forward, back, flip, duplicate, lock, delete, done).
- **Library tiles:** they lift and tilt -1.5° on hover, like peeling a sticker.

## Do's and Don'ts

- **Do** keep text berry ink on pastel. Primary buttons are pink with berry text.
- **Do** add new stickers as SVG with the white die-cut outline filter.
- **Don't** add glass/backdrop blur, gradient text, or neon glows.
- **Don't** add a second showpiece animation. The carousel owns motion; the sky stays slow and ambient (110s+ drift).
- **Don't** use spring/overshoot easing on UI transitions. Use `--ease-out` / `--ease-expo`.
