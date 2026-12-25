# Carrot Clash

A bunny quiz night for the big screen, in English and Polish. One screen is the TV; every phone is a buzzer.

Made with Runway: the bunnies, host, films, pictures, music and voices were all generated with Runway. A "Made with Runway" badge sits in the bottom-right corner of every screen. The Runway wordmark (`img/runway-wordmark.svg`) is a trademark of Runway; the SVG comes from the MIT-licensed `@lobehub/icons-static-svg` package and is used as Runway's brand guidelines describe (white on dark, at least 24px tall, unaltered).

## Play

1. Open the site on the TV (or a laptop plugged into it) and choose **This is the TV**.
2. On the TV, pick the language and how long the game should run (about 15, 30 or 45 minutes). The length goes by the clock: rounds keep coming until it is time for the finale, so quick players simply get more questions.
3. Players scan the code on the TV, or open the same address and type the 4-letter room code.
4. Pick a bunny, then anyone taps **Start the game**.

No accounts and no server: the TV browser hosts the room and phones connect to it directly
(WebRTC, brokered by the public PeerJS service). Everyone needs internet access; being on the
same Wi-Fi gives the most reliable connection.

If the TV page or a phone is reloaded by accident, it drops back into the same game.

## What's in a game

- Quiz rounds: vote on a category, play a trick on a rival, answer fast
- Picture rounds: a blurred, zoomed-in picture sharpens while the clock runs (102 pictures in each language)
- Eleven mini-games. Six quiz ones: put in order, match the pairs, true or false, closest guess, a tapping race and Top five (eight names on the phone, pick the five that really are in the top five; 200 points a hit and a bonus for all five), with about 35 to 40 sets each for ordering and guessing and 20 to 30 for pairs and true or false
- Five arcade ones, scored on the phone itself so network lag does not matter: Carrot patch (tap the carrots popping out of nine burrows, not the mole), Quick paws (tap when the phone turns gold; three tries, best time counts), Tug of war (two random teams tap to pull the flag; needs at least two phones), Stopwatch (the clock hides after two seconds; stop it on the target) and Carrot toss (stop the marker in the green, three throws). Places 1 to 4 earn 1000, 800, 650 and 550 points; a winning tug team gets 900 each
- The TV browser remembers what has already been played, so questions and sets do not come back until the whole deck has been used
- Sixteen categories in each language, including video games, the 1990s, the 2000s and the human body
- Each category has its own background tune
- Six tricks (goo, ice, nibbles, carousel, lights out, topsy-turvy); every player is dealt three of them each round. Goo covers all four answers in one layer; the victim wipes it off with a finger and the answers unlock when 90% is clean and the finger has lifted
- Sound is on by default; it starts with the first click or key press where the browser demands one
- The finale: a 50-step climb up the Carrot Hill with its own music. The points leader starts on step 20 and everyone else in proportion. A right answer climbs 2 steps, the fastest right answer 2 more and the second fastest 1 more; anyone 6 or more steps behind the leader gets a tailwind of 1 extra step; every fifth question is golden and counts double. It ends when someone reaches the top, or after 22 questions
- Sound is mixed in one Web Audio output, because many TV browsers play only one audio element at a time
- Every reload of the TV page gets a new room code, unless a game in progress is being resumed
- Special awards before the winner is crowned (fastest paw, chief saboteur and more)
- Christmas mode: a festive category, pictures and mini-games, with snow and its own music
- Light effects: on a slow screen (many TVs) looping decorations stop by themselves after a few seconds. Add `?fx=lite` or `?fx=full` to the address to choose by hand; the choice is remembered on that device
- Every bunny has its own voice

## What's inside

- `index.html` - layout and styles for the chooser, TV and phone
- `js/game.js` - the show: rounds, scoring, TV and phone screens
- `js/net.js` - the live link between TV and phones
- `js/i18n.js` - every interface text, in English and Polish
- `js/questions.js`, `js/questions2.js`, `js/questions3.js` - English questions (edit these to add your own)
- `js/extras.js`, `js/extras2.js` - English picture rounds and mini-game sets
- `js/pl.js`, `js/pl2.js` - all Polish questions, picture rounds and mini-game sets
- `js/xmas.js` - Christmas mode content in both languages
- `js/cats2.js` - four more categories (music, sport, technology, myths) in both languages
- `js/extras3.js` - more picture rounds and mini-game sets in both languages
- `js/extras4.js` - 50 more picture questions in both languages
- `js/cats3.js` - four more categories (video games, the 1990s, the 2000s, the human body) in both languages
- `js/top5.js` - sets for the Top five mini-game in both languages
- `js/bunnyvoice.js` - what each bunny says; recordings in `audio/bv/`
- `fonts/` - Titan One and Nunito (SIL Open Font License)
- `js/voice.js`, `js/voice_pl.js` - the host's lines; each has a recording in `audio/vo/` or `audio/vo_pl/`
- `img/`, `anim/`, `cat/`, `pic/`, `vid/`, `audio/` - art, animation, film and sound generated with Runway

It is a static site: any static host works (GitHub Pages, Netlify, Cloudflare Pages).

## Pause

During a game every phone has a pause button next to the logo, and the TV has one in the top bar (or press P). The clock, the music and the phones' own timers all stop, the question is covered, and anyone can resume. There is no pause in the lobby or on the final screen.

## Versions

The version number sits in the bottom-left corner of every screen. Scripts are loaded with `?v=<version>`, so after a release bump `VERSION` in `js/game.js` and the `?v=` in `index.html` together; a screen that still shows the old number is showing a cached copy.

- `check.html` (added after 1.7.1) - connection check for a phone that will not join: tests the room service, the network routes and the link to a room code, and prints a report without any addresses
- 1.7.2 - a phone that has been knocking on a room for 5 seconds now shows what usually helps (allow local-network access, same Wi-Fi, no VPN) and a button to the connection check
- 1.7.1 - the "Made with Runway" badge is hidden on the TV when 6 or more players are in the room, because it covered the last player's score
- 1.7 - three new bunnies: a golfer (Par-Tee Pete / Pan Dołek), a hot dog (Frankie Mustard / Franek Parówka) and a potato (Miss Spud / Panna Pyra), each with five animations, a winner's celebration and voice lines in both languages; 15 bunnies in all
- 1.6.1 - true-or-false statements that repeated a quiz or closest-guess fact replaced with new ones
- 1.6 - 50 more picture questions (102 in each language); content review: reworded or replaced questions, and no fact now appears both as a quiz question and as a closest-guess question
- 1.5 - pause from the TV or any phone; the winner's celebration is an animated picture instead of a film, so TVs that showed an empty frame now show it
- 1.4 - five arcade mini-games: Carrot patch, Quick paws, Tug of war, Stopwatch, Carrot toss
- 1.3.2 - every bunny's animations rebuilt at higher resolution
- 1.3 - finale to 50 steps; smaller bonus for a run of right answers (+20 a step, up to +100); sharper host and Disco Clover animations; Christmas ordering sets now follow the calendar
- 1.2.1 - TVs that can show only one film at a time: the background film is unloaded before the intro and the winner's film, so those are no longer an empty frame
- 1.2 - Top five mini-game; four new categories (video games, the 1990s, the 2000s, the human body), each with its own card and tune
- 1.1 - length by the clock, longer and closer finale, goo you wipe off, pictures that sharpen on TVs, winner dance from the first second, more pictures and mini-game sets
