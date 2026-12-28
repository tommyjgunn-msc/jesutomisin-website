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
| `?hour=21` | Pretends that it's nine in the evening. The sky follows the visitor's clock. |
| `?date=2027-06-01` | Pretends that it's that day, for the things that are only sold for a while. |
| `?shut=1` | Makes gunn close the games after one round. He normally picks a number from two to five. |
| `?place=nigeria` | Picks the quiz questions for a place. |
| `#stories` | Goes straight to the stories. |

gunn remembers the visitor's fractions and what they've bought him. That's kept in their own browser, and nothing is sent anywhere.

## Fonts

Zen Antique, Zen Old Mincho and Jersey 10, all from Google Fonts.
