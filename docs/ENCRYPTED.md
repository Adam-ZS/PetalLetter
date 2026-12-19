# Build a separate encrypted album

Use this workflow on a local copy. Keep the public template unchanged. The four-digit demo is a puzzle. The optional Vercel build uses a separate long passphrase and encrypts the letter, captions, stills and clips with AES-256-GCM.

1. Use Node.js 20 or newer. Run `node tools/test.mjs` to test the API and encryption round trip with sample media.
2. Create a local `private/` directory beside `index.html`. Copy [the example](../tools/example.json) to `private/card.json`. Put the referenced files directly inside `private/`. Acceptable filenames end in JPG, JPEG, PNG or MP4. Each clip needs a still image. Do not commit this folder or serve the project root while private data is present.
3. Generate a key in a local shell. Save it in a password manager. Keep the same value for deployment.

```sh
export CARD_KEY="$(node -p "require('node:crypto').randomBytes(32).toString('base64')")"
node tools/seal.mjs
```

4. Inspect the newly created `sealed/` folder. Only this folder should be deployed. Public illustrations, site text, preview and music remain visible. The generator refuses to overwrite an existing output directory. Move earlier output aside before building again.
5. Create a Vercel project with the static HTML preset and Node functions. Set the server environment variable `CARD_KEY` to the exact generated value and `CARD_PASSWORD` to an independent random passphrase between 16 and 256 characters. Never include either in browser files. Deploy from inside `sealed/` using the Vercel CLI with `vercel --prod`. Confirm the variables apply to production and open the HTTPS URL.
6. Check an incorrect passphrase, then the correct one. Verify the media and letter on a second device.

The server sends the album key to an authorized browser. Recipients can save decrypted files and the key. Changing only the password cannot revoke a key someone has already saved. Use a fresh key and rebuild to rotate it. The example throttles failures in memory per function instance. Add platform-level rate limits and access controls for sensitive content.
