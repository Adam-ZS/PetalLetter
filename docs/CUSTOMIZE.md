# Customize the card

Keep a copy of the original ZIP. Edit `note.js` with a text editor and refresh the page after saving. Keep the quotes around paths, the commas between entries and the backticks around the multiline letter.

| Setting | Example | Effect |
| --- | --- | --- |
| recipient | `'sunshine'` | Opening title, English dedication and salutation |
| monogram | `'p.l.'` | Small home button |
| prompt | `'when did we meet?'` | Custom question above the four boxes |
| code | `'1402'` | Public day/month puzzle. Keep leading zeroes by using a string |
| hint | `'day first, then month'` | Text shown below the puzzle |
| music | `'samples/chimes.mp3'` | Sound button. Set an empty string for silence |
| autoplay | `true` | Attempts playback on arrival and retries on the first interaction |
| names | `{ ar: 'نور', fr: 'Lou' }` | Optional name after each translated phrase |
| memories | `[]` | Hide the album entirely |
| interludes | `{ 2: 'tulips', 4: 'sakura' }` | Insert a flower scene after each specified card |

## Images and clips

Create a folder beside `index.html`, add a photo, then use a relative path such as `'photos/sunrise.jpg'`. For a landscape photo, add `layout: 'wide'`. For a single portrait in its own row, use `layout: 'center'`. The standard layout puts two prints side by side. Keep captions short.

Use web-ready JPEG or PNG images and H.264 MP4 clips. Clips play inline, muted, as they enter the viewport. The full view has playback controls. Remove location metadata before publishing. Replace the sample audio with music you are allowed to share.

## Letter and movement

Separate paragraphs with blank lines. Arabic paragraphs are detected automatically. Tapping the text reveals the complete note. The envelope jumps to it from the album. Reduced motion suppresses automatic typing and animation.

To customize the drawings, edit the words and color ramps in `garden.js`. To use custom scene footage, replace the matching JPG poster and MP4 loop in `samples/`. You can also add a setting such as `scenes: { heart: { intro: 'intro.mp4', loop: 'loop.mp4' } }` to `note.js`.

## Publish

Use a static host for public content. Keep paths relative when hosting under a GitHub Pages project path. Update the title, description and preview in `index.html`. Check that the preview URL opens without a login. Never put private originals in a public repository, including in an earlier commit.
