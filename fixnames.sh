shopt -s nullglob
for f in [0-9]*-a[0-9]*.mp3 [0-9]*-audio.json; do t="${f#*-}"; mv -f "$f" "$t"; done
git config user.name hikma-bot
git config user.email alhekmaazhrycenter1@gmail.com
git add -A
git commit -m "fix audio file names" || exit 0
git push
