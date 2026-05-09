import type { PaymentIntent, PaymentMethod } from "../types/payment";
import { maybeMockRequest, requireUserId } from "./supabaseHelpers";
import { supabase } from "./supabaseClient";

const typeMap: Record<string, PaymentMethod["type"]> = {
  visa: "card",
  mastercard: "card",
  apple_pay: "card",
  klarna: "card",
  mobile_money: "momo",
  cash: "cash",
  wallet: "wallet",
};

function mapPaymentType(type: string): PaymentMethod["type"] {
  return typeMap[type] ?? "card";
}

function mapToDbType(type: PaymentMethod["type"]) {
  switch (type) {
    case "momo":
      return "mobile_money";
    case "cash":
      return "cash";
    case "wallet":
      return "wallet";
    case "card":
    default:
      return "visa";
  }
}

export function fetchPaymentMethods() {
  return (async () => {
    const mock = await maybeMockRequest<PaymentMethod[]>("/payments/methods");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("payment_methods")
      .select("id, type, label, last4, is_default")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({
      id: row.id,
      type: mapPaymentType(row.type),
      label: row.label ?? undefined,
      last4: row.last4 ?? undefined,
      isDefault: row.is_default ?? undefined,
    }));
  })();
}

export function addPaymentMethod(payload: Partial<PaymentMethod>) {
  return (async () => {
    const mock = await maybeMockRequest<PaymentMethod>("/payments/methods", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("payment_methods")
      .insert({
        user_id: userId,
        type: mapToDbType(payload.type ?? "card"),
        label: payload.label ?? "Carte",
        last4: payload.last4 ?? null,
        is_default: payload.isDefault ?? false,
      })
      .select("id, type, label, last4, is_default")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Payment method failed");
    return {
      id: data.id,
      type: mapPaymentType(data.type),
      label: data.label ?? undefined,
      last4: data.last4 ?? undefined,
      isDefault: data.is_default ?? undefined,
    };
  })();
}

export function createPaymentIntent(amount: number) {
  return (async () => {
    const mock = await maybeMockRequest<PaymentIntent>("/payments/intent", {
      method: "POST",
      body: JSON.stringify({ amount }),
    });
    if (mock) return mock;

    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `pi_${Date.now()}`;
    return {
      id,
      amount,
      currency: "XAF",
      status: "succeeded",
    };
  })();
}
