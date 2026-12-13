# Break the Hash

A cute, interactive web puzzle game about hash functions. You're a friendly hacker breaking into **HashCorp**, with your robot-blob sidekick **Nibble**. Every level uses a hash with exactly one flaw. You exploit it, HashCorp patches it, and the next level gets a little stronger. By the end you know what a secure password system needs: position-sensitivity, nonlinear scrambling, a long output, unique salts, slow password hashing, and a password that isn't on a list.

| Level | Hash | Property attacked | Lesson |
|---|---|---|---|
| 0 · The Doorman | first letter | pre-image | any matching input gets in |
| 1 · Letter Sum | sum of letters | second pre-image | order/position must matter |
| 2 · Weighted mod 29 | Σ i·cᵢ mod 29 | pre-image ×2, second pre-image | linear hashes fall to modular inverses |
| 3 · The Scrambler | first 3 hex of SHA-256 | partial pre-image (mining), collision | short outputs → brute force; birthday paradox |
| 4 · The Leak | SHA-256, no salt | pre-image (via guessable passwords) | lookup tables crack guessable passwords |
| 5 · Salt | SHA-256(salt + pw) + slow hash | pre-image (via guessable passwords) | salts stop tables; slow hashes stop guessing |

Everything runs in the browser. There's no backend; progress is saved in `localStorage`.

## Run locally

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest unit tests for the hash & math library
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

**Presenting in class?** Add `?demo=1` to the URL (e.g. `http://localhost:5173/?demo=1`). It unlocks every level and adds a **Skip** button.

## Deploy to Vercel

Option A, from GitHub:

1. Create an empty GitHub repo, then:
   ```bash
   git init
   git add .
   git commit -m "Break the Hash"
   git branch -M main
   git remote add origin https://github.com/<you>/break-the-hash.git
   git push -u origin main
   ```
2. On vercel.com, choose **Add New… → Project** and import the repo. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`). Click **Deploy**.

Option B, from the command line:

```bash
npx vercel          # first run: log in and accept the detected Vite settings
npx vercel --prod   # deploy to production
```

`vercel.json` includes an SPA rewrite to `index.html`. There are no environment variables or secrets.

## Project layout

```
src/lib/hashes.ts        hash + math library (letters, sumHash, weightedMod29, mod, modInverse, sha256Hex, truncHash…)
src/lib/hashes.test.ts   unit tests (incl. js-sha256 vs WebCrypto crypto.subtle)
src/components/          Nibble, Hash Machine, level shell, UI kit
src/content/notes.tsx    Learn more panel content + glossary
src/levels/              Level0–Level5 (Bonus.tsx is unused, removed from the game)
src/screens/             title, map, level complete / patch installer, finale + certificate
```

## Credits

Made with Vite, React, TypeScript, Tailwind CSS, Framer Motion, [js-sha256](https://github.com/emn178/js-sha256) and [canvas-confetti](https://github.com/catdad/canvas-confetti). Fonts: Fredoka, Nunito and JetBrains Mono (Google Fonts). Nibble and Glitch are original characters. LinkedIn breach facts are from [TechCrunch](https://techcrunch.com/2016/05/18/117-million-linkedin-emails-and-passwords-from-a-2012-hack-just-got-posted-online) and [KrebsOnSecurity](https://krebsonsecurity.com/2016/05/as-scope-of-2012-breach-expands-linkedin-to-again-reset-passwords-for-some-users/).
