# PetalLetter 🌙

[Open the bouquet](https://adam-zs.github.io/PetalLetter/) · [Download a release](https://github.com/Adam-ZS/PetalLetter/releases/latest) · [Contribute](CONTRIBUTING.md)

A little garden you can send in a message. Look closely at a lily and you'll see the word `lily` running across each petal. Tap the bouquet to unfold a note.

![A moonlit arrangement of lilies and roses](preview.jpg)

## Make one for someone

1. Download the latest source ZIP and unzip it.
2. Open `note.js` in a text editor. Keep the backticks around your message. Blank lines separate paragraphs.
3. Open `index.html` on your computer. Try the flower and the button.
4. Upload the folder to a static host. Change the image URL in `index.html` to the full HTTPS address of your own `preview.jpg` before sharing.

```js
const message = `Hey you,

I still owe you flowers from last Tuesday. ♡`;
const music = "";
```

For music, put an audio file you can share beside the HTML and set `music` to its filename, such as `"song.mp3"`. The first tap starts playback. The corner button pauses or resumes it.

**Privacy** · Anyone who can open the page can read the message and download its files. Keep personal edits out of public forks, screenshots and issues. A private repository alone does not restrict a deployed site.

## Inside the card

<img src="docs/garden.png" width="31%" alt="Bouquet on a phone"> <img src="docs/letter.png" width="31%" alt="Opened paper note"> <img src="docs/detail.jpg" width="31%" alt="Close view of the text inside the petals">

| File | What to change |
| --- | --- |
| note.js | Message and optional audio |
| index.html | Heading, colors, motion and social preview |
| garden.js | Flower positions, words, petals and ribbon |

The canvas uses a 400 × 500 drawing grid at triple resolution. Each petal clips a repeating line of type to a curved path. A seeded generator keeps the arrangement consistent across visits. Reduced motion shows the letter immediately. No build step, analytics or remote fonts.

## Inspiration

[Saurav's LilyBouquet](https://github.com/sauravhhh/LilyBouquet) and [Halil Çolak's flower animations](https://halilcolak.vercel.app/en/kaynak-kodlar) inspired the typography and moonlit garden. The drawing code here is original.

[MIT license](LICENSE) · [Community guidelines](CODE_OF_CONDUCT.md) · [Report a bug](https://github.com/Adam-ZS/PetalLetter/issues/new)
