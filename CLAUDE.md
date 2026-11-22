# Working in this repo

This is the CrossFit 239 demo site: three static pages built by
`node build.js` into `dist/`. README.md says which file changes what.

- Plain HTML, CSS and JavaScript. No packages, no framework, no build
  tools beyond `build.js`. The Cloudflare build must keep working with
  Node alone.
- Words and facts live only in `content.json`. Never write a price, time,
  review quote, coach name, phone number or claim about the gym that Vince
  or Ryker has not supplied; leave a `[VISIBLE BLANK]` instead. The build
  prints the blanks still open.
- Look settings (colors, corners, motion) live only in `settings.json`.
  Page structure is `template/page.js`, styles `template/site.css`,
  behaviour `template/site.js`.
- Photos: originals in `photos/originals/`, web copies in `photos/web/`
  made by `tools/prepare-photos.py`. No stock art, no illustrations, no
  emoji, no gradients.
- Dark text on green, always. Keep motion to the scroll-in rise and the
  button press, and keep it off under reduced motion.
- Run `node build.js` before committing and fix anything it reports. Check
  pages at 390 and 1280 px wide; Chrome and Playwright are available in a
  chat session for screenshots.
- The form stays in demo mode until a real endpoint exists.
