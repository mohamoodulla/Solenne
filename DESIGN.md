# Solenne Residences — Design System

Direction: a calm editorial real-estate site (typography taken from Stellar Management) with a warm sandstone and terracotta palette and a chaptered scroll story (inspired by ORVAE). The site is light only, with one dark band (key figures and the footer).

## Typography (from stellarmanagement.com, measured)
| Role | Font | Size (desktop → mobile) | Weight | Line-height | Tracking |
|---|---|---|---|---|---|
| Display / H1 | General Sans | clamp(44px, 7vw, 112px) | 500 | 0.9 | -0.04em |
| Accent word (inside headlines) | Playfair Display *italic* | same as parent | 500 | inherit | -0.03em |
| H2 | General Sans | clamp(28px, 3.6vw, 56px) | 500 | 1.05 | -0.03em |
| H3 | General Sans | 16–20px | 500 | 1.25 | -0.01em |
| Body | General Sans | 15–17px | 500 | 1.5 | 0 |
| Eyebrow / label | General Sans | 12px, UPPERCASE | 500 | 1.5 | 0.04em |
| Big numbers | General Sans | clamp(40px, 5vw, 72px) | 400 | 0.9 | -0.04em |

Rule: every headline is General Sans with one or two words set in Playfair italic (*home*, *sketch*, *light*). Never set a full headline in serif.

Sources: General Sans from Fontshare (free); Playfair Display 500 italic from Google Fonts.

## Color
| Token | Hex | Use |
|---|---|---|
| --paper | #F4EDE3 | page background |
| --sand | #E7DACA | cards, image placeholders, dividers on dark |
| --line | #D6C6B2 | hairlines |
| --ink | #181513 | text (Stellar's ink) |
| --ink-2 | #5E544B | secondary text (meets 4.5:1 on paper) |
| --terracotta | #A9482A | links, active chapter, focus ring |
| --copper | linear-gradient(90deg,#B35A33,#D99566) | wordmark only |
| --night | #1F1A16 | dark band background |
| --on-night | #F4EDE3 | text on night |

## Space, shape, motion
- 8px spacing scale; section padding is clamp(96px, 14vw, 200px) top and bottom; page gutter is clamp(20px, 4vw, 56px).
- Radius: 2px on images, 999px on pill buttons (Stellar/ORVAE pills).
- Buttons: pill with 1px ink border, 12px uppercase label; on hover it fills with ink.
- Motion: GSAP ScrollTrigger and Lenis. Easing is `power3.out`, reveals take 0.9s with a 24px rise. The story canvas is scrubbed (`scrub: 0.5`). Under `prefers-reduced-motion` there's no pinning or scrubbing, and the stills are shown in order.
- Focus: 2px terracotta outline with a 3px offset on everything focusable.

## Logo
`assets/logo.svg` — a low terracotta sun over three stepped terraces (the building in section), with the wordmark "Solenne" in General Sans 500, −0.045em. In the page the mark is an inline `<symbol id="mark">`; its bars use `currentColor` so it works on paper and on night. Favicon: `assets/favicon.svg`.

## Motion map (GSAP ScrollTrigger + Lenis, all off under prefers-reduced-motion)
| Section | Motion |
|---|---|
| Hero / story | Pinned film scrub (253 frames), chapter text crossfades, rail fades in after the intro |
| Statement | Words light up one by one with scroll; inline photo pills grow open |
| Residences | Cards stagger up; photos drift inside their frames; hover lift |
| Living | Tiles unmask from the bottom; photo parallax; captions rise |
| Location | Rows slide in; hovering or tapping a row swaps the photo; the photo opens like a window |
| Key figures | Count-up numbers |
| Progress | Timeline line draws up to "Now"; milestones pop in |
| Enquire | Copy and form rise in; residence CTAs pre-select the form |
| Footer | CTA rises; outlined wordmark slides sideways with scroll |
| Global | Magnetic primary buttons (mouse only), nav hides on scroll down and returns on scroll up, mobile sticky CTA |
