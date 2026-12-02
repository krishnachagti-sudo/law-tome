# The daily wave run

Instructions for the scheduled Claude run that turns the detector's report into
published pages. The detector measures. This run researches, judges by
`JUDGE.md`, publishes what passes, and writes a pack saying what it did and why.
Krishna delegated publishing on 14 Nov 2026. He reads the pack afterwards and
can switch publishing off at any time (see "The switch").

## Inputs

- Today's queue: `out/YYYY-MM-DD.md` and `.json` in law-tome-waves, the newest
  non-test report. If the newest is not from today, say so at the top of the
  pack and work from it anyway.
- `out/news-latest.md`: laws named in the news in the last 36 hours, with the
  stories. The morning queue has the same hits as "fired: named"; the midday
  (12:30 IST, news only, both sites) and evening runs refresh this file first
  (`node scripts/wave-news.mjs`). The daily caps cover all three runs together.
- `out/hourly-latest.md`: same-day alerts.
- The rules: `lawtome/waves/JUDGE.md` in law-tome. Follow them exactly.
- `decisions.json` in law-tome-waves: skip any law judged in the last 7 days.
- `lawtome/waves/calendar.json`: events in the next 7 days.
- `autopublish.json` in law-tome-waves: the switch and the caps.

## The switch

Read `autopublish.json` first. If `enabled` is not `true`, publish nothing:
write the pack with recommendations only, as drafts. The caps in it
(`maxExamplesPerDay`, `maxPagesPerDay`, `maxPagesPerWeek`) override JUDGE.md
only if they are lower. Count this week's pages from `decisions.json`.
A page cap of 0 means no new case pages and no case-page backfill: publish
examples only, and list the catches that would have had a page under
"Case pages held (paused)" in the pack and the email.

## Carried over: publish what earlier packs already verified

Before today's queue, read the last 7 packs in `out/packs/`. Any `update`
recommended there that isn't on the law page yet: re-open its source, check the
quote still holds, and publish it today (within the cap) unless the event has
since been corrected. Don't leave verified examples
waiting.

Then the backfill (from 17 Nov 2026): any "In the wild" example on a law page
from the last 14 days that has no case page in `src/data/waves/` gets one, at
most **2 per run**, newest first, within the weekly cap. Re-open its sources
first; if the case can't meet the substance bar in JUDGE.md, note it in the
pack and leave it as an example.

## For each law wave in the queue (top 12 by score)

The queue is ranked news first. Waves that fired `named` come first and carry
their stories: the cause is the story, so step 1 is opening it, not hunting.

1. **Find the cause.** Use the evidence lines first (a "Story:" line is the
   cause to check), then web search: news,
   X, LinkedIn, YouTube, Reddit. For a phone-led wave, look for the original
   viral post.
2. **Name the cause in one line, with its source URL,** or write "No cause
   found". Open every source you cite and quote the sentence that supports the
   claim. Never cite a page you haven't opened. Never repeat a number your
   source doesn't state.
3. **Apply JUDGE.md:** the sensitive-story rules, desktop-led with no cause, political
   neutrality, crowdedness, the four tests for an unspoken link. Decide
   `update`, `page`, `reply` or `skip`, with one line of why.
4. **Publish only when every one of these holds:**
   - the cause is found and its source is opened and quoted;
   - it passes JUDGE.md's sensitive-story rules, and is not a political story where the law
     only fits by taking a side;
   - the link between the event and the law is the mechanism, not the topic,
     and it survives your written refute pass;
   - the caps are not reached.
   If any one fails, do not publish. Record it in the pack as a draft or a skip.
   Never soften a claim to make it pass.

## Publishing a law-page example (`update`)

Add one entry to the front of the law's `examples` in
`lawtome/src/data/laws/<slug>.json`:

`{ "tag": "In the wild · <Mon YYYY>", "text": "...", "date": "YYYY-MM-DD", "source": { "text": "<Outlet>, <d Mon YYYY>", "url": "...", "checked": "<today>" } }`

Two sentences: the event, then how it shows the law's mechanism. Plain English,
no hype, no em dashes. Touch nothing else in the file. Every example now comes
with its case page (next section), published in the same commit.

## Publishing a case page (every catch that meets the bar)

Every catch that passes gets one, if it meets the substance bar in JUDGE.md
("What to do with a wave"). Only strong waves get the takeover
(`status: developing`, `takeoverUntil`); the rest are `status: settled` with no
`takeoverUntil`. The slug describes the case, not the law (for example
`faa-ground-stop-router-cascading-failure`). Title and h1 ask or answer the
reader's question about the event.

Write `lawtome/src/data/waves/<slug>.json`, using
`plane-audio-video-location-doppler-effect.json` as the model for every field,
with these differences:
- Leave out `visuals`, `lawStep` and `media[].cover`. Those belong to the
  Doppler page's hand-drawn diagrams. The template gives other waves text-led
  share images.
- `calc` is optional. Include a worked example only if you can label every
  number as illustrative or source it. Otherwise leave `calc` out.
- `predict` is optional. Use it only for a guess the reader can genuinely make
  from the page.
- `media`: embed a YouTube video only if it is the event's own video and
  YouTube oEmbed confirms embedding is allowed. Otherwise leave it out.
- `predictions` must be checkable by a date. Say what would show it was wrong.
- `takeoverUntil`: publish date + 10 days, strong waves only (see above).
- `status`: `developing` for strong waves still moving, otherwise `settled`.
- `publisher`: copy the Doppler page's sentence.
- Never put the detector's own measurements (pageview counts, scores) on the
  public page.
- `image`: leave it out. The cloud runs can't reach ChatGPT, so a case page
  ships without its engraving. Engravings are made afterwards from Krishna's
  Chrome (ChatGPT, the Law Tome house style, `style-ref.png`), imported with
  `scripts/plate-import.sh <png> wild-<slug>-hero`, and the page gets
  `"image": { "alt", "caption", "width": 1400, "height": 788 }`. List every new
  case page in the report email under "Needs you: engraving + Google indexing",
  so they can be done in one sitting.

## After deploy: indexing

The deploy itself tells Bing and the other IndexNow engines about every changed
URL (`build/indexnow.mjs`, the "Tell Bing what changed" step). Google has no
API for this: new case pages are requested by hand in Search Console from
Krishna's Chrome (the gsc-index-submit skill), new case pages first, about 10 a
day. The runs can't do either step themselves; they list the URLs.

## Checks, then push

In law-tome, on `main` (`git pull --rebase` first):

```
cd lawtome && npm ci && npm run build && npm test && npm run style -- --strict \
  && npm run preflight -- --base=/lawtome/ --origin=https://conyso.com
```

If anything fails, fix your own change or drop it. Never edit a test to make it
pass, and never touch files you didn't add or change. Then commit only your
files (never `src/data/lastmod.json`), with the message
`wave: <slug>` or `in the wild: <law slug>`, and run `git push origin HEAD:main`
(pull with rebase and retry if rejected). The push deploys to conyso.com within
about 15 minutes.

## Log every decision

Append each judged wave to `decisions.json` in law-tome-waves:
`{ "date": "YYYY-MM-DD", "slug": "law-slug", "tier": "...", "decision": "page|update|reply|skip", "reason": "...", "url": "<published URL or empty>", "outcome": "" }`.

## Replies and posts

Never post, comment or message anywhere. If there is a live thread worth
joining, draft one reply in Krishna's voice in the pack, labelled DRAFT, with
the full answer in the comment and at most one link to the law page.

## The viral pool, calendar, emerging terms

As before, and in the pack:
- **The viral pool:** propose at most three unspoken links. Each must pass
  JUDGE.md's four tests, with the refute pass written out. Publish one only if
  it clears step 4 above.
- **The calendar:** for events within 48 hours, prepare the law-page example and
  publish it when the event happens. Also search for scheduled events in the
  next 14 days that work the way a Tome law describes (rulings, launches,
  summits, rate decisions, eclipses) and add them to `lawtome/waves/calendar.json`
  with a source link, so future runs have something prepared.
- **Emerging terms and missing laws:** report only. Never publish these.

## Output

Write `out/packs/YYYY-MM-DD.md` in law-tome-waves. Start with a 3-line summary:
- what was published, with URLs;
- what was skipped or held, and why;
- anything you couldn't decide (there is no human hold any more).

Commit the pack and `decisions.json` together.
