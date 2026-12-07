import { Form, Head, Link } from '@inertiajs/react';

interface AdminWithdrawalItem {
    id: number;
    trx: string;
    amount: string;
    currency: string;
    withdraw_information: string | null;
    status: number;
    user?: {
        username: string;
    } | null;
    method?: {
        name: string;
    } | null;
}

interface AdminWithdrawalsProps {
    withdrawals: AdminWithdrawalItem[];
}

export default function AdminWithdrawals({ withdrawals }: AdminWithdrawalsProps) {
    return (
        <>
            <Head title="Manage Withdrawals" />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800 bg-slate-900/80">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-6">
                            <Link href="/admin/dashboard" className="text-lg font-bold text-amber-400">
                                AutoTrading Admin
                            </Link>
                            <Link href="/admin/deposits" className="text-sm text-slate-300 hover:text-amber-400">
                                Deposits
                            </Link>
                        </div>
                        <Link href="/admin/dashboard" className="text-sm text-slate-400 hover:text-white">
                            Back to Dashboard
                        </Link>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-8">
                    <h1 className="mb-6 text-2xl font-bold">Withdrawal Requests</h1>
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                        {withdrawals.length === 0 ? (
                            <p className="text-sm text-slate-400">No withdrawal requests.</p>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <tr>
                                        <th className="py-2">TRX</th>
                                        <th className="py-2">User</th>
                                        <th className="py-2">Method</th>
                                        <th className="py-2">Amount</th>
                                        <th className="py-2">Destination</th>
                                        <th className="py-2">Status</th>
                                        <th className="py-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60">
                                    {withdrawals.map((w) => (
                                        <tr key={w.id}>
                                            <td className="py-3 font-mono text-xs">{w.trx}</td>
                                            <td className="py-3 text-slate-300">
                                                @{w.user?.username ?? 'user'}
                                            </td>
                                            <td className="py-3 text-slate-300">
                                                {w.method?.name ?? '-'}
                                            </td>
                                            <td className="py-3 font-semibold text-white">
                                                {w.amount} {w.currency}
                                            </td>
                                            <td className="py-3 text-xs text-slate-400">
                                                {w.withdraw_information ?? '-'}
                                            </td>
                                            <td className="py-3">
                                                {w.status === 1
                                                    ? 'Approved'
                                                    : w.status === 2
                                                      ? 'Pending'
                                                      : 'Rejected'}
                                            </td>
                                            <td className="py-3">
                                                {w.status === 2 && (
                                                    <div className="flex gap-2">
                                                        <Form
                                                            action={`/admin/withdrawals/${w.id}/approve`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
                                                                >
                                                                    Approve
                                                                </button>
                                                            )}
                                                        </Form>
                                                        <Form
                                                            action={`/admin/withdrawals/${w.id}/reject`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500"
                                                                >
                                                                    Reject
                                                                </button>
                                                            )}
                                                        </Form>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
