# Taps lost after a swipe: a browser fault, a real phone not yet checked (w6, 2026-12-25)

The phone runs lost many taps made about a second after a flick. That is
Playwright's headless shell (Chromium 145), not the game. A full Edge (159) lost
none on the same screens. The shell loses them on a bare page of buttons with
none of our code, and on screens that don't scroll.

Each figure is taps lost. Half were sent with touchscreen.tap and half as a finger
held 80 ms; the two agree. The finger was still moving when it lifted from the
flick, and the tap came 1.2 seconds later. 390x736. The clicks were counted and
stopped before the game heard them, so nothing moved on between taps.

**lead/next a48c962dad**

| Screen | Scrolls | Edge, no flick | Edge, after a flick | Shell, after a flick |
|---|---|---|---|---|
| Start | yes | 0 of 60 | 0 of 60 | 24 of 40 |
| Place list, all rows | yes | 0 of 60 | 0 of 60 | 25 of 40 |
| Full pack, gear | yes | 0 of 60 | 0 of 60 | 20 of 40 |
| Full pack, food | yes | 0 of 60 | 0 of 60 | not counted |
| Haven's people | yes | 0 of 60 | 0 of 60 | 24 of 40 |
| One person | yes | 0 of 60 | 0 of 60 | 30 of 40 |
| Dawn | no | 0 of 60 | 0 of 60 | 24 of 40 |
| Pack, first page | no | 0 of 60 | 0 of 60 | 20 of 40 |
| Night, before Sleep | no | 0 of 60 | 0 of 60 | 17 of 40 |
| Talk replies | no | 0 of 60 | 0 of 60 | 28 of 40 |

**1a83c54f23** (Edge only)

| Screen | List moved under the flick | No flick | After a flick |
|---|---|---|---|
| Start | yes | 0 of 60 | 0 of 60 |
| Place list, all rows | yes | 0 of 60 | 0 of 60 |
| Haven's people, one person, talk replies | yes | 0 of 180 | 0 of 180 |
| Dawn | no | 0 of 60 | 0 of 60 |
| Pack | no, so it says little | 0 of 180 | 0 of 180 |
| Night, before Sleep | no | 0 of 60 | 0 of 60 |

On this version the three talk screens may be the same list: the recipe was written
for the newer one.

**Bare page in the shell:** 13 to 16 of 20 lost after a flick. With the finger
resting 300 ms before it lifts, 0 of 80. In Edge 0 of 240, game and bare page.

Not checked: a real phone, and WebKit, which isn't installed here.
