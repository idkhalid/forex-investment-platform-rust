import { Head, Link, usePage } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    wallet_type: string;
    details: string | null;
    created_at: string;
}

interface DashboardProps {
    activeInvests: number;
    recentTransactions: TransactionItem[];
}

export default function Dashboard({ activeInvests, recentTransactions }: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <UserLayout>
            <Head title="Dashboard" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">
                    Welcome back, {user?.firstname ?? user?.username}
                </h1>
                <Link
                    href="/user/plan"
                    className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                >
                    Explore Investment Plans
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                        Deposit Wallet
                    </p>
                    <p className="mt-2 text-2xl font-bold text-emerald-400">
                        {user?.deposit_wallet ?? '0.00'}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                        Interest Wallet
                    </p>
                    <p className="mt-2 text-2xl font-bold text-amber-400">
                        {user?.interest_wallet ?? '0.00'}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Demo Balance</p>
                    <p className="mt-2 text-2xl font-bold text-sky-400">
                        {user?.balance_demo ?? '0.00'}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs uppercase tracking-wider text-slate-400">
                        Active Investments
                    </p>
                    <p className="mt-2 text-2xl font-bold text-white">{activeInvests}</p>
                </div>
            </div>

            <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Recent Transactions</h2>
                    <Link
                        href="/user/transactions/deposit-wallet"
                        className="text-sm text-amber-400 hover:underline"
                    >
                        View all
                    </Link>
                </div>
                {recentTransactions.length === 0 ? (
                    <p className="text-sm text-slate-400">No transactions yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-2">TRX</th>
                                    <th className="py-2">Wallet</th>
                                    <th className="py-2">Amount</th>
                                    <th className="py-2">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60">
                                {recentTransactions.map((trx) => (
                                    <tr key={trx.id}>
                                        <td className="py-2.5 font-mono text-xs text-slate-300">
                                            {trx.trx}
                                        </td>
                                        <td className="py-2.5 text-slate-400">{trx.wallet_type}</td>
                                        <td className="py-2.5 font-semibold">
                                            {trx.trx_type}
                                            {trx.amount}
                                        </td>
                                        <td className="py-2.5 text-slate-300">{trx.details}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </UserLayout>
    );
}
