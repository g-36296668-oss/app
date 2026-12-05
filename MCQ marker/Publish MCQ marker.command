#!/bin/zsh
# One-click publish for the MCQ marker answer-sheet app.
# Double-click this file to copy your latest sheet into the website and push it live to Vercel.

SRC="/Users/hss/Desktop/MCQ marker/index.html"
REPO="/Users/hss/Desktop/app"
DEST="$REPO/marker/index.html"
LIVE="https://quizhub-sage.vercel.app/marker/"

echo "=============================================="
echo "    Publishing MCQ marker to your website"
echo "=============================================="
echo ""

# 1. Make sure the app file is where we expect
if [ ! -f "$SRC" ]; then
  echo "X  Can't find your app at:"
  echo "   $SRC"
  echo "   (Did the 'MCQ marker' folder get moved or renamed?)"
  echo ""
  read "?Press Return to close..."
  exit 1
fi

# 2. Copy the latest sheet into the website folder
cp "$SRC" "$DEST" || { echo "X  Could not copy the file."; read "?Press Return to close..."; exit 1; }
echo "OK  Copied the latest sheet into the website."

cd "$REPO" || { echo "X  Can't open the website folder at $REPO"; read "?Press Return to close..."; exit 1; }

# 3. Is there anything new to publish?
if git diff --quiet -- marker/index.html; then
  echo ""
  echo "-  Nothing to publish: the live site already matches your sheet."
  echo ""
  read "?Press Return to close..."
  exit 0
fi

# 4. Save a new version and upload it
STAMP=$(date "+%Y-%m-%d %H:%M")
git add marker/index.html
git commit -q -m "Update answer sheet marker ($STAMP)"
echo "OK  Saved a new version."
echo ""
echo "..  Uploading to GitHub..."
if git push -q origin main; then
  echo "OK  Done - your changes are on GitHub."
  echo ""
  echo ">>  Vercel will update the live site in a minute or two:"
  echo "    $LIVE"
else
  echo ""
  echo "X  Upload failed. If it mentions login / authentication, run this once"
  echo "   in Terminal, then double-click this file again:"
  echo "     gh auth login --hostname github.com --git-protocol https --web"
fi

echo ""
read "?Press Return to close..."
