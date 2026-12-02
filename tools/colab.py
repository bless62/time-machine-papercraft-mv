"""This project uses the shared multi-account wrapper for the official Google Colab CLI (google-colab-cli) instead of a
wrapper of its own: one OAuth login per Google account on this PC, shared by every project. COLAB_ACCOUNT=1 (default)
is the CLI's own keyring slot; COLAB_ACCOUNT=2, 3, ... have slots oauth_token_<n> and sessions in
~/.config/colab-cli/accounts/<n>/sessions.json. The wrapper lives at $COLAB_MULTI (default
~/.gemini/scripts/colab_multi.py). Run with the CLI's own Python:

    D:/DevTools/UV/tools/google-colab-cli/Scripts/python.exe tools/colab.py accounts            # who is signed in
    COLAB_ACCOUNT=4 ... tools/colab.py new -s mv-t4 --gpu T4                                     # session names carry the project
    COLAB_ACCOUNT=4 ... tools/colab.py release-orphans                                           # this account's orphans only
"""
import os
import runpy
import sys
from pathlib import Path

WRAPPER = Path(os.environ.get('COLAB_MULTI', Path.home() / '.gemini' / 'scripts' / 'colab_multi.py'))
if not WRAPPER.exists():
    sys.exit(f'[colab] the shared wrapper is not at {WRAPPER} (set COLAB_MULTI)')
if sys.argv[1:2] == ['release-orphans']:
    sys.argv[1] = 'unassign-orphans'
sys.argv[0] = str(WRAPPER)
runpy.run_path(str(WRAPPER), run_name='__main__')
