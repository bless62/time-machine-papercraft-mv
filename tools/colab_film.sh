%%bash
# Render the whole film on the Colab T4 in the background (the notebook connection may drop; the job keeps going):
#   tools/colab.py upload -s mv audio/song.mp3 /content/mv/audio/song.mp3      (the song and the lyrics stay private:
#   tools/colab.py upload -s mv out/lyrics.ass /content/mv/out/lyrics.ass        they go to this runtime, never to git)
#   tools/colab.py exec -s mv --timeout 120 --env PROCS=2 --env TABS=2 < tools/colab_film.sh
# Progress: out/film/job.log; the result: out/film/time_machine_1080.mp4 and _720.mp4.
set -e
cd /content/mv && git fetch -q && git reset -q --hard origin/main && git log --oneline -1
mkdir -p fonts ~/.fonts ~/.config/fontconfig out/film
get() { [ -s "$2" ] || curl -sSL -o "$2" "$1"; }
get 'https://github.com/google/fonts/raw/main/ofl/quicksand/Quicksand%5Bwght%5D.ttf' fonts/Quicksand.ttf
get 'https://github.com/google/fonts/raw/main/ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf' fonts/ZCOOLKuaiLe-Regular.ttf
get 'https://github.com/google/fonts/raw/main/ofl/gelasio/Gelasio%5Bwght%5D.ttf' ~/.fonts/Gelasio.ttf
get 'https://github.com/google/fonts/raw/main/ofl/gelasio/Gelasio-Italic%5Bwght%5D.ttf' ~/.fonts/Gelasio-Italic.ttf
printf '%s\n' '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>' \
  '<alias binding="same"><family>Georgia</family><prefer><family>Gelasio</family></prefer></alias></fontconfig>' > ~/.config/fontconfig/fonts.conf
cp fonts/*.ttf ~/.fonts/ && fc-cache -f > /dev/null
ls -la audio/song.mp3 out/lyrics.ass
cat > /tmp/film_job.sh <<EOF
cd /content/mv
python tools/film_render.py render --procs ${PROCS:-2} --tabs ${TABS:-2} ${ONLY:+--only $ONLY} ${LIMIT:+--limit $LIMIT} && \
python tools/film_render.py assemble --ass out/lyrics.ass --fonts fonts && echo FILM-DONE || echo FILM-FAILED
EOF
nohup bash /tmp/film_job.sh > out/film/job.log 2>&1 &
echo started
