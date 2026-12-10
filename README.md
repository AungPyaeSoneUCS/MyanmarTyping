<div align="center">

# ⌨️ Myanmar Unicode Typing

**A modern Myanmar Unicode typing trainer — practice, learn, and track your progress in the browser.**

Built with **Next.js + TypeScript + Tailwind CSS**.

🌐 **Live:** https://myanmartypings.vercel.app/  
👤 **GitHub:** https://github.com/AungPyaeSoneUCS

[Features](#-features) · [Install](#-install) · [Run](#-run) · [How to Use](#-how-to-use) · [PWA Install](#-install-as-an-app-pwa)

</div>

---

## ✨ Features

- **📚 5 Categories** — Structured lessons across **Basic, Intermediate, Advanced, Professional, and Extra Practice**.
- **📝 Myanmar Word Practice** — Type real dictionary words grouped by part of speech: nouns, verbs, adjectives, adverbs, pronouns, conjunctions, particles, and postpositions.
- **🌧️ Two Word Games** — **Game I** uses lesson words with three speed levels. **Game II** uses the Myanmar word collection with four part-of-speech levels and saved best scores.
- **⌨️ English → Myanmar Key Mapping** — Type with a physical English-layout keyboard; keys are mapped to Myanmar Unicode characters automatically (no Myanmar keyboard required).
- **🎯 Real-time Feedback** — Correct/wrong highlighting, current-character cursor, and an on-screen keyboard with pending key & Shift hints.
- **📊 Accuracy & Speed Tracking** — CPM and accuracy % saved per session (localStorage).
- **🌗 Day / Night Mode** — Toggle light/dark theme (saved).
- **⛶ Full Screen** — Enter or exit browser full screen from the navbar for distraction-free practice.
- **📲 PWA Support** — Install as an app on desktop or mobile.
- **💾 Local Progress** — Lesson progress and statistics stored locally in your browser.

## 🧰 Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

## ✅ Install

### Prerequisites

- [Node.js](https://nodejs.org/) **20.9+** (22 LTS recommended) — the version in `.nvmrc`
- npm

### Setup

```bash
# clone the repo
git clone https://github.com/AungPyaeSoneUCS/MyanmarTyping.git
cd MyanmarTyping

# install dependencies
npm install
```

## ▶️ Run

### Development

```bash
npm run dev
```

Open **http://localhost:3000**.

> If you use `nvm`, run `nvm use` first: `.nvmrc` pins Node 22.

> The service worker is automatically disabled/unregistered in development so a cached old HTML document cannot cause React hydration errors. Hot reload will show code changes immediately.

### Production

```bash
npm run build
npm start
```

Open **http://localhost:3000**.

> PWA offline/install support is enabled in the production build.

## 🕹️ How to Use

1. Open the app in your browser.
2. From the home screen choose:
   - **Take Lesson** — continue structured lessons (Basic → Intermediate → Advanced → Professional).
   - **Practice I / II / III** — random exercises, category lessons, or consonant-group lessons.
   - **Myanmar Words** — type real words grouped by part of speech.
   - **Game I / Game II** — falling-word typing games with saved best scores.
   - **Statistics** — view saved results.
   - **Settings** — change typing options.
   - **About** — project and developer links.
3. Click the typing area and start typing.
4. Use your **English keyboard** (physical layout). The app converts it to Myanmar characters automatically.
5. Follow the on-screen keyboard: **burnt tangerine = next key**, **blue = Shift key**.
6. When a line is completed, the next exercise loads automatically. Lesson stats/progress are saved.

### Settings

- **Prevent typing past errors** — blocks advancing until the correct key is typed.
- **Disable current character highlight** — hides the cursor highlight.
- **Hide on-screen keyboard** — hides the keyboard helper.
- **Reset progress/statistics** — clears local saved data.

## 📲 Install as an App (PWA)

1. Run the production build (`npm run build && npm start`) or open the deployed HTTPS site.
2. Click **Install App** on the home screen (or use the browser's install menu).
3. Launch it as a standalone app.

> PWA install works best on **HTTPS** or **localhost**. The service worker is disabled in `npm run dev` to avoid stale cached pages.

## 🎨 Design

The UI uses the editorial **Diagram Design** system: paper/ink surfaces, hairline rules, 4/6/8px radii, no shadows, one burnt-tangerine accent, and an Instrument Serif + Geist + Geist Mono type split. See [DESIGN.md](DESIGN.md) for the token table and component rules.

## 📁 Project Structure

```text
.
├── public/                 # fonts, icons, service worker, static assets
├── scripts/                # word-data generator for the Myanmar word modes
├── src/
│   ├── app/                # routes (/, /lesson, /practice, /practice-2, /practice-3, /words, /game, /game-2, /stats)
│   ├── components/         # typing UI, word game, keyboard, theme toggle, PWA
│   ├── data/               # lesson content + generated Myanmar word data
│   └── lib/                # keyboard mapping, lesson logic, word data, storage
├── myanmar-word/           # MyanmarWords research data (source for word modes)
├── godot-original/         # original Godot project (reference)
├── package.json
└── README.md
```

## 📝 Notes

- The original Godot project is kept in godot-original/ for reference.
- The Myanmar word practice and Game II data are generated from `myanmar-word/json-files` with `npm run generate:words`.
- Progress and stats are stored in browser localStorage (device/browser specific). 

## 👤 Author

- **Aung Pyae Sone** — https://github.com/AungPyaeSoneUCS

## 📄 License

See repository assets/content for license details.
