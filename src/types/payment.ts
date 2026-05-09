export type PaymentMethodType = "card" | "momo" | "cash" | "wallet";

export type PaymentMethod = {
  id: string;
  type: PaymentMethodType;
  label?: string;
  last4?: string;
  isDefault?: boolean;
};

export type PaymentIntent = {
  id: string;
  amount: number;
  currency: string;
  status: "requires_action" | "processing" | "succeeded" | "failed";
};
