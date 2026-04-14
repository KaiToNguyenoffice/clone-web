import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import {
  readCruiseBySlug,
  readHotelBySlug,
  readBlogBySlug,
  readRelatedCruises,
  readRelatedHotels,
  readBlogsBySlugs,
} from "@/lib/data";

/**
 * unstable_cache wrappers for the hot public-detail reads.
 *
 * Each page template (detail + related-items strip) previously ran 2 Prisma
 * round-trips per request, even though the response is immutable between
 * admin edits. Without Cache Components (we're on the pre-v16 cache model),
 * `unstable_cache` + tag-based invalidation is the supported way to memoize
 * DB reads across requests.
 *
 * Keys embed the slug/args so each variant gets its own cache line. Tags
 * are hierarchical:
 *   - "cruise" / "hotel" / "blog"              invalidate the whole set
 *   - "cruise:<slug>" etc.                     invalidate one record
 *
 * Admin mutation endpoints call `revalidateTag(...)` after create / update /
 * delete so the UI never serves stale content. The `revalidate` value is a
 * backstop for the rare case that a write path forgets to invalidate.
 */

const ONE_HOUR = 60 * 60;

export function getCachedCruiseBySlug(slug: string) {
  return unstable_cache(
    () => readCruiseBySlug(slug),
    ["cruise-by-slug", slug],
    { tags: ["cruise", `cruise:${slug}`], revalidate: ONE_HOUR }
  )();
}

export function getCachedHotelBySlug(slug: string) {
  return unstable_cache(
    () => readHotelBySlug(slug),
    ["hotel-by-slug", slug],
    { tags: ["hotel", `hotel:${slug}`], revalidate: ONE_HOUR }
  )();
}

export function getCachedBlogBySlug(slug: string) {
  return unstable_cache(
    () => readBlogBySlug(slug),
    ["blog-by-slug", slug],
    { tags: ["blog", `blog:${slug}`], revalidate: ONE_HOUR }
  )();
}

export function getCachedRelatedCruises(excludeSlug: string, take = 3) {
  return unstable_cache(
    () => readRelatedCruises(excludeSlug, take),
    ["related-cruises", excludeSlug, String(take)],
    { tags: ["cruise"], revalidate: ONE_HOUR }
  )();
}

export function getCachedRelatedHotels(excludeSlug: string, take = 3) {
  return unstable_cache(
    () => readRelatedHotels(excludeSlug, take),
    ["related-hotels", excludeSlug, String(take)],
    { tags: ["hotel"], revalidate: ONE_HOUR }
  )();
}

export function getCachedBlogsBySlugs(slugs: string[]) {
  // Key uses a sorted, joined slug list so different orderings of the same
  // set share a cache entry.
  const key = [...slugs].sort().join(",");
  return unstable_cache(
    () => readBlogsBySlugs(slugs),
    ["blogs-by-slugs", key],
    { tags: ["blog"], revalidate: ONE_HOUR }
  )();
}

/**
 * Invalidation helpers for admin mutation endpoints.
 *
 * Next 16 requires a profile as the second arg to `revalidateTag`. We use
 * `"max"` (stale-while-revalidate) — the admin UI sees its own mutations
 * via the endpoint's own response, and any visitor still reading cached
 * detail pages gets stale content for a blink while Next regenerates in
 * the background. This avoids a thundering-herd of synchronous Prisma
 * reads right after an edit.
 *
 * If immediate expiration is ever required (e.g. pricing hot-patch from a
 * webhook), swap the profile to `{ expire: 0 }`.
 */
export function invalidateCruise(slug?: string) {
  revalidateTag("cruise", "max");
  if (slug) revalidateTag(`cruise:${slug}`, "max");
}

export function invalidateHotel(slug?: string) {
  revalidateTag("hotel", "max");
  if (slug) revalidateTag(`hotel:${slug}`, "max");
}

export function invalidateBlog(slug?: string) {
  revalidateTag("blog", "max");
  if (slug) revalidateTag(`blog:${slug}`, "max");
}
