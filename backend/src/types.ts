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

