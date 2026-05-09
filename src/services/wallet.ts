import { formatXaf, maybeMockRequest, requireUserId } from "./supabaseHelpers";
import { supabase } from "./supabaseClient";

export type WalletBalance = {
  balance: number;
  currency: string;
};

export type WalletTransfer = {
  id: string;
  amount: number;
  recipientId: string;
  createdAt: string;
};

export function fetchWallet() {
  return (async () => {
    const mock = await maybeMockRequest<WalletBalance>("/wallet");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("wallet_balance")
      .select("balance_xaf, currency")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);

    return {
      balance: formatXaf(data?.balance_xaf ?? 0),
      currency: data?.currency ?? "XAF",
    };
  })();
}

export function transferWallet(payload: { amount: number; recipientId: string }) {
  return (async () => {
    const mock = await maybeMockRequest<WalletTransfer>("/wallet/transfer", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("wallet_transactions")
      .insert({
        user_id: userId,
        related_user_id: payload.recipientId,
        label: "Transfert",
        amount_xaf: Math.round(payload.amount),
        type: "transfer_out",
      })
      .select("id, amount_xaf, related_user_id, created_at")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Transfer failed");

    return {
      id: data.id,
      amount: formatXaf(data.amount_xaf),
      recipientId: data.related_user_id ?? "",
      createdAt: data.created_at,
    };
  })();
}

export function requestWallet(payload: { amount: number; requesterId: string }) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/wallet/request", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supabase.from("wallet_transactions").insert({
      user_id: userId,
      related_user_id: payload.requesterId,
      label: "Demande",
      amount_xaf: Math.round(payload.amount),
      type: "request",
    });
    if (error) throw new Error(error.message);
  })();
}

export function rechargeWallet(payload: { amount: number; method: string }) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/wallet/recharge", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supabase.from("wallet_transactions").insert({
      user_id: userId,
      label: "Recharge",
      amount_xaf: Math.round(payload.amount),
      type: "topup",
    });
    if (error) throw new Error(error.message);
  })();
}

export async function resolveRecipientId(identifier: string) {
  if (!identifier) return null;
  if (identifier.match(/^[0-9a-fA-F-]{36}$/)) return identifier;

  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .or(`email.eq.${identifier},phone.eq.${identifier}`)
    .maybeSingle();
  if (error) return null;
  return data?.id ?? null;
}
