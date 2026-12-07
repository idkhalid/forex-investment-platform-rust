import { Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface WithdrawalItem {
    id: number;
    trx: string;
    currency: string;
    amount: string;
    charge: string;
    final_amount: string;
    status: number;
    admin_feedback: string | null;
}

interface WithdrawHistoryProps {
    withdrawals: WithdrawalItem[];
}

function statusBadge(status: number) {
    if (status === 1) return { label: 'Approved', cls: 'bg-emerald-500/20 text-emerald-300' };
    if (status === 2) return { label: 'Pending', cls: 'bg-amber-500/20 text-amber-300' };
    return { label: 'Rejected', cls: 'bg-rose-500/20 text-rose-300' };
}

export default function WithdrawHistory({ withdrawals }: WithdrawHistoryProps) {
    return (
        <UserLayout>
            <Head title="Withdraw History" />
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold">Withdraw History</h1>
                <Link
                    href="/user/withdraw"
                    className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                >
                    New Withdrawal
                </Link>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                {withdrawals.length === 0 ? (
                    <p className="text-sm text-slate-400">No withdrawals found.</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="py-2">TRX</th>
                                <th className="py-2">Amount</th>
                                <th className="py-2">Charge</th>
                                <th className="py-2">Final</th>
                                <th className="py-2">Status</th>
                                <th className="py-2">Feedback</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {withdrawals.map((w) => {
                                const badge = statusBadge(w.status);
                                return (
                                    <tr key={w.id}>
                                        <td className="py-3 font-mono text-xs text-slate-300">
                                            {w.trx}
                                        </td>
                                        <td className="py-3 text-white">
                                            {w.amount} {w.currency}
                                        </td>
                                        <td className="py-3 text-slate-400">{w.charge}</td>
                                        <td className="py-3 text-emerald-400">{w.final_amount}</td>
                                        <td className="py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}
                                            >
                                                {badge.label}
                                            </span>
                                        </td>
                                        <td className="py-3 text-xs text-slate-400">
                                            {w.admin_feedback ?? '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </UserLayout>
    );
}
