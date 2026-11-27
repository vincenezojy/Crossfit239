# CrossFit 239 website

A demo of a new website for CrossFit 239 in Fort Myers, FL. Three pages:
the homepage, a coaches page and a Learn More page. Plain HTML, CSS and
JavaScript. `node build.js` builds everything into `dist/`.

It is a draft: every page says so at the top, is kept out of search
engines, and the free-class form shows a thank-you message without sending
anything.

## Which file to open to change what

| You want to change | Open |
| --- | --- |
| Any words or facts: headline, prices, class times, hours, coach list and bios, links, form options, the Learn More text | `content.json` |
| Colors, how round the corners are, how much things move | `settings.json` |
| Which photos are used | `content.json` (photo file names) and the `photos/` folder, see below |
| Where the site is published | `settings.json` (`baseUrl`, `basePath`) |
| Page layout or structure | `template/page.js` |
| Styles | `template/site.css` |
| Motion and the form behaviour | `template/site.js` |

### content.json

Everything the visitor reads. Anything written in `[SQUARE BRACKETS]` is a
blank that still needs a real answer; the page shows it as a dashed tag so
nobody takes it for a fact. Fill it in or delete it.

- `home.headline` is the big line on the first screen. `home.headlineOptions`
  holds the other drafts; copy one across to swap.
- `coaches` is the list on the coaches page, in the order shown. Each coach
  has a `name`, an optional `role`, a `photo` file name and a `bio` as a
  list of paragraphs.
- `learnMorePage.sections` is the Learn More page. Delete the whole page by
  removing its link from `footer.learnMore`; the page itself does no harm.
- `home.form` holds the form labels, the class list, the optional day
  field (`dayLabel` and its hint `dayPlaceholder`; remove `dayLabel` to drop
  the field), the error and thank-you messages, and `dropIn`: the heading,
  intro and button the same form shows when someone arrives from "Book a
  drop-in". Blanks in any of these show as blanks, swap or no swap.
- `home.button` is the big button; `home.navButton` is the shorter label in
  the header and footer (leave it out to reuse `home.button`). Every button
  points at the one form. `home.dropIn.heroLink` is the small "Already do
  CrossFit?" link under the hero button; remove it to drop the link.
- `footer.photosNote` and `footer.gymSoftwareNote` are the two blanks printed
  in the footer; delete each once it is answered.
- A photo entry can carry a `position` such as `"30% 50%"` to say which part
  of the picture to keep when it is cropped. Only the direction that is
  actually cropped matters: a wide photo in the hero's 5:4 shape loses its
  sides, so the first number picks which side to keep.

### settings.json

```json
{
  "colors": { "green": "#0bc48f", "black": "#121613", "paper": "#ffffff", "mint": "#e4f8f0" },
  "corners": 70,
  "motion": 50
}
```

- `green` is the sign on the building. `black` is the text and the dark
  sections. `mint` is the pale background. Text on green is always dark.
- `corners`: 0 is square, 100 is full bubbles.
- `motion`: 0 turns all movement off. Anyone with reduced motion set on
  their device gets none regardless.

### Photos

- `photos/originals/` holds the photos as downloaded from the current site,
  at the largest size it served. Drop new originals in here.
- `photos/web/` holds the web-sized copies the pages use. After adding
  originals, run `python3 tools/prepare-photos.py` once to make them (needs
  Python 3 with Pillow; the build itself does not resize anything).
- Point at a photo from `content.json` by its `photos/web/` file name. A
  name that does not exist gets a grey box labelled with what belongs there,
  so you can see what is missing.

## Build and publish

```
node build.js
```

Everything lands in `dist/`. Pages are `/`, `/coaches/` and `/learn-more/`.
To build under a sub-path on the shared preview site, set `basePath` in
`settings.json` or run `BASE=/crossfit-239/ node build.js`.

On Cloudflare (Workers or Pages, static assets): build command
`node build.js`, output directory `dist`. There are no packages to install.
`dist/_headers` sets `X-Robots-Tag: noindex` and `dist/robots.txt` disallows
everything, so the draft stays out of search results.

## The free-class form

`template/site.js` reads `data-mode` on the form. `demo` (the default) shows
the thank-you message and sends nothing. `post` sends every field (name,
phone, class, day if the field exists, experience) as JSON to `data-endpoint`. Nothing on the receiving side exists yet; that is
the next job once Ryker approves the design.
