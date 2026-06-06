export type Role = "customer" | "booster" | "admin";
export type UserStatus = "active" | "suspended" | "banned";

export type OrderStatus =
  | "draft"
  | "waiting_payment"
  | "open"
  | "accepted"
  | "in_progress"
  | "submitted"
  | "completed"
  | "cancelled"
  | "disputed"
  | "refunded";

export interface User {
  id: number;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  email_verified_at: string | null;
  phone_verified_at: string | null;
  is_restricted: boolean | null;
  display_name: string | null;
}

export interface Wallet {
  id: number;
  kind: string;
  currency: "VND";
  balance: number;
}

export interface GameRank {
  id: number;
  name: string;
  tier: string | null;
  order_index: number;
}

export interface GameServer {
  id: number;
  name: string;
  code: string | null;
}

export interface GameMode {
  id: number;
  name: string;
}

export interface Game {
  id: number;
  slug: string;
  name: string;
  icon_url: string | null;
  banner_url: string | null;
  active: boolean;
  // Chỉ có ở endpoint chi tiết /games/{slug}
  ranks?: GameRank[];
  servers?: GameServer[];
  modes?: GameMode[];
}

/** Đơn công khai trên chợ (non-sensitive). */
export interface MarketplaceOrder {
  code: string;
  title: string;
  status: OrderStatus;
  price: number;
  deadline_at: string | null;
  created_at: string;
  game: Game | null;
  current_rank: GameRank | null;
  target_rank: GameRank | null;
  server: GameServer | null;
  mode: GameMode | null;
}

/** Đơn đầy đủ cho participant (kèm description, không có game_account). */
export interface Order extends MarketplaceOrder {
  platform_fee: number;
  customer_id: number;
  booster_id: number | null;
  description: string | null;
  accepted_at: string | null;
  started_at: string | null;
  submitted_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
}

export interface ApiError {
  message: string;
  error?: string;
  errors?: Record<string, string[]>;
}

/** Laravel paginated collection shape. */
export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}
