# Design System Strategy: The Gilded Excess

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Sovereign’s Descent."** 

This is not a system of restraint; it is a system of curated maximalism. We are moving beyond the sterile "flat" web to an era of Digital Baroque. We celebrate the tension between high-fashion luxury and the "grimdark" reality of a decaying empire. By utilizing intentional asymmetry, we reject the predictable grid in favor of a cinematic, editorial layout that feels like a sacred relic or a high-end fashion lookbook from the 41st millennium.

**Visual Thesis:** 
The interface should feel "heavy" yet "electric." We achieve this through the contrast of ancient, bone-like textures against synthetic, neon-pink luminals. We break the template look by overlapping ornate gold accents over dark, textured surfaces and using massive typographic scales that demand attention.

---

## 2. Colors
Our palette reflects the duality of the Emperor’s Children: royal heritage and sensory obsession.

- **Primary (`#e9b3ff`, `#60267c`):** Use for high-level branding and moments of regal focus.
- **Secondary (`#e9c176`, `#604403`):** This is your "Brass/Gold." It is used for structural flourishes and high-tier calls to action.
- **Tertiary (`#ffb0c8`, `#840045`):** The "Shocking Pink." This is our "sensory overload" color. Use it for active states, notifications, and glow effects.
- **Neutrals (`#131313`, `#f5f5f0`):** The Gunmetal and Bone. These provide the grim backdrop and the legible content layer.

### The "No-Line" Rule
Traditional 1px solid borders are strictly forbidden for sectioning. They represent a "standard" UI that we must transcend. To define space, use:
1.  **Background Shifts:** Transition from `surface` to `surface-container-low` to define a sidebar.
2.  **Shadow-Glows:** Use a faint `tertiary-container` glow to define the edge of a section rather than a line.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical, lacquered panels. 
- **The Base:** Always starts at `surface-dim` (`#131313`).
- **The Inset:** Use `surface-container-lowest` for areas that should feel "carved out."
- **The Raised:** Use `surface-container-high` for interactive panels.
- **Layering:** An `on-surface` element should never sit on a flat background. It should sit on a layered container that creates a sense of depth and "excess."

### Signature Textures & Gradients
Standard flat backgrounds are prohibited for primary CTAs. Instead, apply a **Subtle Noise Texture** (2-3% opacity) over a gradient transitioning from `primary-container` to `on-primary-fixed-variant`. This creates a "velvet" or "brushed metal" feel.

---

## 3. Typography
The typography is an exercise in "Cinematic Gothic."

- **Display & Headline (Noto Serif / Cinematic Serif):** Use these at large scales (Display-LG). These fonts should feel etched into stone. Use wide letter-spacing (tracking) for a more premium, editorial feel. 
- **Body & Labels (Inter / Source Sans Pro):** These are the "Tactical" layer. They provide the necessary clarity amidst the ornate chaos. Keep body text at `body-md` for high information density, typical of imperial records.
- **The Contrast:** Always pair a `display-lg` heading in Bone (`on-surface`) with a `label-sm` sub-header in Pink (`tertiary`). This high-contrast pairing is the signature of our brand identity.

---

## 4. Elevation & Depth
We reject traditional "drop shadows" in favor of **Tonal Layering and Luminescence.**

- **The Layering Principle:** Stacking is our primary tool. A `surface-container-highest` card sitting on a `surface-container-low` section creates a natural, sharp elevation that feels architectural.
- **Ambient Glows:** Floating elements (like Modals or Tooltips) must use a glow rather than a shadow. Use the `tertiary` or `secondary` token at 10% opacity with a 40px blur to simulate a neon or brass reflection on the surface below.
- **The "Ghost Border" Fallback:** If a boundary is required for accessibility, use the `outline-variant` token at 15% opacity. This creates a "whisper" of a border that guides the eye without cluttering the aesthetic.
- **Glassmorphism:** For top navigation and floating HUD elements, use `surface-container` with 80% opacity and a `20px` backdrop-blur. This suggests a "hololith" display floating over the dark gunmetal interface.

---

## 5. Components

### Panels & Cards
- **Visuals:** Hard 0px corners. Use a `secondary` (Gold) bevel on the top-left and bottom-right corners only to create an asymmetrical, ornate look.
- **Dividers:** Forbid the use of line dividers. Use `24px` or `32px` of vertical whitespace or a subtle shift to `surface-container-lowest`.

### Buttons
- **Primary:** Background of `primary-container`, text in `on-primary`. On hover, add a `0px 0px 15px` outer glow using the `tertiary` (Pink) token.
- **Secondary:** Transparent background, `secondary` (Gold) ghost border (20% opacity). On hover, the border becomes 100% opaque and the text glows.
- **Interaction:** Every click should feel "heavy." Implement a subtle scale-down (0.98) on click to simulate the physical resistance of a mechanical switch.

### Inputs & Fields
- **Style:** Underline only. Use `outline-variant` for the default state. Upon focus, the underline transforms into a `secondary` (Gold) bar with a `tertiary` (Pink) "spark" at the cursor point.
- **Error States:** Use the `error` token, but pair it with a "glitch" animation—a slight horizontal shake to simulate a failing vox-link.

### Additional Component: The "Filigree Ornament"
- Use `secondary` SVG flourishes in the corners of major containers. These are purely decorative and should be placed asymmetrically to break the "digital box" feel.

---

## 6. Do's and Don'ts

### Do:
- **Embrace Asymmetry:** Place a large heading off-center. Let an image overlap a container edge.
- **Use High Contrast:** Place Bone-white text directly against the Gunmetal background for maximum drama.
- **Layer Textures:** Use a subtle grain or "noise" overlay on all `surface` containers to avoid a "plastic" look.

### Don't:
- **Don't use Rounded Corners:** This system is sharp, jagged, and aggressive. `0px` radius is the law.
- **Don't use Centered Layouts:** Unless it is a splash screen, keep layouts left-aligned or staggered to maintain an editorial "lookbook" feel.
- **Don't use Default Shadows:** If it looks like a standard Google Material shadow, delete it. Use glows or tonal shifts instead.
- **Don't Crowd the Filigree:** Ornate elements should feel like a reward for the eye, not a distraction from the content. Use them sparingly at the "edges" of the experience.