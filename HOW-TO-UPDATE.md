# How to update the quiz website

Website: https://app-xxxx.vercel.app
Files:   ~/Desktop/app

---

## The short version

Open Terminal, paste this one line, press Enter:

    cd ~/Desktop/app && git add -A && git commit -m "update" && git push

Wait 1 minute. Website is updated.

---

## The slow version

**1.** Make all your changes first — add folders, delete folders, edit `index.html`.

**2.** Open Terminal: `Command + Space` → type `Terminal` → Enter

**3.** Type this, press Enter. (Nothing appears. That's correct.)

    cd ~/Desktop/app

**4.** Type this, press Enter. (Nothing appears. That's correct.)

    git add -A

*Meaning: notice everything I changed.*

**5.** Type this, press Enter:

    git commit -m "updated quizzes"

*Meaning: save it. The words in quotes are just a note to yourself — change them to anything.*

**6.** Type this, press Enter:

    git push

*Meaning: send it to GitHub.*

**7.** Wait about 1 minute. Vercel rebuilds the site automatically. Refresh the page.

---

## Adding a new quiz

Two things must happen. The folder alone is not enough.

**Step A — put the folder in `~/Desktop/app`**

The folder must contain a file named exactly `index.html`.

**Step B — add a card to the homepage**

Open `index.html` in a text editor. Around line 296 you'll find:

    const QUIZZES = [

Each quiz is one line. Copy an existing line, paste it below, and change the parts:

    {t:"Chapter 6: Acids and Alkalis", s:"Form 2 Science · objective quiz", p:"f2c6/index.html", c:"Science F2", i:"🧪", n:"40 questions", lang:"EN"},

| Part | What it does |
|------|--------------|
| `t:` | Title shown on the card |
| `s:` | Small grey text underneath |
| `p:` | Your folder name + `/index.html` |
| `c:` | Which section it goes in |
| `i:` | An emoji |
| `n:` | e.g. `"40 questions"` |
| `lang:` | `"EN"`, `"BM"` or `"BM/EN"` |

**`c:` must be exactly one of these five:**

    Physics F5
    Physics F4
    Science F3
    Science F2
    SPM Past Paper

**Two rules that will silently break the site if you get them wrong:**

1. `p:` must match the folder name EXACTLY, including capital letters.
   `F5c5` and `F5C5` are different to the web server, even though your Mac
   treats them as the same. Copy-paste the folder name to be safe.

2. Every line needs a comma at the end — except the very last line before `];`

Then do "The short version" above to publish it.

---

## Removing a quiz

1. Delete the folder from `~/Desktop/app`
2. Delete its line from the `QUIZZES` list in `index.html`
3. Publish using "The short version"

---

## If something goes wrong

| Terminal says | What it means |
|---|---|
| `nothing to commit, working tree clean` | You didn't change anything. Not a problem. |
| `Everything up-to-date` | Already sent. Not a problem. |
| `Username for 'https://github.com':` | Type: `g-36296668-oss` then Enter |
| `Password:` | Paste your `ghp_` token. The screen stays blank while you paste — this is normal. Press Enter. |
| `Authentication failed` | Token expired. Make a new one (see below). |
| `command not found: ghp_...` | You pasted the token when it wasn't asking. Start again from step 3. |

**Making a new token:**

1. Go to https://github.com/settings/tokens
2. **Generate new token** → **Generate new token (classic)**
3. Name it `mac`, tick the **repo** checkbox, click **Generate token**
4. Copy the `ghp_...` code immediately — it is shown only once

---

## The easier way (no Terminal)

Install **GitHub Desktop** from https://desktop.github.com

Set up once:

1. Open it → **Sign in to GitHub.com** → your normal username and password
2. **File → Add Local Repository** → choose `Desktop/app` → **Add repository**

Then every update is:

1. Open GitHub Desktop — your changes are listed on the left
2. Type a short note in the box at the bottom left
3. Click **Commit to main**
4. Click **Push origin**

No tokens, no invisible typing.
