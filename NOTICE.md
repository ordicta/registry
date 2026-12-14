# Notices

## Technique discovery
Some techniques and extra implementations in this registry were found by browsing Blueprintbin (https://blueprintbin.com).
Blueprintbin was used only as a list of pointers: which techniques, repositories, commits and line ranges are worth reading.
Every card, summary, variant name, goal, pack, prompt and changelog entry here was written by the registry from the upstream
source code at the pinned commit. No Blueprintbin text, images or code is included. Cards found this way say so in their
Credits section and carry `discovered_via`.

A word-overlap check (`node scripts/similarity-check.ts <blueprintbin-checkout> --n 8`) is run before publishing such cards; it
flags any sentence that shares 8 or more consecutive words with Blueprintbin's content. The only matches allowed are file paths
and function names quoted from the upstream code itself.

## Upstream code
Cards cite open-source code by repository, commit, path and line range, with each repository's licence recorded per reference.
The code belongs to its authors under those licences; the registry links to it and does not copy it.
