export type PlaceCategory = "restaurant" | "shop" | "service" | "attraction";

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  city: string;
  address: string;
  description: string;
  created_at: string;
  avg_rating: number;
  reviews_count: number;
};

export type Review = {
  id: string;
  place_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

const API_BASE =
  (import.meta as unknown as { env: Record<string, string> }).env?.VITE_API_BASE ??
  "http://localhost:8080";

export async function fetchPlaces(params: {
  q?: string;
  city?: string;
  category?: string;
  minRating?: string;
}): Promise<Place[]> {
  const url = new URL("/api/places", API_BASE);
  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error("Nie udało się pobrać listy.");
  const data = (await res.json()) as { places: Place[] };
  return data.places;
}

export async function fetchPlaceDetails(id: string): Promise<{
  place: Place;
  reviews: Review[];
}> {
  const res = await fetch(new URL(`/api/places/${id}`, API_BASE));
  if (!res.ok) throw new Error("Nie udało się pobrać szczegółów.");
  return (await res.json()) as { place: Place; reviews: Review[] };
}

export async function createReview(
  placeId: string,
  payload: { author_name: string; rating: number; comment: string }
): Promise<Review> {
  const res = await fetch(new URL(`/api/places/${placeId}/reviews`, API_BASE), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Nie udało się dodać recenzji.");
  const data = (await res.json()) as { review: Review };
  return data.review;
}

