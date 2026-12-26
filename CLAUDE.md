# Kids' browser games

Browser games for my two young children — mainly for the elder, with the
younger growing into them. British English throughout. I work from a phone
or tablet as often as a laptop: keep responses short, do the work in the
file, ask with tappable options rather than prose questions where you can.

Two games exist so far, in `games/`. Each is completely self-contained —
there's no shared library, no common sound engine, nothing to import. Read
`games/animal-band/animal-band.html` before starting a new one: it's the
game that follows the rules below. `hamish-times-tables` predates them and
is deliberately exempt, so don't copy its habits or "fix" it.

## Deliverable

One self-contained HTML file per game, in its own folder (e.g.
`games/<name>/<name>.html`). Inline SVG art, no external images, no build
step, no framework unless there's a genuinely good reason for one. Sound
is the one exception — see below. Portrait
and landscape both have to work.

## Design rules

- No text telling the player what to do. Meaning is carried by faces, body
  language, movement and sound. Words are for names, numbers and parent
  controls only.
- Assume the player can barely read. Numbers are fine, and maths is welcome.
- No losing, no timers, no failure states unless I ask for them. Difficulty
  comes from how much is happening at once, never from punishment.
- Big tap targets, no reflex tests, nothing that needs a steady hand.
- Characters move through the space believably — walk the gaps, turn to face
  what they're addressing, don't slide over things.
- Honour `prefers-reduced-motion`.
- I generally dislike text-to-speech. Don't reach for the device's voice;
  where a game has it at all, it is off by default and a parent turns it
  on. Recordings, synthesised sound or words on screen come first.
- Parent-panel settings that are on or off are real switches (a sliding
  knob and the word On/Off), never a button that only changes colour.
  Pick-one rows tick the chosen option.

## Sound

Every sound effect needs a synthesised (Web Audio) fallback so a game is
never silent — that's non-negotiable, and it stays true even once there
are recordings.

That question is settled now. Post a Letter keeps 26 recorded letter sounds
in `games/post-a-letter/sounds/`, played through plain `<audio>`
elements as ordinary static files. Copy that rather than inventing
something else, including the two things holding it up: every clip is
started and stopped once, muted, on the first touch, because a phone
won't play a sound no finger asked for and the game has to speak on its
own between rounds; and any clip that won't load or play falls through
to the synthesised chime.

The mp3s are the only copies kept. Tidying the raw recordings — trim,
mono, loudness-match — was a one-off ffmpeg pass, not a build step, and
there is still nothing to run to open a game. If a clip ever needs
redoing, the original recordings are recoverable from the repo's history
(commit e57d1f1).

Stargazing's 72 lines of Dad's voice, in `games/stargazing/sounds/`,
work the same way. They were cut from eight long recordings, which are
in commit 6f2b3ce.

Inside Me's 270 part names, in `games/inside-me/sounds/`, are Dad's voice
too, cut from one recording (commit 173fac6, `Take A.m4a`; the script he
read from is in 331e12f). The low-cut at 130 Hz matters: the room had a
rumble below 200 Hz. Cuts start 0.2 s before the sound, because a tight
cut turned "ten" into "en". Unlike the others it has no synthesised
fallback and no text-to-speech: a name with no clip, a fact, or a clip
that won't play is simply shown as text. Names map to files by `slug()`.

Hoot's Postcards' hellos, in `games/hoots-postcards/sounds/`, are the
one set that isn't ours: real speakers from Wikimedia Commons, mostly
Lingua Libre, under CC0, CC BY or CC BY-SA. `sounds/CREDITS.md` names
each speaker and licence, and has to stay with the clips: attribution
is the condition of using them. The originals are on Commons, linked
from there. The phone's own text-to-speech was tried for these and
dropped: the hellos it read were more annoying than useful.

Chess Quest's "Classic" pieces are Cburnett's set from Wikimedia Commons
(CC BY-SA 3.0), embedded in the page; its `CREDITS.md` has to stay beside
it. The other three piece styles (Friends, Blocks, Shadows) are drawn in
the page. It speaks piece names with the device's speech synthesis only,
no recordings, and falls back to each piece's synthesised tune.

Juno's Road to Rome (which replaced Roman Numeral Workshop; the old
address redirects) types its story out on screen with a blip voice. The
device's speech (en-GB) can read it aloud too, but that is off unless
switched on in the parent panel. The puzzles themselves
have no words. Every sound effect is synthesised.

Pip and the Hurry-Wind (`games/hurry-wind/`) is written for the elder
child alone, who reads chapter books, so its story is words on screen to
read, with no speech at all. It is a deliberate exception to "no text":
the sums themselves still carry their meaning in pictures. Its Hurry-Wind is
pretend time pressure on purpose (a shouting cloud, a whoosh, ticking), for
practising staying steady; it never fails anyone, and its rewards are for
breathing, retrying and answering in the wind, never for speed. Every sound
is synthesised.

Wrong Reading (`games/wrong-reading/`) is a snake-only Snakes and Ladders
parody: a word is shown, the child reads it aloud, and the browser's
`SpeechRecognition` (en-GB, five alternatives) judges it. Wrong climbs
three squares towards the head, right slides two down and the snake eats a
banana; reaching the head wins. Matching is exact or a homophone
(`SAME`). With no recogniser, or a refused microphone, it falls back to a
grown-up's tick and cross, so it is never a dead end. Every sound is
synthesised, with no speech.

Sunbeam Sett (`games/sunbeam-sett/`) is a wordless light puzzle: on the
shortest day the child turns mirrors, glass and crystals to steer a sunbeam
down into a sett, waking badgers and their neighbours and opening buds. A
crystal splits white light into red, green and blue, and light mixes the way
light does (red and green make yellow), on a canvas drawn with `lighter`.
Each colour is a note, so mixed light plays a chord. 28 rooms in five
chapters, then a midwinter feast, plus a toy room for the younger child. The
rooms are text in the page's `rooms` block (its comment is the legend), and
`node tools/sunbeam-check.js` reads them and the engine out of the page and
proves each room is solvable, unsolved at the start, and has nobody awake
before the first tap. Run it after touching a room. `window.__sunbeam`
(open, solve, feast, walkDone) is there for testing. Every sound is
synthesised, with no speech.

Criss Cross (`games/criss-cross/`) is a picture crossword, the screen-only
successor to a printable word search James made before this repo. Each clue
is one of 51 drawings in its `PICS` table (no ids, so they can't clash); the
child spells it from a tray of tiles drawn with Post a Letter's stroke
alphabet. Its `sounds/` are a copy of Post a Letter's 26 letter clips, played
the same way with the same chime fallback. Grids are built fresh each time,
across and down only, and the clue strip is always exactly the words placed,
which is the bug the old word search had. A parent's own words go in first and
crossing pictures top them up. No saved progress, so no `Players` block.
`window.__crisscross` (newPuzzle, solveWord, solveAllBut) is there for testing.

Ambulance Man (`games/ambulance-man/`) is for the younger child: the
dispatcher says a number, he taps that house, and the ambulance drives there
and brings a patient with a silly ailment back to the hospital. Then there is
a new street. Its `sounds/` are Dad's voice: 1 to 100, and six
openings (`intro-1` to `intro-6`, "Quick! Get to..." and so on) that run
straight into a number, on the first call only. No text-to-speech. They were
cut from two recordings kept in the commit titled "Dad's raw number and
introduction recordings": low-cut at 120 Hz, a light spectral clean and one
loudness for all. Keep any cleaning light: the phone had already done some,
and a heavier pass ate the words. A clip that won't play chimes and shows
the number on the radio. To add an opening, add the file and raise `INTROS`.
Five levels (1 to 5, 10, 20, 50, 100) move by themselves. The road is a
random path that never touches itself, house numbers climb along it, and
13 and 30 and their like never share a street with the target. It is drawn on
a canvas; people walk round the ambulance, never over it. Leg and foot
ailments (`WHEELS`) are fetched in a wheelchair. No `Players` block.
`window.__ambulance` (right, wrong, level, run, pause, ail) is for testing.

Carol Karaoke (`games/carol-karaoke/`) is made for the living-room TV: landscape, huge words, a remote or keyboard (arrows, Enter, Esc) as well as taps. It is another deliberate exception to "no text", because the point is reading the words. It holds 100 original songs in one `<script id="songs-data" type="text/plain">` block, `=Title|style|key|bpm|progression|hero` then twelve lines (verse, chorus, verse; the chorus is sung again at the end). The band is synthesised live in Web Audio from the style, key and chord progression, with drums, bass and chords but no melody, because the child makes up the tune. Every sound is synthesised, with no speech. To check levels without listening, `__karaoke.render(songIndex, seconds)` renders a song offline (a quirk: an offline render has every note's gain node alive from time zero, so give each `env()` gain an initial value or the numbers lie). The song opens with three or four bars of the groove (the first is bare drums and bass) before the words start, with a 1-2-3-4 only in the last bar. All sixteen lines sit in one panel and glide past, sized and faded by distance from the line being sung. Sixteen kinds of visitor (Santa's sleigh, a penguin conga, a cartwheeling elf and so on, the `SPR` table) cross the scene in time with the music, keeping to the sky strip and the snow so they never cover the words. A tempo control (60 to 130 percent, kept in `localStorage`) works on the menu and mid-song, and on the stage the left and right arrows nudge it. The synth has a high shelf and a low-pass ahead of the compressor, because it sounds harsh in earbuds. It used to film the singer too (camera, canvas, one clip per section, shared through the Android app). That was taken out on 13 December 2026 after a day of crackle, dropouts and echo on the phone: recording is done from a second device instead. Don't put it back without a plan for running the camera, an encoder and a live synth on one phone. The history is in git, up to commit f8412f0. The menu has two tabs: "Real songs" (public-domain songs, marked `|real` on the header line and listed first in the data block) and "Silly songs" (our originals). Shuffle, Play all and Next stay inside the current tab. The sung ticks are saved by title (`carol-karaoke-sung2`), not by number. A real song uses only its public-domain words, trimmed to the twelve-line shape, and unlike the silly ones it has bespoke music: `@` lines under its header hold the tune and chords in ABC notation (`@L`, `@K`, `@pre`, `@V`, `@V2`, `@C`, `@Ce`; the key is in the comment above the data block). A soft lead voice plays the tune, the chords are the song's own, and the words are matched to the notes one syllable each (hyphens in the words, `_` for a note that carries on), so each word lights up on its real note and a line is as long as the tune's phrase, not a fixed two bars. A song that starts on a pick-up beat is fine. Take new tunes from published transcriptions and check two against each other, since a tune from memory is how the first version went wrong; Paul Hardy's Xmas Tunebook (pghardy.net, about 70 carols with chords) is a good source. Only add a tune where every word sits on a note with the check passing and no guessing: carols whose notes don't match their syllables one to one (Silent Night, Joy to the World, Hark!, God Rest Ye, The First Noel, Ding Dong's Gloria) were held back for want of a trustworthy underlay, and 6/8 tunes need triplet support the engine doesn't have (it times notes on quarter-beat steps). `__karaoke.check(songIndex)` rebuilds a song's timing and reports `problem` if words and notes don't add up. A new silly line wants 6 to 9 syllables (5 to 7 in a waltz), because words are spread evenly across two bars.

Knight Fight (`games/knight-fight/`) is times tables as battles: two captains
hold up a sum each, the child taps the bigger, and that many knights march on
in rows (4 × 7 is four rows of seven, the count climbing a row at a time),
fight one for one and fall over, so whoever is left standing is the
difference. A wrong tap is never marked wrong: the battle simply plays and no
banner is hung. The sides are never equal, and which side wins, and in whose
colours, is random, so the heraldry gives nothing away. Ten levels
(`LEVELS`) move by themselves: a right call adds one to a score and a wrong
one takes one and a half, with a level every two points, so 18 right in a row
reaches the top and guessing goes nowhere. (The first version crept, and she
played two dozen battles without feeling it get harder.) After level 1 the two
sums never share a table, unless the parent panel leaves only one. At the end
only the winners' whole sum is shown big (`TELL`), then it hangs on the castle,
which has come close (`castleMade()`, `near()`). The knights who had nobody to
fight run in at the gate (`sendHome()`) and cheer from the wall; everyone who
fought stays on the field, beside a small sign with the losers' sum. The peek
button lays a sum out as rows of shields that can be touched to count. Each pair of knights has its own
patch of grass, worked out in `layout()`, so nobody walks over the fallen. The
fighting itself is hidden, at her request, in one big cartoon dust cloud
(`drawCloud()`): pairs are settled from the outside in and the cloud shrinks
after them, so the beaten only ever appear at its rim. `PACE` speeds up
everything from the choice to the cheering.
Six real armies (`ARMIES`) plus one the child designs, stored as
`own:colour,colour,pattern,beast`, by position in `TINCT`, `PATTERNS` and
`CREST`: add to the ends of those lists, never reorder them, or saved shields
and banners change. Banners hang twelve to a hall. All drawn on a canvas from
stamped parts, so 160 knights stay smooth. Every sound is synthesised, with no
speech. `window.__knight` (battle, choose, run, hall, maker) is for testing.

Corner Café (`games/corner-cafe/`) is money for Key Stage 1: an animal asks for
two or three things, the child types the total on a till, says whether the
coins are too few, just right or too many, and gives change from the drawer
(any correct mix). Then she fetches the plain items from a shelf and makes one
thing from the order in three or four steps. `SETS` holds the sums; pounds and
pence are never in the same sum, because KS1 keeps them apart, and pounds are
the same numbers with a different sign. Overpaying is always believable: no
coin is handed over that wasn't needed. Coins are drawn at their real relative
sizes (`MM`). Six levels move by themselves: a customer with no slips adds one,
one slip leaves it, two or more take one off, and two points make a level. Help
comes by getting things wrong: prices turn into tens and ones (tapping a price
does this too), then the total is counted through; coins are counted against a
bar; after two misses at change the next useful coin glows. Every fourth
customer fills the jar and the child picks one of three things for the shop
(`DECOR`, or a new thing to make), then wallpapers for ever. `got` is saved by
key, but `wall` is a position in `WALLS`, so only add to the end of that list. To add
something to make, give `MAKE` its steps and one `draw(q, m)` that paints any
moment from how far through each step it is, a picture in `ART`, and a place in
`MENU1`. The level and pence-or-pounds settings are kept per player in
`corner-cafe-cfg`. All SVG; every sound is synthesised, with no speech.
`window.__cafe` (run, solve, makeBill, make, gift) is for testing.

## Maps

Hoot's Postcards carries its own world: Natural Earth's 1:110m countries
(public domain), from `world-atlas@2.0.2` on jsdelivr, quantised to 0.1°
and baked into the page as its `WORLD` literal, about 25 KB. Nothing is
fetched when it runs, so it works offline in the app. If a place ever
needs another country picked out by name, `tools/hoots-postcards-map.js`
re-bakes it from that file. Like the ffmpeg pass, it is a one-off, not a
build step.

Juno's Road to Rome's little real map (the inset on its road map) is the
coast of the same data, from Eboracum to Rome, baked into its `LAND`
literal (about 11 KB, no borders) by `tools/road-to-rome-map.js`, which
reads Hoot's `WORLD`. Same rule: a one-off, nothing to run.

## Adult mode

A game that needs parent controls (skipping levels, settings, resetting
progress) reaches them the same way everywhere. Copy the `AdultGate` block
from `games/post-a-letter/post-a-letter.html` (it sits just before
`<div id="parent"`) and call `AdultGate.attach(openParent)`.

- A gear in the top-right corner flashes three times at launch, then is
  invisible. With reduced motion it shows steadily for about 3 seconds, then
  fades.
- Holding it for 1.5 s asks one random question (2 to the power 3, the first
  digit of pi, and so on) answered on a number pad. Right opens the controls;
  wrong closes quietly. It is a speed bump for a child button-bashing, not
  security. Add questions to the `QS` list in each copy.
- Where a game has levels, the panel's first section is "open every
  level" and "start again" (the second needs a confirming tap). Game-specific
  settings go below it. Words are fine in the panel.
- Don't draw a visible cog or corner dot of your own.

Players: games that keep one child's progress apart from another's (Chess
Quest, Recorder Garden 1 and 2, Hoot's Postcards, Juno's Road to Rome,
Pip and the Hurry-Wind, Sunbeam Sett, Knight Fight, Corner Café) have named players. A child
may add themselves from the picker (the + tile) without the gate; rename,
delete, "open everything" and "start again" are parent-only, per player, in
the panel's Players section. The picker shows only with two or more players
and the adult gear stays visible on it. The newer games embed the
`Players` block that sits just before their main script (Chess Quest has an
older hand-built version): each player owns the game's whole save, the old
single save migrates in as Player 1, and changing player reloads the page so
no scene has to be rebuilt. Copy that block, not Chess Quest's, into any
game that gains saved levels. Equine Dentist Academy is deliberately left
alone; every other game is meant for a single sitting.

All Walks of Life is the exception that is neither: a board game for 1 to
4 people round one screen, so its players are made fresh at the start of
each game (a face built from parts, and a name), not kept as profiles. It
saves the one game in progress so it can be carried on another day, and
remembers last game's cast to save rebuilding them. It does not need the
`Players` block. From 15 to 31 December (the device's date) it dresses up
for Christmas: snow, Santa, hats, antlers and extra cards (the `xm` events).
The parent panel's Christmas row (Auto, On, Off) forces it either way.
`XMAS` is the one flag; anything new that draws art should honour it.

Applied so far to Chess Quest, Dictionary, Numberbots, Post a Letter,
Post a Number, Recorder Garden 1 and 2, Hoot's Postcards, Juno's Road to
Rome, All Walks of Life, Pip and the Hurry-Wind, Sunbeam Sett, Criss Cross, Ambulance Man, Knight Fight and Corner Café. The others have no parent controls yet; add
the gate when one needs them.

## Hosting

Live on GitHub Pages from `campbell226/kid-games`, served straight off
`main`, so a push is a release, under the custom domain in `CNAME`. Each
game sits at `https://kidgames.jamesinthe.uk/games/<name>/<name>.html`;
the old `campbell226.github.io/kid-games/` address redirects there.

The two workers (Dictionary, Equine Dentist Academy) refuse any page whose
origin is not on their `ALLOWED_ORIGINS` list. If the domain ever changes
again, both lists change with it and both workers are redeployed, or
those games quietly stop answering — which is what the move to the custom
domain did on 11 October 2026. The Android app's `Site.HOST` changes too,
and the app is reinstalled.

That URL is not a convenience. A browser refuses the microphone and camera
to any page that is not on https, so a game with ears does nothing at all
opened off the disk — Recorder Garden is the first of those. Anything built
on a permission like that needs a fallback that still works without it.

## Android app

`android/` is a thin wrapper for the kids to use on a phone: one
full-screen web view, no address bar, links out blocked, and screen pinning
offered at launch. `android/README.md` explains it, and
`android/install.ps1` builds it and installs it over wireless debugging.

It answers requests for the real domain itself, from a copy of `index.html`
and `games/` bundled at build time, and when it opens it fetches from GitHub
whatever main has changed since. So:

- A push to a game reaches the app on its own. Only a change under
  `android/` needs a rebuild and reinstall.
- A game works offline in the app only if everything it needs is under
  `games/`. Anything fetched from elsewhere works online only.
- The app grants the microphone and the camera and nothing else. A game that
  needs any other permission needs a change to `MainActivity` too. The camera
  grant and `window.kidGamesSave(blob, name)` (`Clips.kt`, which files a video
  and shares it) were for Carol Karaoke's filming, which has gone; nothing
  uses them now, but they are left in the app rather than rebuild it.
- The app supplies speech synthesis, speech recognition and the screen wake
  lock itself, under the standard browser names, because the web view has
  none that work. A game uses them exactly as it would in Chrome, and still
  needs its fallback for a browser that lacks them.
- A white screen that never clears (the "whiteout") is the web view losing
  its GPU, usually just as the app comes back to the front. It is not the
  game's doing and a game can neither see it nor fix it: the app restarts
  itself when it happens (`GpuWatch.kt`). Traced on 30 October 2026, after
  the game had been blamed twice.

## Secrets

Never put a credential in a game file. Not in plain text, not encoded, not
obfuscated, not split into pieces. These files are served on a public URL,
so every one of their bytes is handed to every visitor; the page has to be
able to read a key to use it, therefore so can anyone who opens the
developer console. Obfuscation only defeats pattern scanners, and pattern
scanners were never the threat.

This is not a hypothetical. Dictionary shipped a scrambled API key on
6 September 2026 and the balance was spent by a stranger overnight. What
limited the damage was money, not code: a prepaid balance with auto-reload
off. See HOWTO.md for the whole account of it.

Dictionary now asks a Cloudflare worker (`games/dictionary/worker.js`) that
holds the key. Copy that shape if another game ever needs one, and copy the
reason with it: the worker is safe not because it hides a key but because
the endpoint is not worth stealing. The model and the prompt live on the
worker, so the page cannot ask for anything except one word explained at one
reading age, and a counter stops the day after a thousand of those. Never
let a page send its own prompt to a proxy — that turns it straight back
into a free general-purpose model for whoever finds the URL.

## Working method

For anything beyond a small tweak, give me the plan first and wait — a
message is cheaper than a rebuild. When a file changes, say what changed and
what knock-on effects to watch for, not what the file contains.

Write game files with the Write and Edit tools, never by piping content
through a shell command. The shell truncates a command at about 8 KB and then
reports a syntax error naming whatever quote fell either side of the cut —
usually an innocent apostrophe hundreds of lines away — so the error tells you
nothing about the real problem. A quoted heredoc does not save you; the
content was never at fault. The shell is for running things: git, node, wc.

## Before calling a change done

- The JavaScript parses. Pull the `<script>` blocks out of the game and run
  `node --check` over them.
- If a tile was added or edited, `index.html` still holds unique SVG ids and
  every `url(#…)` resolves. Every tile lives in one document and shares one id
  namespace, so a clash is silent — Picture Pop spent weeks drawing its sky
  with Post a Letter's gradient because both had defined `p-sky`.
- To actually look at a tile, write a throwaway page holding the SVGs at about
  640px wide and put it **inside this folder** — the browser pane will not
  screenshot a file outside the project. Delete it before committing.
- A new tile carries `data-added` (the date its folder first appeared in
  git, `git log --diff-filter=A --format=%as -- games/<name>`),
  `data-age` (a range like `4-7`) and `data-tags` (extra words for the
  search box). Without them it still shows but sorts to the end. "Last
  updated" sorting needs nothing; it asks GitHub.
- Nothing to do for the "last updated" footer. It asks GitHub which commit
  last touched `games/` and takes the game's name from the tile's own link,
  so adding a tile is the whole of the work. It was a hand-kept list of
  timestamps for about an hour, which was long enough for one of them to be
  typed rather than looked up and to announce a change three hours into the
  future. Do not reintroduce that list.
