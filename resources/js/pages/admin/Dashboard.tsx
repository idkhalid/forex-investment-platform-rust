import { Form, Head, Link } from '@inertiajs/react';

interface AdminStats {
    totalUsers: number;
    totalPlans: number;
    activeInvests: number;
    totalTrades: number;
}

interface AdminDashboardProps {
    stats: AdminStats;
}

export default function AdminDashboard({ stats }: AdminDashboardProps) {
    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800 bg-slate-900/80">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-6">
                            <span className="text-lg font-bold text-amber-400">
                                AutoTrading Admin
                            </span>
                            <Link
                                href="/admin/users"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                Users
                            </Link>
                            <Link
                                href="/admin/plans"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                Plans
                            </Link>
                            <Link
                                href="/admin/deposits"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                Deposits
                            </Link>
                            <Link
                                href="/admin/withdrawals"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                Withdrawals
                            </Link>
                            <Link
                                href="/admin/tickets"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                Tickets
                            </Link>
                            <Link
                                href="/user/dashboard"
                                className="text-sm text-slate-300 hover:text-amber-400"
                            >
                                User Dashboard
                            </Link>
                        </div>
                        <Form action="/logout" method="post">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-rose-500 hover:text-rose-400"
                                >
                                    Logout
                                </button>
                            )}
                        </Form>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-8">
                    <h1 className="mb-6 text-2xl font-bold">Platform Overview</h1>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                            <p className="text-xs uppercase tracking-wider text-slate-400">
                                Total Users
                            </p>
                            <p className="mt-2 text-2xl font-bold text-white">{stats.totalUsers}</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                            <p className="text-xs uppercase tracking-wider text-slate-400">
                                Investment Plans
                            </p>
                            <p className="mt-2 text-2xl font-bold text-amber-400">
                                {stats.totalPlans}
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                            <p className="text-xs uppercase tracking-wider text-slate-400">
                                Active Invests
                            </p>
                            <p className="mt-2 text-2xl font-bold text-emerald-400">
                                {stats.activeInvests}
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                            <p className="text-xs uppercase tracking-wider text-slate-400">
                                Total Trades
                            </p>
                            <p className="mt-2 text-2xl font-bold text-sky-400">
                                {stats.totalTrades}
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
