%%bash
# Render the whole film on the Colab T4. The song and the lyrics stay private: they go to this runtime, never to git.
#   tools/colab.py upload -s mv audio/song.mp3 /content/song.mp3        (the upload cannot make folders: copied in below)
#   tools/colab.py upload -s mv out/lyrics.ass /content/mv/out/lyrics.ass
#   tools/colab.py exec -s mv --timeout 0 < tools/colab_film.sh
# The job runs in the foreground (a busy kernel is not reclaimed as idle; if the connection drops it keeps running):
# progress in /content/job.log; the result: out/film/time_machine_1080.mp4 and _720.mp4.
# On a 2-vCPU T4 runtime 1-2 processes x 1 tab are fastest (~3.4 fps); more tabs only fight over the CPUs.
exec > >(tee -a /content/job.log) 2>&1
echo "== film $(date)"
cd /content/mv && git fetch -q && git reset -q --hard origin/main && git log --oneline -1
mkdir -p fonts ~/.fonts ~/.config/fontconfig out/film
get() { [ -s "$2" ] || curl -sSL -o "$2" "$1"; }
get 'https://fonts.gstatic.com/s/cormorantgaramond/v21/co3smX5slCNuHLi8bLeY9MK7whWMhyjYrGFEsdtdc62E6zd5LDfOjw.ttf' fonts/CormorantGaramond-SemiBoldItalic.ttf
get 'https://github.com/google/fonts/raw/main/ofl/mashanzheng/MaShanZheng-Regular.ttf' fonts/MaShanZheng-Regular.ttf
get 'https://github.com/google/fonts/raw/main/ofl/gelasio/Gelasio%5Bwght%5D.ttf' ~/.fonts/Gelasio.ttf
get 'https://github.com/google/fonts/raw/main/ofl/gelasio/Gelasio-Italic%5Bwght%5D.ttf' ~/.fonts/Gelasio-Italic.ttf
printf '%s\n' '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>' \
  '<alias binding="same"><family>Georgia</family><prefer><family>Gelasio</family></prefer></alias></fontconfig>' > ~/.config/fontconfig/fonts.conf
cp fonts/*.ttf ~/.fonts/ && fc-cache -f > /dev/null
mkdir -p audio && { [ -s audio/song.mp3 ] || cp /content/song.mp3 audio/song.mp3; }
ls -la audio/song.mp3 out/lyrics.ass || exit 1
T0=$(date +%s)
python tools/film_render.py render --procs 2 --tabs 1 \
  && python tools/film_render.py assemble --ass out/lyrics.ass --fonts fonts \
  && echo "FILM-DONE in $(( $(date +%s) - T0 )) s" || echo FILM-FAILED
grep -h "warm-up\|fps\|PAGE ERRORS" out/film/segs/proc*.log | tail -24
