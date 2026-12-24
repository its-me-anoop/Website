# Design Language — "Kaleido"

A group of butterflies is a **kaleidoscope**, and Flutterly's mark is a
butterfly. The marketing site is one flock of thousands of small
butterflies, each cut from the logo's own blades. It arrives scattered,
sorts itself into the mark, and takes the shape of whatever the page is
about. That is the headline, "Your digital side, sorted.", acted out.

## The scenes

| Where | Scene | What the visitor can do |
|---|---|---|
| Home, opening and services | `scenes/swarm.ts` | Scroll to re-form the flock, move through it, tap to scatter it |
| Home, work | `scenes/gallery.ts` | Each project is a screen hinged like wings; choose one and it opens |
| Home and audit pages | `scenes/xray.ts` | A page pulled into its seven audit areas; point to lift a sheet, drag to turn |
| Home, process | `scenes/morph.ts` | Egg, caterpillar, chrysalis, butterfly, on a slider |
| Home, contact | `scenes/brief.ts` | Each service is a blade of the wing; the picks write the email |
| Inner page openings | `scenes/swarm.ts` through `Flock` | The page's own shape |

## Look

- **Ink** `#17104d` for text and rules. Grounds are flat: sky `#a3dcff`,
  brimstone `#ffe14d`, orange-tip `#ffae66`, hairstreak `#a9e6a4`,
  hawkmoth `#ffb8d6`, emperor `#d2c6ff`, paper `#fff8d9`. No gradients.
- `palettes.ts` pairs each ground with the wings that show against it,
  and `serviceLook` gives every service one shape and one palette. The
  matching page tones are in `sorted/ui/tones.ts`; keep the two together.
- **Anybody** for headlines. Emphasis is width (`font-stretch`), never
  italics. Letters in the opening and the footer widen near the pointer.
- **Hanken Grotesk** for everything read at length.
- **Corners** follow the logo's blades: two round, two pointed. Use
  `wing-corners` or `wing-corners-sm`, not a plain radius.

## Structure

- `engine/` knows nothing about Flutterly pages. `blades`, `formations`,
  `timeline`, `random` and `layout` are plain functions and values with
  unit tests; `Stage` owns the renderer, clock, pointer, resizing and
  clean-up.
- `scenes/` each implement `StageScene` and only draw themselves. A new
  scene is a new `SceneFactory`; `Stage` does not change.
- `StageCanvas` joins the two to React. A page passes `controls`, a plain
  object the scene reads each frame, so a scene never imports a page.

## Rules

1. **Scenes are decoration.** Canvases are `aria-hidden`. Everything a
   scene says or does is also in ordinary, keyboard-operable content.
2. **Nothing loads early.** three.js and a scene are fetched when the
   scene comes within 300px of the window, and not at all without WebGL.
   The `fallback` shows until then.
3. **Nothing runs unseen.** A stage stops off screen and in hidden tabs,
   and lowers its own resolution on a device that cannot keep up.
4. **Reduced motion** gets one finished frame, never a slower animation.
5. **Words stay clear of wings.** `npm run test:contrast` measures text
   against what is really painted behind it, at five sizes.
6. `compact` means a small or touch device: draw less. `stacked()` means
   a one-column layout: place things differently. A tablet on its side is
   the first and not the second.
7. The stacking query is in both `engine/layout.ts` and `kaleido.css`; a
   test fails if they differ. `wide:` is its opposite in Tailwind.
