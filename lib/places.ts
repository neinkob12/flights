export type PlaceInfo = { city: string; country: string };

/** City and country for an IATA city or airport code, e.g. LIS -> Lisbon, Portugal. */
export async function placeInfo(code: string): Promise<PlaceInfo | null> {
  try {
    const q = new URLSearchParams({ term: code, locale: "en" });
    q.append("types[]", "city");
    q.append("types[]", "airport");
    const r = await fetch(`https://autocomplete.travelpayouts.com/places2?${q}`, { next: { revalidate: 86400 * 7 } });
    const list = (await r.json()) as { code: string; type: string; name: string; city_name?: string; country_name: string }[];
    const hit = list.find((p) => p.code === code);
    if (!hit) return null;
    return { city: hit.type === "airport" ? hit.city_name ?? hit.name : hit.name, country: hit.country_name };
  } catch {
    return null;
  }
}

export async function placeName(code: string): Promise<string | null> {
  return (await placeInfo(code))?.city ?? null;
}
