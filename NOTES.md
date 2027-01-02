# Rearrange Practice — project notes (for future Claude sessions)

Owner: Junayed (Bangla speaker; reply in concise Bangla). Site: https://jayedkhandokar652-png.github.io/practice/ (GitHub Pages, branch `main`, root).

## Files
- `index.html` — the whole app (HTML/CSS/JS in one file). 32 topics, 320 sentences (`const SETS`; topics 20–32 recorded 2026-12-29), welcome overlay, Firebase (Auth, Firestore, Analytics) in the last `<script type="module">`.
- `tavi.mp3`, `zali.mp3` — one long recording per voice (24 kHz mono, CBR 48k, no Xing header). Sentence timings are stored in `index.html` inside `const REC` (`cuts` = mid-gap, `b` = sentence start, `f` = sentence end, in seconds; +0.046 s encoder delay already added).
- Sentence number N (1..190) is global across topics in order; `recBase()` adds the sentences of earlier topics.

## Voices
- Only the recorded voices Tavi and Zali are offered (practice-page voice picker `#vsel`, default Tavi). `playRec()` plays continuously from sentence start and stops at `REC.x.f[last]+0.03`; highlight follows `cuts`.
- Playback must start in the tap (no waiting for load) or phone browsers block it.
- Audio was generated in AI Studio from `audio-script-tagged.txt` (one paragraph per sentence, tags like `<breath>`, `<long pause>`, `<giggle>`, `<whispers>`, `<sigh>`). Tags use angle brackets from the AI Studio expression list.
- Cuts were found by silence detection + dynamic programming against sentence length (no speech recognition available). Verify new voices by transcribing (Whisper) if the sandbox has network egress; otherwise the owner spot-checks with a clip-check HTML page.

## Adding a new voice
1. Owner generates audio from the same script and sends the mp3 with the voice name.
2. Re-encode to CBR 48k mono 24 kHz without Xing, detect silences, align to sentence lengths, add `{name, src, cuts, b, f}` to `REC`.
3. Put the mp3 at the repo root and push to `main`.

## Other
- localStorage keys: `rp.v2` (state), `rp.sync`, `visitor.name`, `rp.cname:<uid>`.
- Login is required only when starting a rearrange (gate), not on entering the site.
- Pending: card design with inline "সম্পন্ন"/"সন্দেহ" next to "অনুশীলন →"; audit items; Search Console meta tag; Google AI section; custom domain (deferred).

## Verifying audio cuts (done 2026-12-09)
- With "Allow network egress" on, `pip install --break-system-packages sherpa-onnx` works and the Whisper model can be downloaded from the GitHub release `k2-fsa/sherpa-onnx` → `asr-models/sherpa-onnx-whisper-base.en.tar.bz2` (huggingface.co is blocked).
- Method: transcribe each sentence window `[b-0.03, f+0.03]` and compare with the expected text; extra leading/trailing words or ratio < 0.8 flag a bad cut (names/numbers like Hatem, Taimur, "eighteen" are normal ASR noise). For a bad boundary, try neighbouring silences and keep the one where both adjacent sentences match best.
- Result: Tavi all fine; Zali boundary 148/149 was wrong and is fixed.

## Voices extended to 320 sentences (2026-12-29; topics 20–32 re-recorded with styled script, same day, `?v=3`)
- New audio (topics 20–32, 130 sentences) was appended byte-wise to tavi.mp3/zali.mp3 (old frames untouched; new part re-encoded CBR 48k 24kHz mono, no Xing/ID3). New times = old duration (941.568 / 1025.712 s) + 0.046 + t. `src` has `?v=2` to bust cache. `cuts` now has 321 entries (final end cut added).
- Cuts: silencedetect + Whisper small.en word alignment (sherpa-onnx; models from GitHub release asr-models). Verified all 260 new windows by ASR (ratio >= 0.85). Short gaps: tavi 27 s3, tavi 30 s10, zali 24 s3, zali 28 s10, zali 30 s10. Small noise blip before tavi 23 s7.
- Word highlight: REC.x.w[g] = per-word start times (s, relative to b) for all 320 sentences, from Whisper small.en alignment + fine silence warp (verified unbiased: best hit-rate at 0 shift); falls back to character-weight estimate when missing (sentences 1–190). Styled audio has gasps/laughs inside b..f so proportional timing lagged.

## v3 redesign "Aurora Glass" + "আমার সিলেবাস" (2027-01-01)
- Rollback point = commit `ef17a67` (last version before the redesign): `git checkout ef17a67 -- index.html`.
- Look: extra CSS block `<style id="v3">` appended after the main `<style>` (old class names/IDs kept; the block overrides them). Home = sticky glass top bar, dark teal hero card (greeting + progress ring + animated "rearranging chips" + 3 stats + big start button), syllabus card, word-of-the-day + daily-goal cards, 10 badges, map card, topic cards with glossy emoji tiles, floating bottom dock (home only). Practice/result pages got the same glass/gradient polish. Dark mode tuned too.
- "আমার সিলেবাস": a student picks any topics (full-screen builder `#sylv`, preset "নবম শ্রেণি · প্রথম সাময়িক" = `PDF9`, up to 8 syllabi). The active syllabus filters the home list/stats/pills, the big start button, and the prev/next buttons inside practice. Topic identity = **title** (so reordering `SETS` is safe; a title that no longer exists is silently dropped).
- New data is **device-only** (NOT synced to Firestore, on purpose — no sync-schema change): `rp.syl` = `{list:[{id,name,titles[],at}],active}`, `rp.loc` = `{days:{yyyy-mm-dd:count},seen:{badgeId:1},goal:1..3,init:1}` (daily streak/goal + earned badges). First run seeds badges silently (no toast flood for old users).
- Emoji per topic: `EMO` map in the v3 script block (fallback 📖 for a new topic — add an entry when adding topics). Word of the day is picked from each topic's `vocab`.
- Back button: `window.__ov` (open/done/pop) closes the map and the builder before leaving the page. Any new full-screen overlay should call `__ov.open(closeFn)` / `__ov.done()`.
- `window.__hi()` re-writes the home greeting (called when the welcome screen closes and after a rename).
- Welcome animation: letters fly in scattered and assemble (`wpAsm`), burst fires when they land, per-letter light sweep (`wpLs`), floating chips `.fc`, tagline `.tg`. Reduced-motion is respected.
- Fixed old bug: the practice page could scroll sideways ~20 px (the "সম্পন্ন" stamp scaled outside the sheet) → `.sheet{overflow-x:clip}`.
- `/story/*` SEO pages are unchanged (not restyled yet).
- Blender was requested for 3D visuals but could not be installed in that chat (network was blocked); the 3D look is pure CSS/SVG/emoji.

## ৩ডি ছবি (2027-01-02)
- `assets/icons/*.webp` (৩২টি, 120px), `assets/badges/<badgeId>.webp` (১০টি, 144px), `assets/hero.webp` (320px, শুধু ≥760px-এ)। Blender (`pip install bpy`) দিয়ে রেন্ডার।
- `index.html`: `ICN` (title → ফাইলের নাম), `img3()`/`emoH()`, `<style id="img3d">`। ছবি না পেলে ইমোজি দেখায়। নতুন topic যোগ হলে `ICN`-এ না দিলে শুধু ইমোজি থাকবে।
