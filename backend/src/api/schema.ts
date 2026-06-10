import { z } from "zod";

export const PlaceCategorySchema = z.enum([
  "restaurant",
  "shop",
  "service",
  "attraction"
]);

export const CreateReviewSchema = z.object({
  author_name: z.string().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3).max(1000)
});

