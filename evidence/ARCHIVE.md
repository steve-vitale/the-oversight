# Evidence archive (2026-12-16)

Steve chose, 2026-12-16, in chat: archive the raw sim output and stop its
growth ("Archive + stop growth").

## What moved

`evidence/` had grown to 32.7 GB in 110,000 files, 29.3 GB of it raw per-seed
sim JSON that no test read. On 2026-12-16 the raw sim files (json, jsonl,
ndjson, log, txt, csv, tsv, out, gz) were removed from the working tree, except:

- every note, screenshot, recipe and page (md, html, png, js, ...);
- every folder a script on the green list, the god-path tests, the policies or
  the standing tools names (`scripts/evidence-keep-folders.txt`);
- the two active days, `2026-12-15/` and `2026-12-16/`.

Nothing was rewritten in history: every removed file is still in git at
commit 718d04022c and before.

## How to get a file back

- One file or folder from git:
  `git checkout 718d04022c -- evidence/<date>/<topic>/`
- Without git: `D:\oversight-evidence-archive\evidence-full-at-718d04022c.tar.gz`
  (2.35 GB, gzip-tested, the whole `evidence/` tree at that commit;
  `SOURCE-COMMIT.txt` beside it names the commit).

## The rule from now on

Sims write their raw per-seed output outside the repo (a temp or D: folder)
and commit a README plus a gzipped summary. `scripts/test-evidence-size.js`
(quick) rejects a raw file over 256 KB, a gzip over 8 MB, and more than 10 MB of
raw files in one `evidence/<date>/<topic>/` folder. Files committed before the
rule are listed in `scripts/evidence-size-allow.txt`; that list only shrinks.

## Live-merge raw files gzipped in place (2026-12-23)

The merge of origin/master d130889423 brought in raw per-seed sim output over
the size limit (about 3 GB). Each oversized file, and every raw file in
sim-feastgate-a-corpus, sim-feasttiming-a-corpus and sim-feastverb-a-corpus,
was gzipped in place: same folder, same name plus `.gz`, contents checked
identical after unpacking. An analysis script that reads one needs it
unpacked first (`gunzip -k <file>.gz`).
