# Temporarily archived features

These features were paused at Jenna's request. The live site keeps muted Strudel screen recordings, but has no instrumental buttons, loaded audio player, or served instrumental WAVs.

## Restore instrumental playback and its original description together

From the project folder, run:

    python3 scripts/restore-optional-features.py --strudel-audio

This restores the three original play/pause controls, their audio files, the player script, and the exact previous description ending with the headphones invitation. The original control/description markup is preserved in `feature-manifest.json`; `about-before.html` is the full reference snapshot.

## Other independent restorations

    python3 scripts/restore-optional-features.py --playground-doodles
    python3 scripts/restore-optional-features.py --component-motion

The first restores only the camera and notebook markup. Its existing artwork and style rules remain available because the homepage still uses the same illustration family. The second removes the Component Properties motion archive flag; the original one-time implementation remains intact, and Naming System motion is unchanged.

The script works both in the source project (`dist/`) and in the root-level GitHub Pages export. It has no third-party Python dependencies. Review restored layouts before republishing, particularly if the page has changed since this snapshot.
