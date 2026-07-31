# Answer Sheet Marker

A single-file web app for marking multiple-choice (A–D) answer sheets from photos or scans, and exporting results to Excel.

**To use it: just double-click `index.html`** — it opens in your browser. Nothing to install; all marking happens on your computer (student images and PDFs never leave your machine). An internet connection is needed the first time per session to load the Excel-export and PDF-reading libraries; for image (JPG/PNG) uploads it still works offline and falls back to a CSV download.

## Workflow

1. **Set up the test** — enter the test title, number of questions (up to 100), and the answer key (type the letters, e.g. `ABCDA BCDAB`, or click the grid).
2. **Print answer sheets** — click *Print / save sheet as PDF* and print one A4 sheet per student. The four black corner squares are how the app aligns photos — students must not mark or fold over them. Students fill **one bubble completely** per question with a dark pen or pencil and write their name in the box.
3. **Upload** — drop the completed sheets onto the page. Two options:
   - **Individual images** (JPG / PNG) — one photo or scan per student.
   - **A single multi-page PDF** with **one student per page** — e.g. scan the whole class on a copier into one PDF and drop it in; every page is split out and graded automatically. A progress line shows which page is being read.

   Either way, photograph/scan each sheet flat, in decent light, with all four corner squares visible. Sideways or slightly tilted pages are handled automatically.
4. **Review** — each sheet shows the handwritten-name image (type the name next to it), the detected answers colour-coded against the key, and warnings for blank or double-marked questions. Click any answer chip to correct it. If the corner markers weren't found (busy background, glare), click *Adjust corners* and drag the four handles onto the black squares.
5. **Export** — click *Download Excel*. You get:
   - **Results** sheet: student name, score, percentage, list of questions wrong, and details (what they chose vs. the correct answer).
   - **Question Analysis** sheet: per question, how many got it right and the most common wrong answer — handy for spotting topics to re-teach.

## Tips for reliable scanning

- Photos of at least ~1000 px on the short side work well; any phone camera is fine.
- Avoid strong shadows across the sheet and avoid covering the corner squares with fingers.
- Half-hearted pencil ticks may be flagged as blank — students should fill the bubble fully.
