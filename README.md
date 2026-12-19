# PetalLetter

[Try the live demo](https://adam-zs.github.io/PetalLetter/) · [Download the latest ZIP](https://github.com/Adam-ZS/PetalLetter/releases/latest) · [Customization guide](docs/CUSTOMIZE.md) · [Contribute](CONTRIBUTING.md)

A bouquet you can turn with your finger. Scroll through a heart made of words, a moving photo album and a letter that types itself out. **Enter 1402 to try the demo.**

![PetalLetter bouquet and invitation](preview.jpg)

## Take a look

<img src="docs/motion.webp" width="23%" alt="Spinning ASCII bouquet turning into a heart"> <img src="docs/heart.png" width="23%" alt="Heart with a changing translation"> <img src="docs/album.png" width="23%" alt="Illustrated demo postcards"> <img src="docs/letter.png" width="23%" alt="Sample bilingual letter">

- Turn the 3D bouquet, tap for sparks and scroll to watch the petals scatter.
- Tap the heart caption to cycle through 28 languages. Arabic uses Amiri with right-to-left typesetting.
- Open a moving postcard, swipe through photos and clips, or jump to the letter with the envelope.
- Play the original chime loop with the sound button. Audio is optional.
- Try the four-digit entry on a phone. It follows the visible viewport while the keyboard is open.

## Make your own

1. Download and unzip the release. Open `index.html` in a browser.
2. Edit [note.js](note.js). Start with `recipient`, `monogram` and `letter`. Separate paragraphs with a blank line. The last paragraph becomes the signature.
3. Replace the sample paths in `memories`. A video uses an image as its poster.

```js
memories: [
  { image: 'samples/dawn.svg', caption: 'First light' },
  { image: 'samples/bloom.jpg', video: 'samples/bloom.mp4', caption: 'In bloom' },
  { image: 'samples/dusk.svg', caption: 'Golden hour', layout: 'wide' }
],
```

4. Set `code: ''` to skip the puzzle, or change the four digits and the hint together.
5. Preview on a phone. Set the Open Graph image URL in `index.html` to your own absolute HTTPS image URL before publishing.

**Everything on the static site is public**, including the code in `note.js`. Use fictional content or material you have permission to publish. For an encrypted album with a server-side passphrase, follow the [separate hosting instructions](docs/ENCRYPTED.md).

## How it works

| File | What it controls |
| --- | --- |
| [note.js](note.js) | Content, audio, album and scene settings |
| [garden.js](garden.js) | 3D petal geometry, character palette and depth buffer |
| [page.js](page.js) | Touch, keyboard, transitions, playback and typewriter |
| [style.css](style.css) | Responsive layout, fonts, motion and reduced motion |
| [samples](samples) | Original illustrations, chimes, example video and four looping scenes |

The static demo uses HTML, CSS and JavaScript. It needs no package manager or analytics service. To run a local server from the project directory, use `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/).

## Credits and license

[Saurav’s LilyBouquet](https://github.com/sauravhhh/LilyBouquet) and [Halil Çolak’s animations](https://halilcolak.vercel.app/en/kaynak-kodlar) inspired the flower and typography concepts. The demo ships original sample scenes. [Amiri](amiri-OFL.txt) and [Nunito](nunito-OFL.txt) are bundled under the SIL Open Font License.

[MIT license](LICENSE) · [Community guidelines](CODE_OF_CONDUCT.md) · [Report a bug](https://github.com/Adam-ZS/PetalLetter/issues/new)
