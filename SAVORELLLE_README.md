# Savorelle Cinematic Frontend — Customization Guide

## 1. Hero Food Images (`/public/images/hero/`)

All hero stage assets live in `frontend/public/images/hero/`:

| File | Purpose | Status |
| --- | --- | --- |
| `pizza.png` | Scene 1 whole pepperoni pizza | Existing photo PNG |
| `pizza-slice.svg` | Scene 1 lifted slice | Vector cut-out placeholder (replace with `pizza-slice.png` if desired) |
| `pepperoni.svg` | Scene 1 floating pepperoni | Vector cut-out placeholder |
| `basil.svg` | Scene 1 floating basil leaf | Vector cut-out placeholder |
| `tomato.png` | Scene 1 floating tomato | Existing photo PNG |
| `burger.png` | Scene 2 assembled burger | Existing photo PNG |
| `bun-top.svg` | Scene 2 exploded top bun | Vector cut-out placeholder |
| `lettuce.png` | Scene 2 exploded lettuce | Existing photo PNG |
| `tomato-slice.png` | Scene 2 exploded tomato | Existing photo PNG |
| `cheese.png` | Scene 2 exploded cheddar | Existing photo PNG |
| `patty.png` | Scene 2 exploded patty | Existing photo PNG |
| `bun-bottom.svg` | Scene 2 exploded bottom bun | Vector cut-out placeholder |
| `wrapped-burger.svg` | Scene 2 end wrapped burger | Vector cut-out placeholder |
| `food.png` | Preloaded hero dish fallback | Existing photo PNG |
| `pasta-fork.svg` | Scene 3 twirling prawn pasta fork | Vector cut-out placeholder |
| `pasta-plate.svg` | Scene 3 plated finale | Vector cut-out placeholder |
| `pasta-dish.jpg` | Dish card & reservation backdrop | Existing photo JPG |

> If you swap any `.svg` placeholder for a high-resolution transparent `.png`/`.webp`, update the matching `src="/images/hero/..."` in `src/components/savorelle/HeroStage.jsx`.

---

## 2. Tweaking Scroll Length, Colors & Easing

- **Pinned Scroll Length**:
  In `src/components/savorelle/HeroStage.jsx`, edit:
  ```js
  const scrollEnd = isMobile ? '+=300%' : '+=500%';
  ```
- **Lenis Smooth Scroll**:
  In `src/components/savorelle/SavorelleExperience.jsx`, adjust `lerp: 0.08` (lower = smoother/heavier, higher = snappier).
- **Theme Colors**:
  - Primary dark surfaces & orange accent (`#0A0A0A`, `#141414`, `#F26B0F`, `#FF7F1F`, `#A1A1A1`) are configured in `tailwind.config.js` and `src/index.css`.
  - Scene background transitions (`#000000` → `#2E090C` → `#1F3D2B` → `#5C2408` → `#000000`) are animated on `bgRef` in `src/components/savorelle/HeroStage.jsx`.
- **Easing**:
  Modify the GSAP timeline eases (`power2.out`, `power3.out`, `back.out(1.4)`) in `src/components/savorelle/HeroStage.jsx`.
