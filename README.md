# لوحتي (My Board)

Two tools for the session, in one offline app: «جدولي» (a picture schedule with a «خلصنا» box, now/next, or the whole session) and «نجومي» (tokens towards a reward the child picks).

- Saved on the device only: no accounts, no cloud. Photos stay in the browser.
- The lock hides the editing controls; the therapist code opens them.
- `scripts/make-cards.py` copies pictures and words from `../vocabulary-builder`. Run `node scripts/build-pwa.cjs` before publishing.
- Test: `node tests/browser.cjs` (Chromium and WebKit).
