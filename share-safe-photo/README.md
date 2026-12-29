# Share-Safe Photo

**[Open the tool](https://yourownaiguru-jpg.github.io/personal-tools/share-safe-photo/)**

Check what a photo reveals before you post it. Remove hidden location data, hide faces or anything else, and
download a clean copy. No login, no ads, no tracking. Your photo is never uploaded and never saved.

## What it does

- **Shows what is hidden in the photo.** Phones put the exact GPS location, the phone model, the date and
  time and sometimes an owner name inside a JPG. The tool reads these and lists them, so you can see why it matters.
- **Finds faces and hides them.** A small face finder marks the faces. Tap a box to switch it on or off, or drag
  on the photo to hide anything else, such as a house number, a number plate or a school name.
- **Three ways to hide:** a solid block (safest), pixelate, or blur.
- **Saves a clean copy.** Pick a size (original, 2048, 1080 or 720 px) and JPG or PNG. The copy has no location,
  camera or date data, and the hidden areas are baked into the pixels, so nobody can undo them.

## How it works

| Step | How |
|---|---|
| Read the hidden data | `app.js` reads the JPG's EXIF block bytes directly (GPS, make, model, date, owner, serial, XMP and IPTC markers). Nothing is sent anywhere. |
| Remove it | The photo is drawn onto an HTML canvas and exported again. A canvas holds only pixels, so the metadata is left out. |
| Find faces | MediaPipe's BlazeFace short-range model runs in the browser through WebAssembly. It is a small vision model, not a language model. The photo is scanned whole and again in four overlapping tiles to catch small faces. |
| Hide | The chosen style is drawn over each switched-on box at export time, at the export size. |

## Privacy

- The photo is read into memory in the tab and nowhere else. There is no upload code and no analytics.
- No cookies, no `localStorage`, no IndexedDB, no caches, no service worker. Closing the tab erases everything.
  The **Clear photo** button also drops it right away.
- The page carries a Content-Security-Policy that lets the browser load files only from this site. The face
  model and its runtime are bundled in `vendor/`, so no outside request is needed, and the browser refuses
  any other connection. You can open the Network tab to check.

## Limits

- Face finding is a helper, not a guarantee. Tiny faces, faces turned away or covered, and faces in very dark
  photos can be missed. Always look at the result, and drag a box over anything that was missed.
- The face finder is tuned for faces within a couple of metres of the camera. Faces far away in a group photo
  may need a hand-drawn box.
- Hidden data is listed for JPG files only. For PNG and WebP the clean copy still contains no metadata, but the
  tool cannot list what was in them. HEIC (iPhone "High Efficiency") photos are not opened by most browsers:
  share them as JPG first.
- The tool hides what is in the picture. It cannot know what else a post gives away, such as a caption.

## Files

| File | What it is |
|---|---|
| `index.html` | The page and its styles |
| `app.js` | Everything else: metadata reader, face finding, hiding, saving |
| `vendor/` | MediaPipe Tasks Vision (Apache-2.0) and the BlazeFace model, see `THIRD_PARTY.md` |
