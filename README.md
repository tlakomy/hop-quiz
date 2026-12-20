# Hop Quiz

A bunny quiz night for the big screen. One screen is the TV; every phone is a buzzer.

## Play

1. Open the site on the TV (or a laptop plugged into it) and choose **This is the TV**.
2. Players scan the code on the TV, or open the same address and type the 4-letter room code.
3. Pick a bunny, then anyone taps **Start the game**. Click once on the TV to turn sound on.

No accounts and no server: the TV browser hosts the room and phones connect to it directly
(WebRTC, brokered by the public PeerJS service). Everyone needs internet access; being on the
same Wi-Fi gives the most reliable connection.

## What's inside

- `index.html` - layout and styles for the chooser, TV and phone
- `js/game.js` - the show: rounds, scoring, TV and phone screens
- `js/net.js` - the live link between TV and phones
- `js/questions.js`, `js/questions2.js`, `js/extras.js` - questions, picture rounds, mini-game sets (edit these to add your own)
- `js/voice.js` - the host's lines; each has a recording in `audio/vo/`
- `img/`, `anim/`, `cat/`, `pic/`, `vid/`, `audio/` - art, animation, film and sound generated with Runway

It is a static site: any static host works (GitHub Pages, Netlify, Cloudflare Pages).
