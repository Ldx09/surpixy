# Task 010: Render the hero film in Blender

Phase 4 (Jan 5 to Jan 18). Owner: Antigravity, running on LDX's computer.
Review: Claude, then LDX.

## Goal

The box-opening frame sequence for the homepage hero, made entirely from a
script so it can be re-rendered at any time. Read the film section of
`docs/DESIGN.md` first.

## Setup (LDX, once)

Install Blender (free, blender.org), version 4.2 LTS or newer.

## Do

1. Write `tools/film/build_scene.py`, run with
   `blender --background --python tools/film/build_scene.py`. It builds:
   - A kraft mailer box, 12 x 9 x 4 inches, with a hinged lid. Cardboard
     from a procedural material: base #C9A57E, fine fiber noise, slight
     edge darkening, a faint corrugation ridge on cut edges.
   - The Surpixy label on the lid from `public/brand/label.svg`: Harbor
     #2D55C8 ink, uncoated paper look.
   - White tissue paper inside, softly creased (a displaced plane is enough).
   - A pale surface (#EEF0F3), very slightly rough.
   - One large soft area light from camera-left (the window), a white bounce
     card on the right, and a small warm light inside the box that brightens
     as the lid opens.
   - Camera: 50mm, f/2.8, starts about 45 degrees above, front-left; eases
     down toward the opening over the last third.
2. Animate over 240 frames (landscape 16:9) with eased motion only:
   - 0 to 40: still, closed
   - 40 to 140: lid opens to about 110 degrees
   - 120 to 180: tissue folds open
   - 160 to 240: camera moves in, inner light rises to fill the frame
3. Render with Cycles, denoising on, 128 samples or whatever keeps a frame
   under about 90 seconds on this machine. Landscape at 1920x1080, then a
   portrait cut at 1080x1350 with every second frame (120 frames).
4. Convert to WebP, quality 78, into `public/film/landscape/0001.webp` and
   `public/film/portrait/0001.webp`, and so on. Landscape total under 15 MB,
   portrait under 6 MB.
5. Render one still of the closed box at frame 1 in both cuts:
   `public/film/poster-landscape.webp` and `public/film/poster-portrait.webp`.

## Don't

- No products, logos or brands other than Surpixy's in the scene.
- No AI-generated images or video.
- Don't commit the `.blend` file or raw PNG frames; commit the script and
  the final WebP frames only.

## Done when

- Three stills attached to the pull request: frame 1, 120 and 240.
- A 6-second MP4 preview of the whole sequence attached.
- Both folders are within their size budgets.
- LDX looks at the preview and says it looks real.
