# Pranshu Bharti — Portfolio

A single-page portfolio built with React and plain CSS. The 3D object, particle field and
scroll animation are written directly on HTML canvas (`src/components/`, `src/lib/motion.js`).
It does not use Three.js, React Three Fiber, GSAP, Framer Motion, Vite or Tailwind.
Icons are Lucide icons via `react-icons`.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev      # builds and serves http://localhost:5173
npm run build    # production files in dist/
```

The dev server does not auto-reload. Stop it and run it again after editing.

## What moves

- Particle field with cursor repulsion, ripples, constellation lines, depth parallax and digital waves
- One portrait that travels from Home into About as you scroll, and back (screens wider than 900 px)
- A technology orbit (hover, tap or keyboard), custom desktop cursor, click feedback

The intro waits for fonts and the portrait, with a 2.2 second cap. No WebGL is needed.

## Themes

- The sun/moon button in the navigation switches between dark and light without reloading.
- The first visit follows the system setting. After the visitor chooses, the choice is saved in local storage.
- CSS colours are the two variable blocks at the top of `public/styles.css`. Canvas colours (particles, 3D object, charts) are in `src/lib/theme.js`.

## Sound

- Off on every visit. Nothing is created or played until the visitor presses the speaker button.
- The arrow beside it opens volume and an optional "Terminal typing" switch. Both are remembered.
- All sounds are synthesised by `src/lib/sound.js` with the Web Audio API, so there are no audio files and no licences.
- Audio is suspended while the tab is hidden. On iPhones, the silent switch may mute it.

## Add your files

Put these in `public/assets/`, using exactly these names, then rebuild:

| File | What it fills |
|---|---|
| `profile.jpg` / `.png` / `.webp` | Portrait in Home and About |
| `resume.pdf` | Both resume buttons (downloads as `Pranshu-Bharti-Resume.pdf`) |
| `certificate-aws.jpg` / `.png` / `.webp` | AWS certificate preview and full view |
| `certificate-nptel.jpg` / `.png` / `.webp` | NPTEL certificate preview and full view |

- A square crop with the face in the upper middle works best. A transparent PNG cutout shows the glow behind you.
- Images are used as they are, so resize them first (portrait about 900 px, certificates about 1600 px wide).
- Certificates often show ID numbers or QR codes. Check what you are happy to publish.

## Project repository links

In `src/data.js`, fill in `repo: ''` for each project. Until then the buttons open your GitHub profile
and say the repository link is coming soon.

## Deploy to Vercel

1. Create a GitHub repository and push this folder:
   ```bash
   git init && git add . && git commit -m "Portfolio"
   git branch -M main
   git remote add origin <your-repository-url>
   git push -u origin main
   ```
2. On vercel.com choose **Add New → Project** and import the repository.
3. Keep the detected settings (`vercel.json` sets build command `npm run build`, output `dist`) and deploy.

## Editing

Text, skills, projects and certificates are in `src/data.js`. Colours: see Themes above.

## Notes

- Fonts load from Google Fonts, with system fonts as a fallback.
- The finance chart and ticker are randomly generated and labelled as simulated.
- The project previews are concept illustrations, not screenshots.
- With "reduce motion" switched on, continuous animation is turned off.
