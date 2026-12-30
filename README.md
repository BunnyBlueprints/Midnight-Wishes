# HNY-Wishesh (Midnight Wish)

A free, zero-backend, shareable New Year 2027 surprise greeting web app.

## Features
- **Quick Setup Studio**: Enter recipient name, sender name, pick a relationship vibe, optionally customize the letter & 3 balloon wishes, and choose one of 4 finale videos with audio.
- **Zero-Backend Share Links**: All greeting data is encoded directly into the URL hash (`#w=...`) — no database, no sign-up, no cost.
- **Recipient Mode**: Shared links hide Edit, Make your own, and Share controls so recipients can only enjoy and replay the surprise.
- **Interactive Celebration Flow**: Light switch reveal → 2027 confetti surprise → ribbon wish envelope with typewriter letter → interactive Python-generated Wish Tree (`scripts/generate_newyear_tree.py`) → foil name balloons & Cheers toast → 3 poppable wish balloons → singing cat card (`cat-singing.mp3`) → fireworks finale with particle name & selected video.

## Run Locally
```bash
python3 -m http.server 4173
```
Then open `http://localhost:4173`.
