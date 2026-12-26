# Sky Valley Hauling: finish list

Preview: `/clients/sky-valley-hauling` (built 2026-12-26 from the owner's Facebook page).

## Ask the owner

- **Email for quote requests.** Not on his Facebook page. Until we have it, requests go to BlueJays. Set `CLIENT_EMAIL` in the job route.
- **Real prices.** The calculator runs on sample ranges and says so on the page. Set his numbers in `data.ts`, then `PRICES_CONFIRMED = true`.
- Logo file (the site uses a drawn badge in the same style until then; swap `Mark` in `art.tsx`)
- 6+ real job photos, and one before/after pair of the SAME job (replaces the drawn garage in `sweep.tsx`)
- Hours, owner's name, license and insurance, any reviews
- Which name is official: "Hauling & Transport" or "Junk Removal & Hauling"
- Towns: Monroe is confirmed. Sultan, Startup, Gold Bar and Index are listed from the map (Highway 2), not from the owner. Edit `TOWNS` in `data.ts`.
- Read the FAQ and service one-liners in `data.ts` with them. The service names are theirs; the short descriptions are ours.

## Higgsfield shots (scenery only, never a fake crew, customer or job)

Export WebP, 1600px long edge, under 150 KB. Loops: 6 seconds, silent, MP4 under 2 MB.

1. **Closer background loop, 16:9.** "Slow aerial push up a wide river valley in the Washington Cascades at sunrise, evergreen foothills, jagged snow-capped peaks, teal river beside a two-lane highway, low gold sun, light mist, natural color, no people, no vehicles, no text."
2. **Pickup section still, 21:9.** "Two-lane highway through evergreen forest toward snowy Cascade peaks, early gold light, wet asphalt, empty road, photographic, no people, no vehicles, no text."
3. **Social launch clip, 9:16.** Animate `og-image.jpg`: "Flat illustrated scene, truck wheels turn, road lines move left, sun rays turn slowly, camera locked, artwork style unchanged."

## Competitor scorecard (not built)

The cloud session could not open these sites, so nothing was scored. Open each one, score the same 12 points as Go Getter's (`_shared/scorecard.tsx` does the layout), then add `scorecard/page.tsx`:

- https://www.gobigjunkremoval.com/go-big-junk-removal-monroe-wa
- https://www.busbyjunkremoval.com/monroe
- https://readyremove.com/junk-removal-monroe-wa/
- https://broshauling.com/junk-hauling-monroe-washington/
- https://www.radexcavation.com/service-area/monroe-wa
- https://goloadup.com/junk-removal/wa/monroe/
- https://dropcurb.com/wa/monroe

Score Sky Valley honestly too: no prices, reviews, job photos or hours on the site yet.

## On signing day

- `CLIENT_EMAIL` in `src/app/api/clients/sky-valley-hauling/job/route.ts` (goes to BlueJays now)
- `robots` in `layout.tsx` (noindex now), domain entry in `src/middleware.ts`

## Deploy note

- 2026-12-26: the first production deploy (PR #84) failed on Vercel. The same code built cleanly on the preview and locally, so it was retriggered with this commit. If it fails again, read the Vercel build log.
