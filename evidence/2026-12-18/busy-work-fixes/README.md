# Two busy-work fixes from w13's audit (w10, 2026-12-18)

Source: `evidence/2026-12-18/busy-work-audit/README.md` on the lead tip (538f49372).
Branch `agent/w10-moot-memory`, after the moot and lure commit.

## 1. The whole stay says it takes unknowns, to sort

**The finding.** The known-greens card said what it leaves ("Leaves the unfamiliar
standing"). The plain "Work the ground until X" card did not say it takes the
unfamiliar too. The choice showed only half its tradeoff.

**The fix.** When the stay's sweeps would take any unfamiliar green, its promise
reads "About N patches; unknowns to sort". "Unknowns" is the same word the stay's
own account uses ("Sort the unknowns at camp."). Where everything is known, the
promise is unchanged ("Time for about N patches, best first").

`unfamiliarTaken` decides when the words show. It walks the stay the way
`workGround` does: the best safe patch of what is left, sweep after sweep, for as
many sweeps as the time allows. Each cell counts once. The count is kept in the
choice's `info.unfamiliar`.

**How the phone pass changed the form.** Three pilots are kept in the summary:

| pilot | tree | card at 390x736 | what happened |
|---|---|---|---|
| stay1 | 1a69ec4fe1 | "About 7 patches; 7 unfamiliar to sort" | It counted only the three patch rows. The stay worked 8 patches. |
| stay2 | e09a94b3cf | "About 7 patches; 12 unfamiliar to sort" | The count looked ahead, but it counted cells. The stay brought home 37 unknown nuts, 21 unknown shoots, 20 unknown berries and more (4 kinds). A cell gives several. |
| stay3 | 11225c4712 | "About 7 patches; unknowns to sort" | Right words, but at 736 the card sat half below the list's clip and the promise could not be read. The recipe now requires the whole card, promise included, inside the list's clip. |
| **stay4** | 11225c4712 | "About 7 patches; unknowns to sort" | Final pass. |

Two reasons the number was dropped:

- A count of cells reads as a count of things to sort.
- Trees whose food you do not know give nuts. The card cannot count those without telling you the tree bears food ("If you don't know, it doesn't show").

**Phone pass (stay4).** Run at 390x736 and 390x844, using the standing
phone-frame recipe:

- Headless Chromium phone: touch, coarse pointer, no hover.
- Trusted CDP touch only.
- Slow swipes only inside the opened "More here" list.

The scene was prepared and is labelled as such: a new village with the map
marked known, and a plan whose first stop offers the stay. That stop was probed by
reading `fieldChoices` with the bearer set there, then put back. Monsters on the
stop were cleared. The run was saved and entered by Continue.

There were 6 stages per height:

1. dawn map
2. dawn choice
3. the place with the card, fully visible
4. the stay worked, with its account
5. the pack
6. back on the place

Results:

- No page scroll at any stage, and no page errors.
- The promise is one line: 17 px tall at a 16.9 px line height, 216-223 px wide in a 350 px card.
- At 736, `work:1` was tapped. At 844, `work:2` was tapped; the stay ended at midday because the safe green was worked.
- The account ends "Sort the unknowns at camp." and the pack holds 4 rows of unknown food.
- The receipts hold the SHA-256 of every loaded response (232-233 URLs).

**Node proof.** `scripts/godpath/test-forage-work.js` section 8 passes 42/0 on
seeds 9101, 7 and 42. It checks:

- mixed ground: "unknowns to sort", 16 cells;
- all unfamiliar: 27 cells, one line of 40 characters or fewer;
- near the end of the day part: only the 2 sweeps the time allows, 18 cells;
- two patches that share a column: 15 cells, not 18;
- five patches with time for 7: all 45 cells. The pack may end the stay sooner, and its account then says "Nothing more comes up";
- time for 3 of 5 patches: 27 cells, and the 3 sweeps take exactly those;
- all known: no unknowns words.

Sections 1 and 3 now match "about N patches" ignoring case, because the count leads the promise.

Failing controls:

- The bbd68bd376 tree fails all four of the first section-8 checks.
- The 1a69ec4fe1 count fails the two look-ahead checks (21 where 45 and 27 are due).

Mutants, all killed:

- stay-unfamiliar-hidden
- stay-unfamiliar-all-patches
- stay-unfamiliar-double-count
- stay-unfamiliar-first-three
- stay-unfamiliar-no-lookahead

forage-work-promise-long was moved to the new line and is killed. The 11 other
forage and known-greens mutants against fieldChoices.js were re-run and are all
killed.

**Gap.** Ground with known greens and trees whose food you do not know: the
whole stay takes unknown nuts, but the card does not say so. The known-greens
card does not show either, because it uses the same `mixed` test as before. Saying
so would name the tree as food.

## 2. "Ready the X" shows only when the press changes what is in hand

**The finding.** "Ready the phase sling" was pressed 27 times in 2 runs, and 96%
of those presses changed nothing.

The hand reads melee before ranged (`equippedWeapon`). So a sling readied
behind a blade went into the ranged slot, and the blade stayed in hand. With a
second sling in the pack, the card swapped the two like for like, again and again.

**The fix.**

- A ranged weapon readied while a blade is in hand now stows the blade, so the
  sling truly comes to hand. The card says so: "Reaches 5 paces; the machete to
  your pack." This is the same press "Hunt with the X" makes.
- A twin of the worn weapon is no choice. "Hunt with the phase sling" is offered instead.
- A press that would leave the hand as it is (`handAfter` equal to `handNow`) is not offered.

**Node proof.** `scripts/test-hunt-fish-forage.js` section 9 passes 75/0 on
seeds 7 and 42. Seed 9101 crashes at the forage section, line 265, on the
pre-fix tree too, because that seed has no known safe plant. That crash is
already there and is not mine.

The 7 new checks:

- (a) behind a blade: the card says the blade goes to the pack, the press puts the sling in hand, and it is then offered no more (3 checks);
- (b) the sling in hand and a twin in the pack: nothing offered;
- (c) the sling worn behind a blade with a twin in the pack: "Hunt with", no ready card;
- (d) control: bare-handed, the card is offered and works;
- (e) a slot the gear cannot place it in, behind a blade: not offered.

The pre-fix tree fails 4 of the 7: (a) twice, (c) and (e). The commit message
says "4 of the 6"; the count is 7.

Mutants, all killed:

- ready-worn-offered
- ready-like-for-like
- ready-stow-off
- ready-stow-unrun

The before/after field press counts on the paired panel are in
`evidence/2026-12-18/moot-memory-lures/`.

## Files

`summary.json.gz` holds:

- the stay-pass recipe source;
- the final stay4 receipts at both heights: trace, card metrics, taps, trusted touches, network hashes;
- the three earlier pilots.

The screenshots stay on D:.
