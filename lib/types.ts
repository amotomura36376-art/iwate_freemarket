export type Profile = {
  id: string;
  email: string;
  nickname: string;
  faculty: string;
  created_at: string;
};

export type Item = {
  id: string;
  seller_id: string;
  buyer_id: string | null;
  title: string;
  description: string | null;
  price: number;
  category: string;
  pickup_location: string;
  image_url: string | null;
  status: string;
  created_at: string;
};

export type Message = {
  id: string;
  item_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

export type ActionState = {
  error?: string;
  message?: string;
} | null;

export type SearchParams = Record<string, string | string[] | undefined>;
