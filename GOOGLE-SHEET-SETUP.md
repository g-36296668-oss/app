# Collecting topic results — setup guide

This lets your Quiz Hub send **anonymous** topic scores to a Google Sheet you own,
so you can see which topics students find hard.

No names, no roll numbers, no device IDs are collected. Each submission is just:

| time | quiz | topic | correct | total |
|---|---|---|---|---|
| 2026-08-01 09:14 | F2C5 | 5.3 Larutan / Solutions | 2 | 6 |
| 2026-08-01 09:14 | F2C5 | 5.1 Sifat Fizik Air | 5 | 6 |

---

## Step 1 — Make the sheet

1. Go to [sheets.new](https://sheets.new) — a blank spreadsheet opens
2. Rename it `Quiz Hub Results` (top left)

## Step 2 — Add the script

1. In the menu: **Extensions → Apps Script**
2. Delete whatever code is in the editor
3. Open `apps-script.gs` (in your app folder), copy **all** of it, paste it in
4. Click the 💾 save icon

## Step 3 — Publish it

1. Top right: **Deploy → New deployment**
2. Click the ⚙️ gear next to "Select type" → choose **Web app**
3. Fill in:
   - Description: `quiz collector`
   - Execute as: **Me**
   - Who has access: **Anyone** ← must be "Anyone", not "Anyone with Google account"
4. Click **Deploy**
5. Google will ask for permission:
   - **Authorize access** → pick your account
   - You'll see "Google hasn't verified this app" → click **Advanced** → **Go to Quiz Hub Results (unsafe)** → **Allow**
   - (This warning is normal. The "app" is your own script, running on your own sheet.)
6. Copy the **Web app URL**. It looks like:
   `https://script.google.com/macros/s/AKfycb..................../exec`

## Step 4 — Paste the URL into your hub

1. Open `collect.js` in your app folder
2. Find the first line: `const ENDPOINT = "";`
3. Paste your URL between the quotes:
   ```js
   const ENDPOINT = "https://script.google.com/macros/s/AKfycb..../exec";
   ```
4. Save

That's it. Commit and push, and results start arriving.

**While `ENDPOINT` is empty, nothing is sent at all** — so the site is safe to leave
as-is until you're ready.

---

## Reading the results

Your sheet gets two tabs:

**`Raw`** — every topic result as it arrives. You rarely need to look at this.

**`Topic Summary`** — the one you want. Rebuild it any time from the menu:
**Quiz Hub → Rebuild topic summary**

It ranks every topic across all students:

| quiz | topic | attempts | avg % | verdict |
|---|---|---|---|---|
| F2C5 | 5.3 Larutan / Solutions | 47 | 38% | Needs teaching |
| F2C1 | 1.1 Diversity of Organisms | 52 | 89% | Strong |

Sorted worst first, so your weakest topics are always at the top.

---

## Things to know

**It's a signal, not marks.** Students can retake quizzes, guess, or share a device.
Use it to decide what to re-teach, not to grade anyone.

**Quizzes without topic tags** send a single `(whole quiz)` row instead. That covers
Form 1, the SPM past papers, Heat, Waves and a few others — those files don't label
their questions by topic. If you want topic-level data for them, the questions would
need topic labels added first.

**Turning it off.** Set `ENDPOINT = ""` in `collect.js`, push, and collection stops
immediately.

**Deleting data.** It's your spreadsheet — delete rows or the whole file any time.

**If you later add student names**, you'd be holding personal data about minors, which
brings Malaysia's PDPA and your school's policy into play. The current setup avoids
that entirely by collecting nothing that identifies anyone.
