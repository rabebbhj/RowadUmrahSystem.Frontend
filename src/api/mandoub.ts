// ── Types ────────────────────────────────────────────────────────────────────

export interface MandoubListItem {
  id: number;
  userId: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  status: string;
  balanceKwd: number;
  moetamerCount: number;
  referralCode: string;
  createdAt: string;
}

export interface MandoubTransaction {
  id: number;
  amount: number;
  balanceAfter: number;
  type: string;
  description: string;
  createdAt: string;
}

export interface MandoubMoetamer {
  userId: string;
  fullName: string;
  phone: string | null;
  addedAt: string;
}

export interface WithdrawalItem {
  id: number;
  mandoubProfileId: number;
  mandoubName: string;
  amountKwd: number;
  method: string;
  paymentDetails: string | null;
  status: string;
  adminNote: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export interface MandoubDetail {
  id: number;
  userId: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  status: string;
  balanceKwd: number;
  referralCode: string;
  notes: string | null;
  createdAt: string;
  recentTransactions: MandoubTransaction[];
  moetamers: MandoubMoetamer[];
  pendingWithdrawals: WithdrawalItem[];
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ── Error helper ──────────────────────────────────────────────────────────────

async function readError(res: Response): Promise<string> {
  try {
    const json = await res.json();
    return json?.error ?? json?.message ?? `Erreur ${res.status}`;
  } catch {
    return `Erreur ${res.status}`;
  }
}

async function ok<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error(await readError(res));
  return res.json() as Promise<T>;
}

// ── Admin API ─────────────────────────────────────────────────────────────────

export async function listMandoubin(page = 1, status?: string): Promise<PagedResult<MandoubListItem>> {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set("status", status);
  const res = await fetch(`/api/admin/mandoubin?${params}`, { credentials: "include" });
  return ok(res);
}

export async function getMandoubDetail(id: number): Promise<MandoubDetail> {
  const res = await fetch(`/api/admin/mandoubin/${id}`, { credentials: "include" });
  return ok(res);
}

export async function createMandoub(data: {
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
}): Promise<{ id: number; referralCode: string; tempPassword: string; message: string }> {
  const res = await fetch("/api/admin/mandoubin", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return ok(res);
}

export async function suspendMandoub(id: number): Promise<{ message: string }> {
  const res = await fetch(`/api/admin/mandoubin/${id}/suspend`, { method: "PUT", credentials: "include" });
  return ok(res);
}

export async function activateMandoub(id: number): Promise<{ message: string }> {
  const res = await fetch(`/api/admin/mandoubin/${id}/activate`, { method: "PUT", credentials: "include" });
  return ok(res);
}

export async function adjustBalance(id: number, amount: number, reason: string): Promise<{ balance: number; message: string }> {
  const res = await fetch(`/api/admin/mandoubin/${id}/adjust-balance`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, reason })
  });
  return ok(res);
}

export async function listWithdrawals(status?: string, page = 1): Promise<PagedResult<WithdrawalItem>> {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set("status", status);
  const res = await fetch(`/api/admin/mandoubin/withdrawals?${params}`, { credentials: "include" });
  return ok(res);
}

export async function approveWithdrawal(id: number): Promise<{ message: string }> {
  const res = await fetch(`/api/admin/mandoubin/withdrawals/${id}/approve`, { method: "POST", credentials: "include" });
  return ok(res);
}

export interface MandoubStats {
  totalMandoubin: number;
  activeMandoubin: number;
  suspendedMandoubin: number;
  totalMoetamers: number;
  totalBalanceKwd: number;
  totalDistributedKwd: number;
  pendingWithdrawalsCount: number;
  pendingWithdrawalsKwd: number;
  approvedWithdrawalsKwd: number;
  rejectedWithdrawalsCount: number;
  topMandoubin: {
    id: number;
    fullName: string;
    referralCode: string;
    balanceKwd: number;
    moetamerCount: number;
    status: string;
  }[];
}

export async function getMandoubStats(): Promise<MandoubStats> {
  const res = await fetch("/api/admin/mandoubin/stats", { credentials: "include" });
  return ok(res);
}

export async function rejectWithdrawal(id: number, adminNote: string): Promise<{ message: string }> {
  const res = await fetch(`/api/admin/mandoubin/withdrawals/${id}/reject`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ adminNote })
  });
  return ok(res);
}

export async function sendMandoubCredentials(id: number, data: {
  email: string;
  referralCode: string;
  tempPassword: string;
}): Promise<{ message: string }> {
  const res = await fetch(`/api/admin/mandoubin/${id}/send-credentials`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return ok(res);
}