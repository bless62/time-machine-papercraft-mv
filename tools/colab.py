"""The official Google Colab CLI (`colab`, package google-colab-cli) for THIS project, with its own Google login and its own
session file, so another project on this PC that uses `colab` with a different Google account is never touched:
  - the OAuth token goes to its own keyring entry (service google-colab-cli, user oauth_token_time_machine) instead of
    the CLI's shared default entry;
  - sessions are kept in ~/.config/colab-cli/sessions-time-machine.json instead of the shared sessions.json.
Run it with the CLI's own Python (uv tool install google-colab-cli puts it there):

    D:/DevTools/UV/tools/google-colab-cli/Scripts/python.exe tools/colab.py usage        # first run: sign-in link + code
    D:/DevTools/UV/tools/google-colab-cli/Scripts/python.exe tools/colab.py new --gpu T4 -s mv
    $env:COLAB_ACCOUNT='2'; ... tools/colab.py usage                                     # a second Google account
"""
import os
import sys

import colab_cli.auth as auth

# COLAB_ACCOUNT=2 (or any name) selects another Google account for this project: its own login slot and session file
ACCOUNT = os.environ.get('COLAB_ACCOUNT', '').strip()
auth.KEYRING_USERNAME = 'oauth_token_time_machine' + (f'_{ACCOUNT}' if ACCOUNT else '')
SESSIONS = os.path.expanduser('~/.config/colab-cli/sessions-time-machine' + (f'-{ACCOUNT}' if ACCOUNT else '') + '.json')

from colab_cli.cli import main  # noqa: E402  (after the patch, so every token read and write uses this entry)

def release_orphans():
    """Unassign this account's runtimes that our session file does not know (an assignment whose reply was lost to a
    timeout keeps the account's one free GPU busy). Touches only this project's account and file."""
    import json
    from colab_cli.common import state
    known = set()
    if os.path.exists(SESSIONS):
        try: known = {v.get('endpoint') for v in json.load(open(SESSIONS)).get('sessions', {}).values()}
        except Exception: pass
    for a in state.client.list_assignments():
        if a.endpoint not in known:
            print(f'[colab] releasing orphaned runtime {a.endpoint}'); state.client.unassign(a.endpoint)


if __name__ == '__main__':
    if sys.argv[1:2] == ['release-orphans']:
        release_orphans(); sys.exit(0)
    sys.argv = [sys.argv[0], '--config', SESSIONS, *sys.argv[1:]]
    sys.exit(main())
