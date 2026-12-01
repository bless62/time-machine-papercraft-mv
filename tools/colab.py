"""The official Google Colab CLI (`colab`, package google-colab-cli) for THIS project, with its own Google login and its own
session file, so another project on this PC that uses `colab` with a different Google account is never touched:
  - the OAuth token goes to its own keyring entry (service google-colab-cli, user oauth_token_time_machine) instead of
    the CLI's shared default entry;
  - sessions are kept in ~/.config/colab-cli/sessions-time-machine.json instead of the shared sessions.json.
Run it with the CLI's own Python (uv tool install google-colab-cli puts it there):

    D:/DevTools/UV/tools/google-colab-cli/Scripts/python.exe tools/colab.py usage        # first run: sign-in link + code
    D:/DevTools/UV/tools/google-colab-cli/Scripts/python.exe tools/colab.py new --gpu T4 -s mv
"""
import os
import sys

import colab_cli.auth as auth

auth.KEYRING_USERNAME = 'oauth_token_time_machine'
SESSIONS = os.path.expanduser('~/.config/colab-cli/sessions-time-machine.json')

from colab_cli.cli import main  # noqa: E402  (after the patch, so every token read and write uses this entry)

if __name__ == '__main__':
    sys.argv = [sys.argv[0], '--config', SESSIONS, *sys.argv[1:]]
    sys.exit(main())
