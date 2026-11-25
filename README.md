# Valōr Atmosphere landing page

A single static page: `index.html`, `styles.css`, `main.js`, and the images in `assets/img`. No build step.

## Run it locally

```bash
python3 -m http.server 5178 --directory website
```

Then open http://localhost:5178. Opening the file directly also works, but the fonts and the mist canvas behave best when the page is served.

## What is on the page

The section order follows Website Brief v1, section 5. The staging borrows from the AYOCIN reference: a huge wordmark, one object in warm cream space, blurred sunlit shadows, pill buttons, hairlines and flat cards.

1. Hero: a drawn bronze and travertine diffuser in front of the huge VALŌR wordmark, with live mist rising from the crown.
2. The premise: the main line lights up word by word as you scroll, then three columns.
3. The four collections: Flow, Sanctuary, Restore and Enclosed. Enclosed carries the maroon accent.
4. Proof: the Confetti and Lace quote, set in type only.
5. Scent finder: three questions that lead to a collection and a unit. The answers fill in the enquiry form.
6. The diffusers: Dwell and Luxe, an in-room photo with a marker on the unit, a cold air nebulisation diagram, and a coverage calculator.
7. Atmosphere: a full-bleed photo with a slow zoom and a fog layer.
8. The evidence: three cited figures, and a "What we do not claim" list.
9. Sectors: five tiles. Clicking one fills in the enquiry.
10. How it works: four steps.
11. For Home: the prices.
12. Founding Partner Programme.
13. About.
14. Enquire.
15. Footer.

## Motion rules (from the brief)

- Nothing moves faster than 600ms. Motion eases out and never bounces. Content fades in rather than sliding.
- The one signature effect is mist. It is drawn on canvas and pauses when it is off screen.
- When prefers-reduced-motion is set, the page renders still.
- The page has none of the following: an autoplay video hero, a custom cursor, a loading counter, letter-by-letter text, sideways scrolling or sound.

## Before this goes live

- **Enquiry form.** Submitting currently opens the visitor's email app with a message addressed to info@valoratmosphere.com. To use Webflow forms or a CRM instead, change the `submit` handler at the end of `main.js`.
- **Evidence sources.** The cited figures name their sources but do not link to them yet. Add each source's URL; the brief says the link must be on the page.
- **Real photography.** Replace the Higgsfield images and clips with your own where you have them. The Confetti and Lace showroom photos belong in the Proof section, which is type-only for now so that no AI image is passed off as the client's shop.
- **Diffuser drawing.** The diffuser is a drawn stand-in. Swap in real product photography once the units are shot.
- **Legal pages.** Privacy, Terms and Cookies are listed in the footer but have no links yet.

## Images

| File | Source |
|---|---|
| `lobby.jpg`, `boutique.jpg`, `events.jpg`, `study.jpg`, `care.jpg`, `livingroom.jpg`, `oil.jpg` | Generated with Higgsfield (GPT Image 2.6), November 2026 |
| `wood.jpg`, `leaves-bw.jpg`, `bark-warm.jpg`, `lily.jpg`, `rosemary.jpg` | Taken from the photography in the ValorxEbonylife pitch deck |

## Video

| File | Where it plays | Source |
|---|---|---|
| `assets/video/atmosphere.mp4` | The full-width Atmosphere section | Kling 3.0 Pro, 10 seconds, started from `events.jpg` |
| `assets/video/boutique.mp4` | The "In the room" photo in the Diffusers section | Kling 3.0 Pro, 10 seconds, started from `boutique.jpg` |

Both clips are silent and were re-encoded to H.264, 4.2 MB and 2.5 MB. Each plays only while it is on screen. Before the end of a clip, a second copy fades in from the start, so the loop never shows a cut. With reduced motion the poster image shows instead. To swap a clip, replace the file and keep its name, or change the `<source>` in `index.html`.

## Optional extra

The hero deliberately keeps the drawn diffuser and live mist. If you would rather use a photograph there, this prompt is ready to paste into Higgsfield's Create Image (GPT Image 2.6).

**Hero photograph, 16:9**

```
A tall, slim cylindrical scent diffuser in warm bronze anodised aluminium, about waist height, topped with a pale travertine stone crown, standing alone on a pale limestone floor in the lower centre of an empty, quiet room with smooth cream lime-plaster walls. A thin, barely visible ribbon of fine white mist rises from a small opening in the stone crown and drifts gently to the left. Late afternoon sun from a tall window off frame on the right casts large, softly blurred shadows of window mullions and an olive branch across the plaster wall behind it. Warm cream, sand and honey tones, with deep espresso shadows in the corners. An architectural interiors photograph on a medium format camera, eye level, the object small and centred with a lot of empty wall above it, calm and still. The diffuser is plain, with no logos or writing.
```
