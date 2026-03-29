export type Review = {
  name: string;
  date: string;
  text: string;
  rating: number;
};

export type ScoreBreakdown = {
  cleanliness: number;
  accuracy: number;
  checkIn: number;
  communication: number;
  location: number;
  value: number;
};

export type Property = {
  id: string;
  unit: string;
  building: string;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  floor: string;
  built: number;
  title: string;
  description: string;
  price: number;
  minStay: number;
  maxGuests: number;
  priceType?: "month";
  amenities: string[];
  highlights: string[];
  airbnb?: string;
  images: string[];
  rating: number;
  reviewCount: number;
  hostName: string;
  superhost: boolean;
  guestFavorite: boolean;
  scores: ScoreBreakdown;
  reviews: Review[];
};

export const scoreLabels: Record<keyof ScoreBreakdown, string> = {
  cleanliness: "Cleanliness",
  accuracy: "Accuracy",
  checkIn: "Check-in",
  communication: "Communication",
  location: "Location",
  value: "Value",
};
