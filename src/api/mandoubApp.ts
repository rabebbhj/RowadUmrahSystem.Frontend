// API client for the mandoub mobile app (/api/mandoub/*)

export interface MandoubMe {
  profileId: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  balanceKwd: number;
  moetamerCount: number;
  referralCode: string;
  status: string; // "Active" | "Suspended"
  canWithdraw: boolean;
  minWithdrawalKwd: number;
}

export interface AppTransaction {
  id: number;
  amount: number;
  balanceAfter: number;
  type: string;
  description: string;
  createdAt: string;
}

export interface AppMoetamer {
  userId: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  addedAt: string;
}

export interface AppWithdrawal {
  id: number;
  amountKwd: number;
  method: string;
  paymentDetails: string | null;
  status: string;
  adminNote: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export interface AppPaged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

async function readError(res: Response): Promise<string> {
  try {
    const j = await res.json();
    return j?.error ?? j?.message ?? `خطأ ${res.status}`;
  } catch {
    return `خطأ ${res.status}`;
  }
}

async function ok<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error(await readError(res));
  return res.json() as Promise<T>;
}

export async function getMandoubMe(): Promise<MandoubMe> {
  const res = await fetch("/api/mandoub/me", { credentials: "include" });
  return ok(res);
}

export async function getAppTransactions(page = 1): Promise<AppPaged<AppTransaction>> {
  const res = await fetch(`/api/mandoub/transactions?page=${page}`, { credentials: "include" });
  return ok(res);
}

export async function getAppMoetamers(page = 1): Promise<AppPaged<AppMoetamer>> {
  const res = await fetch(`/api/mandoub/moetamers?page=${page}`, { credentials: "include" });
  return ok(res);
}

export async function addAppMoetamer(data: {
  fullName: string;
  phone: string;
  email?: string;
  civilId?: string;
}): Promise<{ moetamerId: string; message: string; newBalance: number }> {
  const res = await fetch("/api/mandoub/moetamers", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return ok(res);
}

export async function submitAppWithdrawal(data: {
  amountKwd: number;
  method: string;
  paymentDetails?: string;
}): Promise<{ withdrawalId: number; message: string }> {
  const res = await fetch("/api/mandoub/withdrawals", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return ok(res);
}

export async function getAppWithdrawals(page = 1): Promise<AppPaged<AppWithdrawal>> {
  const res = await fetch(`/api/mandoub/withdrawals?page=${page}`, { credentials: "include" });
  return ok(res);
}
