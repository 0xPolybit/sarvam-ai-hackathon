
import { culturePlaces, placeQuery, type CulturePlace } from "../../../content/culture";
import { cities, languageOrder, type LanguageCode } from "../../../content/languages";
import { apiPassed } from "../../../lib/entry";

let windowStart = 0;
let calls = 0;

const normalize = (name: string) => name.toLowerCase().replace(/[’']/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function matchesPlace(place: CulturePlace, city: string, name: string, address: string) {
  const expected = normalize(place.name);
  const actual = normalize(name);
  const area = normalize(place.area.split(",").at(-1) ?? place.area);
  const location = normalize(address);
  const cityMatch = location.includes(normalize(city));
  const areaMatch = location.includes(area);
  return Boolean(actual && (actual === expected || actual.startsWith(expected + " ") ||
    expected.startsWith(actual + " ")) &&
    (place.interest === "food"
      ? areaMatch && (cityMatch || area !== normalize(city))
      : cityMatch || areaMatch));
}

export async function GET(request: Request) {
  if (!(await apiPassed(request)) || request.headers.get("sec-fetch-site") === "cross-site")
    return new Response(null, { status: 403 });
  const params = new URL(request.url).searchParams;
  const target = params.get("city") as LanguageCode;
  const place = languageOrder.includes(target)
    ? culturePlaces[target].find((entry) => entry.id === params.get("place"))
    : undefined;
  if (!place) return new Response(null, { status: 404 });
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const headers = { "cache-control": "no-store" };
  if (!key) return new Response(null, { status: 204, headers });

  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    calls = 0;
  }
  if (calls >= 30) return new Response(null, { status: 429, headers });
  calls++;

  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.rating,places.userRatingCount",
      },
      body: JSON.stringify({ textQuery: placeQuery(target, place), pageSize: 1, regionCode: "IN" }),
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    });
    if (!response.ok) return new Response(null, { status: 502, headers });
    const { places } = await response.json();
    const result = places?.[0];
    if (
      typeof result?.displayName?.text !== "string" ||
      typeof result.formattedAddress !== "string" ||
      !matchesPlace(place, cities[target].city, result.displayName.text, result.formattedAddress) ||
      typeof result.rating !== "number" || result.rating < 1 || result.rating > 5 ||
      !Number.isInteger(result.userRatingCount) || result.userRatingCount < 1
    ) return new Response(null, { status: 204, headers });
    return Response.json({ rating: result.rating, count: result.userRatingCount }, { headers });
  } catch {
    return new Response(null, { status: 502, headers });
  }
}
