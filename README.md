# Carrot Clash

A bunny quiz night for the big screen, in English and Polish. One screen is the TV; every phone is a buzzer.

Made with Runway: the bunnies, host, films, pictures, music and voices were all generated with Runway. A "Made with Runway" badge sits in the bottom-right corner of every screen. The Runway wordmark (`img/runway-wordmark.svg`) is a trademark of Runway; the SVG comes from the MIT-licensed `@lobehub/icons-static-svg` package and is used as Runway's brand guidelines describe (white on dark, at least 24px tall, unaltered).

## Play

1. Open the site on the TV (or a laptop plugged into it) and choose **This is the TV**.
2. On the TV, pick the language and how long the game should run (about 10, 20 or 30 minutes).
3. Players scan the code on the TV, or open the same address and type the 4-letter room code.
4. Pick a bunny, then anyone taps **Start the game**.

No accounts and no server: the TV browser hosts the room and phones connect to it directly
(WebRTC, brokered by the public PeerJS service). Everyone needs internet access; being on the
same Wi-Fi gives the most reliable connection.

If the TV page or a phone is reloaded by accident, it drops back into the same game.

## What's in a game

- Quiz rounds: vote on a category, play a trick on a rival, answer fast
- Picture rounds: name what comes into focus
- Five mini-games: put in order, match the pairs, true or false, closest guess, and a tapping race
- Twelve categories in each language
- Each category has its own background tune
- Six tricks (goo, ice, nibbles, carousel, lights out, topsy-turvy); every player is dealt three of them each round
- Sound is on by default; it starts with the first click or key press where the browser demands one
- The finale: a 20-step climb up the Carrot Hill. The points leader starts halfway up and everyone else in proportion, so the main game decides most of it; a right answer climbs 2 steps, the fastest right answer 3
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
- `js/bunnyvoice.js` - what each bunny says; recordings in `audio/bv/`
- `fonts/` - Titan One and Nunito (SIL Open Font License)
- `js/voice.js`, `js/voice_pl.js` - the host's lines; each has a recording in `audio/vo/` or `audio/vo_pl/`
- `img/`, `anim/`, `cat/`, `pic/`, `vid/`, `audio/` - art, animation, film and sound generated with Runway

It is a static site: any static host works (GitHub Pages, Netlify, Cloudflare Pages).
