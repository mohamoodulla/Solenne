# Solenne Residences

Concept landing page for a fictional terraced residential development in Port d'Andratx, Mallorca. The hero tells the building's story on scroll, from a first pencil sketch to the finished home, using a film generated with Google Flow.

**Concept project:** the development, prices, people and addresses are invented for a portfolio case study.

## Run locally

It's a static site with no build step:

```bash
python3 -m http.server 4180
```

Then open http://127.0.0.1:4180.

## Stack
- HTML, CSS and vanilla JS
- [GSAP](https://gsap.com) with ScrollTrigger for the pinned scroll story and section motion
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Fonts: General Sans (Fontshare) and Playfair Display italic (Google Fonts)

## Structure
| Path | What it is |
|---|---|
| `index.html`, `styles.css`, `main.js` | The page |
| `DESIGN.md` | Type, colour, spacing, logo and motion map |
| `assets/keys/` | The five story keyframes (sketch, plan, structure, skin, home) |
| `assets/film/film.mp4` | The four Flow clips stitched into one film |
| `assets/frames/`, `assets/frames-sm/` | 253 scroll frames cut from the film (desktop and mobile) |
| `assets/story/` | Web-sized stills, used while frames load and for reduced motion |
| `assets/img/` | Interior and amenity photos |
| `assets/logo.svg`, `assets/favicon.svg` | Logo mark |

Respects `prefers-reduced-motion`: without motion, the story becomes a plain sequence of stills.
