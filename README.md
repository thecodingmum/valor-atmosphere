# Valōr Atmosphere landing page

A single static page: `index.html`, `styles.css`, `main.js`, `config.js`, and the images in `assets/img`. No build step.

Live at https://thecodingmum.github.io/valor-atmosphere/ until the domain is connected (see below). Anything pushed to `main` goes live within a minute or two.

## Run it locally

```bash
python3 -m http.server 5178 --directory website
```

Then open http://localhost:5178.

## Changing prices and post links

Open `config.js`. It holds the home prices (Dwell 300, Atrium 600, fragrance oil) and the links for the Instagram and LinkedIn posts in the Science section. Change the values between the quotes, save, and push. Every place on the page that shows them updates itself. A post card without a link shows "Link coming soon" and cannot be clicked.

## What is on the page

The section order follows Website Brief v1, section 5, with the changes from the November 2026 changes brief. The staging borrows from the AYOCIN reference: a huge wordmark, one object in warm cream space, blurred sunlit shadows, pill buttons, hairlines and flat cards.

1. Hero: the tagline, a drawn diffuser in front of the huge VALŌR wordmark, with live mist rising from the crown.
2. The premise: the main line lights up word by word as you scroll, then three columns.
3. The four collections: Flow State, Sanctuary, Restored (launching June 2027) and Enclosed (launching 13 February 2027). Enclosed carries the maroon accent.
4. Proof: the Confetti and Lace quote, set in type only.
5. Scent finder: three questions that lead to a collection and a unit, sized in m³. The answers fill in the enquiry form.
6. The diffusers: the Atrium photo leads, then the three models as a ladder from private to public. Dwell 300 and Atrium 600 have colour swatches that switch the photo. Concourse 1500 is marked as arriving in 2027 and has a "Register your interest" button. Below them: the nebulisation diagram and a coverage calculator that recommends a model from the room's volume.
7. Atmosphere: a full-bleed video with a fog layer.
8. Science: cards for the founder's Instagram and LinkedIn posts, two cited figures, a "What we do not claim" list, and the line on fragrance certificates (available on request).
9. Sectors: five tiles. Clicking one fills in the enquiry.
10. How it works: four steps.
11. For Home: home prices, including VAT.
12. Founding Partner Programme.
13. About: the text from the client's About brief (December 2026), ending with a VALŌR ATMOSPHERE sign off. The ® appears once in this section, in the "You know how a space" paragraph.
14. Enquire.
15. Footer: "Valor Atmospheres Limited, trading as Valōr Atmosphere" (the registered company name keeps no macron), the VAT registration number and the registered trade mark line.

## The diffuser ladder

| Model | Coverage | Floor area at a 3 m ceiling | Availability |
|---|---|---|---|
| VALŌR Dwell 300 | Up to 300 m³ | About 100 m² | Available now |
| VALŌR Atrium 600 | Up to 600 m³ | About 200 m² | Available now |
| VALŌR Concourse 1500 | Up to 1,500 m³ | About 500 m² | 2027 |

The calculator and finder use the same thresholds. They live at the top of the scent finder code in `main.js` (`UNIT`) and in `runCalc`.

## Motion rules (from the brief)

- Nothing moves faster than 600ms. Motion eases out and never bounces. Content fades in rather than sliding.
- The one signature effect is mist. It is drawn on canvas and pauses when it is off screen.
- When prefers-reduced-motion is set, the page renders still.
- The page has none of the following: an autoplay video hero, a custom cursor, a loading counter, letter-by-letter text, sideways scrolling or sound.

## Connecting valoratmosphere.com

Nobody needs to share a password. The domain owner adds these records in the DNS settings wherever the domain is registered:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | thecodingmum.github.io |

Remove any other A, AAAA or CNAME records on `@` and `www` first, for example a registrar's parking page.

Once the records are in:

1. In GitHub, under the organisation settings, Pages, verify `valoratmosphere.com`. GitHub gives a TXT record for the domain owner to add. This stops anyone else claiming the domain on GitHub.
2. In the repository, Settings, Pages, set the custom domain to `www.valoratmosphere.com`. GitHub then sends `valoratmosphere.com` to the www address too.
3. When the certificate is ready, usually within an hour, tick Enforce HTTPS.

Until the custom domain is set, the github.io address keeps working. Do not set it before the DNS records exist, or the live link will point at a domain that does not answer yet.

## Before this goes live

- **Enquiry form.** Submitting currently opens the visitor's email app with a message addressed to info@valoratmosphere.com. Test it end to end. To use Webflow forms or a CRM instead, change the `submit` handler at the end of `main.js`.
- **Acrylic panel.** The Atrium 600 card lists a customisable acrylic panel. The client will confirm this option before go-live. It is one line in `index.html`, marked with a comment.
- **Post links.** Add the Instagram and LinkedIn links in `config.js`.
- **Final prices.** Replace the placeholder home prices in `config.js`.
- **Refill timing.** The servicing interval was taken out until the wording is confirmed.
- **Restored scents and the Sanctuary launch date.** To follow from the client.
- **Evidence sources.** The two cited figures name their sources but do not link to them yet. Add each source's URL.
- **Legal pages.** Privacy, Terms, Cookies and Delivery and returns are listed in the footer but have no pages yet. The text needs to come from the client or their adviser.
- **Real photography.** Replace the Higgsfield images with your own where you have them. The Confetti and Lace showroom photos belong in the Proof section, which is type only for now so that no AI image is passed off as the client's shop.
- **Page speed.** The Atmosphere video (4.2 MB) only starts downloading when it reaches the screen. The poster image shows until then.

## Images

| File | Source |
|---|---|
| `atrium.jpg`, `dwell-silver.jpg`, `dwell-black.jpg` | Product photographs supplied by the client, November 2026 |
| `lobby.jpg`, `boutique.jpg`, `events.jpg`, `study.jpg`, `care.jpg`, `livingroom.jpg`, `oil.jpg` | Generated with Higgsfield (GPT Image 2.6), November 2026 |
| `wood.jpg`, `leaves-bw.jpg`, `bark-warm.jpg`, `lily.jpg`, `rosemary.jpg` | Taken from the photography in the ValorxEbonylife pitch deck |

## Video

| File | Where it plays | Source |
|---|---|---|
| `assets/video/atmosphere.mp4` | The full-width Atmosphere section | Kling 3.0 Pro, 10 seconds, started from `events.jpg` |

The clip is silent and re-encoded to H.264, 4.2 MB. It plays only while it is on screen. Before the end, a second copy fades in from the start, so the loop never shows a cut. With reduced motion the poster image shows instead.

The boutique clip that used to sit in the Diffusers section was removed, because it showed the old diffuser design.
