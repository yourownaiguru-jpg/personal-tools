# Document Scanner

Take a photo of a school form, bill, certificate or ID copy, and turn it into a clean, flat scan. Save it as a
PDF (one or many pages) or as a JPG. No login, no ads, no tracking: everything runs in the browser tab and the
photo never leaves your device.

## What it does

- **Choose or drop a photo** (JPG, PNG or WebP, up to 40 MB), or take one with the phone camera. Phone rotation
  is applied automatically. HEIC photos get a friendly message explaining how to get a JPG.
- **Finds the page for you.** It makes a first guess at the four corners. If the guess is off, drag the round
  handles (big enough for a thumb). A magnifier shows the spot under your finger. Keyboard users can press 1 to 4
  to pick a corner and use the arrow keys.
- **Straightens the page** to a flat rectangle. An "A4 shaped" option fixes the page proportions.
- **Four looks:** Original colour, Clean scan (shadows removed, paper whitened, colour kept), Grayscale, and
  Black and white (best for text). Brightness and contrast sliders, and rotate left or right.
- **Many pages:** add another page, see thumbnails, move pages up or down, delete a page, download one page as
  JPG.
- **Download PDF** with all pages (A4 pages, or the same shape as each scan). The file is always called `scan.pdf`.

## How it works

Everything is plain JavaScript in `app.js`, with no libraries and no build step.

1. The photo is shrunk, turned to grey and blurred. The brightest large blob is taken to be the paper, and its
   outline is reduced to four corners. If nothing sensible is found, the whole photo is used with a small margin.
2. The four corners define a perspective transform (a homography, solved directly). Each pixel of the flat page
   is looked up in the photo with bilinear sampling. The long side is capped at about 2200 pixels.
3. "Clean scan" estimates the paper colour at every point (a wide maximum filter, then smoothing) and divides it
   out, which removes shadows and uneven light. Black and white then applies a threshold to that flattened image.
4. The PDF is written by a small PDF writer in the page. Each page is a JPEG stored as is, with a correct
   cross-reference table. No PDF library.

## Privacy

- The photo is read in this tab only. Nothing is uploaded and nothing is saved: no cookies, localStorage,
  sessionStorage, IndexedDB, caches or service workers.
- A Content Security Policy in `index.html` blocks every network request except files from the same site, so the
  page could not send your photo anywhere even by mistake.
- "Clear everything" drops all pages from memory. This also happens when you leave or close the tab.
- Saved files are redrawn from pixels, so the location and camera details inside the original photo are not copied.

## Limits

- Finding the page works best on a light page against a darker, plain surface. On a white table, or with a very
  busy background, set the corners by hand.
- The page shape is worked out from the corners, so a steep angle can give slightly wrong proportions. Use
  "A4 shaped" for standard forms.
- Very large photos are shrunk to 3500 pixels on the long side before work starts, to keep phones from running out
  of memory.
- HEIC photos are not supported by browsers. Choose "Most Compatible" in the iPhone camera settings, or share as JPG.
- It does not read the text (no OCR), so the PDF cannot be searched.

## Running it

It is a static folder. Open it through any static server, for example `python3 -m http.server` inside
`document-scanner/`, and visit `index.html`.
