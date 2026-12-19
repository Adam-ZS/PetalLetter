// Public demo. Everything in this file can be read by visitors.
const card = {
  recipient: 'sunshine',
  monogram: 'p.l.',
  code: '1402', // DDMM. Use '' to skip the demo gate.
  hint: 'demo code · 1402',
  music: 'samples/chimes.mp3', // '' for silence
  autoplay: false,
  letter: `I picked a flower for every little thing that reminded me of you today.

The first was for the song at the bakery. The second was for the two birds sharing a windowsill.

By lunchtime, I had a whole garden.

هذه الزهور لك

With love`,
  memories: [
    { image: 'samples/dawn.svg', caption: 'first light' },
    { image: 'samples/sea.svg', caption: 'the coast' },
    { image: 'samples/bloom.jpg', video: 'samples/bloom.mp4', caption: 'in bloom' },
    { image: 'samples/hills.svg', caption: 'the long way' },
    { image: 'samples/night.svg', caption: 'ضوء القمر' },
    { image: 'samples/dusk.svg', caption: 'golden hour', layout: 'wide' }
  ],
  // Scene names map to samples/NAME.jpg and samples/NAME.mp4.
  interludes: { 2: 'tulips', 4: 'sakura' },
  // Optional translated names, e.g. { ar: 'نور' }. Leave blank for just the phrase.
  names: {}
};
