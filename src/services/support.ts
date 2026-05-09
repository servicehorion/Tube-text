import { supabase } from "./supabaseClient";
import { maybeMockRequest, requireUserId } from "./supabaseHelpers";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type SupportTicket = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  status?: string;
};

type SupportFaqRow = {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

type SupportTicketRow = {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

function supportFaqTable() {
  return supabase.from("support_faq") as unknown as {
    select: (columns: string) => {
      eq: (column: string, value: boolean) => {
        order: (
          column: string,
          options: { ascending: boolean }
        ) => Promise<{ data: SupportFaqRow[] | null; error: { message: string } | null }>;
      };
    };
  };
}

function supportTicketsTable() {
  return supabase.from("support_tickets") as unknown as {
    insert: (
      payload: Record<string, unknown> | Record<string, unknown>[]
    ) => Promise<{ error: { message: string } | null }>;
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        order: (
          column: string,
          options: { ascending: boolean }
        ) => {
          limit: (
            count: number
          ) => Promise<{ data: SupportTicketRow[] | null; error: { message: string } | null }>;
        };
      };
    };
  };
}

export function fetchFaq() {
  return (async () => {
    const mock = await maybeMockRequest<FaqItem[]>("/support/faq");
    if (mock) return mock;

    const { data, error } = await supportFaqTable()
      .select("id, question, answer, is_active, sort_order, created_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (
      data?.map((row) => ({
        id: row.id,
        question: row.question,
        answer: row.answer,
      })) ?? []
    );
  })();
}

export function createSupportTicket(payload: { subject: string; message: string }) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/support/tickets", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supportTicketsTable().insert({
      user_id: userId,
      subject: payload.subject || "General",
      message: payload.message || "",
      status: "open",
      created_at: new Date().toISOString(),
    });

    if (error) throw new Error(error.message);
  })();
}

export function fetchSupportTickets() {
  return (async () => {
    const mock = await maybeMockRequest<SupportTicket[]>("/support/tickets");
    if (mock) return mock;

    let userId: string;
    try {
      userId = await requireUserId();
    } catch {
      return [];
    }

    const { data, error } = await supportTicketsTable()
      .select("id, subject, message, status, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error(error.message);

    return (
      data?.map((row) => ({
        id: row.id,
        title: row.subject,
        message: row.message,
        status: row.status,
        createdAt: row.created_at,
      })) ?? []
    );
  })();
}
