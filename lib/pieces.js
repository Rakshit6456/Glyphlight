// Everything the page says about each piece lives here, so copy changes stay in one file.

export const PIECES = [
  {
    id: "hours",
    number: "01",
    name: "Hours",
    kind: "Live wallpaper · clock",
    title: "A lake that keeps your time.",
    text: "Sun, moon, stars, water and the lamp in the cabin all follow your real clock. Leave it on a second screen and the day passes quietly beside your work.",
    points: [
      "Reads your local time, or start it at any hour",
      "A whole day exports as a 24 second video",
      "Landscape, portrait and square layouts",
    ],
    command: "python3 hours.py",
    media: { src: "/media/hours.mp4", poster: "/media/hours.jpg", ratio: "16 / 9", crisp: true },
  },
  {
    id: "rain-room",
    number: "02",
    name: "Rain Room",
    kind: "Pixel art · focus timer",
    title: "A study room with a Pomodoro clock.",
    text: "Rain on the glass, a city past it, a cat asleep on the sill. The timer sits in the corner, and the rain and thunder are synthesised when it starts.",
    points: [
      "25 minute focus and 5 minute break, both adjustable",
      "Soft chimes when a session ends",
      "Exports with its own rain soundtrack",
    ],
    command: "python3 rain_room.py --focus 50 --rest 10",
    media: { src: "/media/rain-room.mp4", poster: "/media/rain-room.jpg", ratio: "16 / 9", crisp: true },
  },
  {
    id: "breathe",
    number: "03",
    name: "Breathe",
    kind: "Calm tool",
    title: "Pace your breath with a jellyfish.",
    text: "It swells as you breathe in, drifts while you hold, and pulses upward as you breathe out. Chimes mark each change, so you can close your eyes.",
    points: [
      "Box, 4-7-8 and steady breathing patterns",
      "Switch pattern with a key press",
      "Portrait export for phones",
    ],
    command: "python3 breathe.py --pattern unwind",
    media: { src: "/media/breathe.mp4", poster: "/media/breathe.jpg", ratio: "9 / 16", narrow: true },
  },
  {
    id: "ridge",
    number: "04",
    name: "Ridge",
    kind: "Music visualiser",
    title: "Your song, drawn as a mountain range.",
    text: "Each line is a slice of the music. New slices arrive at the bottom and climb, so the last few seconds of a track become a landscape.",
    points: [
      "Reads any audio file ffmpeg understands",
      "Four colour themes and your own title",
      "Exports square, portrait or wide, with the audio",
    ],
    command: 'python3 ridge.py song.mp3 --title "Night Drive"',
    media: { src: "/media/ridge.mp4", poster: "/media/ridge.jpg", ratio: "1 / 1", invert: true },
  },
  {
    id: "relief",
    number: "05",
    name: "Relief",
    kind: "Print · poster maker",
    title: "Typeset maps of places that do not exist.",
    text: "Every seed grows a different mountain range, contoured, tinted and labelled. Save it at 300 dpi for A4, A3 or A2, or as a phone wallpaper.",
    points: [
      "Five curated palettes, any title you like",
      "Print resolution, with paper grain",
      "The terrain is invented, not real map data",
    ],
    command: 'python3 relief.py --title "Where We Met" --out poster.png',
    gallery: true,
  },
  {
    id: "seasons",
    number: "06",
    name: "Childhood Seasons",
    kind: "Pixel art · loop",
    title: "Summer, autumn and winter in 21 seconds.",
    text: "A house by a pond, a kite, a bicycle and a snowman, drawn as round dots on a dark grid. It was the first piece, and it loops without a seam.",
    points: [
      "Every pixel computed, 30 frames a second",
      "Press 1, 2 or 3 to jump to a season",
      "Exports as a vertical video with the code scrolling below",
    ],
    command: "python3 childhood_seasons.py",
    media: { src: "/media/seasons.mp4", poster: "/media/seasons.jpg", ratio: "1 / 1" },
  },
];

export const PALETTES = [
  { id: "alpine", name: "Alpine", seed: 42, src: "/media/relief-alpine.jpg" },
  { id: "dune", name: "Dune", seed: 53, src: "/media/relief-dune.jpg" },
  { id: "abyss", name: "Abyss", seed: 64, src: "/media/relief-abyss.jpg" },
  { id: "bloom", name: "Bloom", seed: 75, src: "/media/relief-bloom.jpg" },
  { id: "graphite", name: "Graphite", seed: 86, src: "/media/relief-graphite.jpg" },
];

export const STEPS = [
  { label: "Install", command: "pip3 install numpy pygame pillow scipy" },
  { label: "Run any piece", command: "python3 rain_room.py" },
  { label: "Make a video", command: "python3 hours.py --export day.mp4" },
];
