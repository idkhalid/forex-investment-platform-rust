import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { SharedProps } from '../types';

interface UserLayoutProps {
    children: ReactNode;
}

const navItems = [
    { href: '/user/dashboard', label: 'Dashboard' },
    { href: '/user/trade', label: 'Trade' },
    { href: '/user/plan', label: 'Plans' },
    { href: '/user/deposit', label: 'Deposit' },
    { href: '/user/withdraw', label: 'Withdraw' },
    { href: '/user/transfer-balance', label: 'Transfer' },
    { href: '/user/interest/log', label: 'Interest Log' },
    { href: '/user/transactions/deposit-wallet', label: 'Transactions' },
    { href: '/user/referral/users', label: 'Referrals' },
    { href: '/ticket', label: 'Support' },
];

export default function UserLayout({ children }: UserLayoutProps) {
    const { auth, status } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <div className="flex items-center gap-6">
                        <Link href="/user/dashboard" className="flex items-center gap-2.5">
                            <img
                                src="/assets/images/logoIcon/logo.png"
                                alt="AutoTrading"
                                className="h-8 w-auto"
                            />
                            <span className="text-lg font-bold text-amber-400">AutoTrading</span>
                        </Link>
                        <nav className="flex flex-wrap items-center gap-4 text-sm">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="font-medium text-slate-300 transition hover:text-amber-400"
                                >
                                    {item.label}
                                </Link>
                            ))}
                            {user?.is_admin && (
                                <Link
                                    href="/admin/dashboard"
                                    className="font-medium text-amber-300 hover:text-amber-200"
                                >
                                    Admin
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-400">@{user?.username}</span>
                        <Form action="/logout" method="post">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500 hover:text-rose-400"
                                >
                                    Logout
                                </button>
                            )}
                        </Form>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-8">
                {typeof status === 'string' && status.length > 0 && (
                    <div className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                        {status}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}
