# jesutomisin.vercel.app

The website of Jesutomisin Ipinmoye. It's unhelpful on purpose: a frog called gunn looks after it, and he wants you to play games, lend him money and read a story.

It's plain HTML, CSS and JavaScript, with nothing to install or build. Pushing to `master` puts it live on Vercel.

## See it on your computer

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765>.

## Where to change things

| To change | Open |
| --- | --- |
| Anything gunn says | `js/lines.js` |
| The books, stories and essays | `BOOKS`, `FICTION` and `ESSAYS` in `js/stuff.js` |
| The things in the shop, and the notes under them | `STOCK` in `js/stuff.js` |
| The quiz questions, word lists and crossword clues | `js/puzzles.js` |
| The email, Instagram, photo and bio | "the manager's office" in `index.html` |
| The colours of the sky and the water | `SKIES` in `js/pond.js` |
| What each kind of weather looks like | `KINDS` in `js/weather.js` |
| The sound of the water | the files in `sounds/`, and `snd` in `js/engine.js` for how loud they are |
| The drawings | `js/sprites.js` for gunn, `js/icons.js` for everything else |

### Add a story or an essay

Add a line at the top of `FICTION` or `ESSAYS`:

```js
{ t: 'the title', at: 'the magazine, 2027', w: 2100, u: 'https://…', hook: 'what gunn says about it.' },
```

- `w` is the number of words, so that gunn can work out how long it takes to read. Leave it out if you don't know.
- `hook` is his sales pitch. If you leave it out, the piece is listed in the shop, but gunn never tries to sell it to anybody.

### Add something to the shop

Draw it in `js/icons.js`, then add a line to `STOCK` with the same name. If it has `when`, it's only on sale between those dates.

## Try things out

Add any of these to the address:

| Add | What it does |
| --- | --- |
| `?hour=21` | Pretends that it's nine in the evening. |
| `?weather=rain` | Pretends that it's raining. It can also be `clear`, `some`, `cloud`, `fog`, `drizzle`, `storm` or `snow`. |
| `?date=2027-06-01` | Pretends that it's that day, for the things that are only sold for a while. |
| `?shut=1` | Makes gunn close the games after one round. He normally picks a number from two to five. |
| `?place=nigeria` | Picks the quiz questions for a place. |
| `#stories` | Goes straight to the stories. |

gunn remembers the visitor's fractions and what they've bought him. That's kept in their own browser, and it isn't sent anywhere.

## The time and the weather

The sky shows the time of day and the weather where the visitor is.

Vercel can tell roughly where somebody is from their connection. `api/sky.js` rounds that off to about 50 km and asks [Open-Meteo](https://open-meteo.com/) what the weather is like there. The page gets the answer, but not the place, and nothing about the visitor is written down. If there's no answer, the sky is clear and it goes by the visitor's own clock.

That part only runs on Vercel. On your own computer, add `?weather=` to the address.

Open-Meteo is free for personal sites with no adverts and no subscriptions. Its licence, CC BY 4.0, asks for the credit that's at the bottom of the manager's card.

## Sounds

The water is a set of recordings by Joseph Sardin, from [BigSoundBank](https://bigsoundbank.com/). They're CC0, so they're free to use for anything. The other noises are made in `js/engine.js`.

## Fonts

- Blinko, by RoomSpace Creative Lab: the names of the games, the headings and every fraction.
- Biotrip Sans, by deFharo: everything else on the page. The free version has little drawings where its numbers should be, so its numbers come from Asap.
- Jersey 10: gunn.

Blinko and Biotrip Sans are the free versions, which are for personal use only. Before the site is used to make money, buy the full versions from [RoomSpace Creative Lab](https://roomspacecreativelab.com/) and [deFharo](https://defharo.com/). Asap and Jersey 10 are free for any use, from Google Fonts. All the licences are in `css/type/licences`.
