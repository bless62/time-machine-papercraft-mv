%%bash
# Set up a Colab GPU runtime (T4) to render the film with Chrome on the GPU. Sent with:
#   tools/colab.py exec -s mv --timeout 0 < tools/colab_setup.sh
# Steps: the NVIDIA GL/Vulkan user libraries that match the runtime's driver (Colab ships the kernel driver and CUDA
# only, so Chrome falls back to software without them), Google Chrome, Playwright, ffmpeg, the project from GitHub.
set -e
export DEBIAN_FRONTEND=noninteractive
nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
nproc; free -g | head -2
DRV=$(nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1)
MAJ=${DRV%%.*}
apt-get -qq update > /dev/null
apt-get -qq install -y vulkan-tools libvulkan1 "libnvidia-gl-$MAJ" > /dev/null 2>&1 || echo "WARNING: libnvidia-gl-$MAJ could not be installed"
dpkg -l | grep -E "libnvidia-gl|nvidia-.*-$MAJ" | awk '{print $2, $3}' | head -5
if ! command -v google-chrome > /dev/null; then
  wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
  apt-get -qq install -y /tmp/chrome.deb > /dev/null
fi
google-chrome --version
command -v ffmpeg > /dev/null || apt-get -qq install -y ffmpeg > /dev/null
pip -q install playwright==1.65.2
cd /content
if [ -d mv ]; then cd mv && git fetch -q && git reset -q --hard origin/main; else git clone -q https://github.com/bless62/time-machine-papercraft-mv.git mv && cd mv; fi
git log --oneline -1
npm ci --no-audit --no-fund > /dev/null 2>&1 && echo "three.js ready"
vulkaninfo --summary 2>/dev/null | grep -E "deviceName|driverName|apiVersion" | head -6 || true
echo SETUP-DONE
