# Photo Palette

A free tool that turns a photo into a palette of its main colours. Pick a photo of a saree, a room, a sunset or a
painting and get 3 to 8 colours with HEX, RGB, HSL and CMYK codes and friendly names. It works with
[Colour Studio](../colour-studio/), which shows colour combinations and previews for painting, interiors and fashion.

## What it does

- **Dominant colours.** Choose 3 to 8 (5 by default). Each colour shows its share of the photo. Photos with fewer
  distinct colours give fewer.
- **Codes and names.** HEX, RGB, HSL and CMYK for each colour, with a copy button for each code. CMYK is an
  on-screen estimate worked out from RGB, so test a physical sample before you buy paint or fabric. The name is the
  nearest match from a built-in list of about 175 names, including Indian names such as kumkum, haldi, mehendi green,
  peacock blue and sindoor.
- **Eyedropper.** Tap or click the photo to read any single colour, then add it to the palette. Keyboard users can
  move the pointer with the arrow keys and press Enter.
- **Ideas.** Short suggestions for painting, interiors and fashion based on your colours.
- **Harmony helpers.** Complementary, analogous and triadic colours for any colour in the palette.
- **Contrast check.** WCAG contrast ratio for any two palette colours, with pass or fail for normal and large text.
- **Export.** Copy a HEX list, download a PNG strip, or download CSS variables. File names are generic
  (`palette.png`, `palette.css`).

## Privacy

The photo is read in your browser and never leaves the tab. The page loads only its own files, has a strict
Content Security Policy, and uses no analytics, cookies, local storage, caches or service workers. The photo is cleared
when you press Clear photo or leave the page. No AI service is used.

## How the colours are found

The photo is shrunk to about 200 pixels, fully transparent pixels are ignored, and the pixels are grouped with
k-means in CIE Lab, a space where distances are closer to how colours look. Near-duplicate groups are merged, tiny
specks are dropped, and the rest are sorted by share. The random start is seeded, so the same photo always gives the
same palette. Names are matched by nearest distance in Lab.

## Files

- `index.html`: page, styles and the Content Security Policy
- `app.js`: the interface (ES module, no dependencies)
- `color.js`: colour maths and palette extraction (no DOM, so it can be imported in Node)
- `names.js`: the colour name list

There is no build step. To run it locally:

```sh
cd photo-palette && python3 -m http.server 8000   # then open http://localhost:8000
```

(Serve it over HTTP; ES modules do not load from a `file://` page.)

## Limits

- HEIC photos are not supported by browsers in general. Export the photo as JPG first.
- Photos are limited to 40 MB. Animated GIFs use their first frame.
- Colour names are friendly hints, not standards.
