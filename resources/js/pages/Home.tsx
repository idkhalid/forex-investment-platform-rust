import { Head, Link, usePage } from '@inertiajs/react';
import type { SharedProps } from '../types';

interface PlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    featured: boolean;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface HomeProps {
    sitename: string;
    plans: PlanItem[];
}

export default function Home({ sitename, plans }: HomeProps) {
    const { auth } = usePage<SharedProps>().props;

    return (
        <>
            <Head title={`${sitename} - Forex & Investment Platform`} />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link href="/" className="flex items-center gap-2.5">
                            <img
                                src="/assets/images/logoIcon/logo.png"
                                alt={sitename}
                                className="h-9 w-auto"
                            />
                            <span className="text-xl font-bold text-amber-400">{sitename}</span>
                        </Link>
                        <div className="flex items-center gap-4 text-sm font-medium">
                            {auth.user ? (
                                <Link
                                    href="/user/dashboard"
                                    className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="text-slate-300 hover:text-amber-400"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-400"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <section className="relative overflow-hidden border-b border-slate-800">
                    <img
                        src="/assets/images/frontend/banner/5fce371bad7db1607350043.jpg"
                        alt="Trading Banner"
                        className="absolute inset-0 h-full w-full object-cover opacity-20"
                    />
                    <div className="relative mx-auto max-w-6xl px-6 py-24 lg:py-32">
                        <div className="max-w-2xl">
                            <span className="inline-block rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
                                Automated Forex &amp; Crypto Investment
                            </span>
                            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                                Trade Smarter, Invest with Confidence
                            </h1>
                            <p className="mt-4 text-lg text-slate-300">
                                Automated investment plans, live BTC/USD demo trading terminal,
                                multi-level referral commissions, and instant wallet settlements.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-4">
                                <Link
                                    href="/register"
                                    className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                                >
                                    Open Free Account
                                </Link>
                                <Link
                                    href="/login"
                                    className="rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-amber-400"
                                >
                                    Member Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-6xl px-6 py-16">
                    <div className="grid items-center gap-10 lg:grid-cols-2">
                        <img
                            src="/assets/images/frontend/about/60b5d6db7b1811622529755.jpg"
                            alt="About AutoTrading"
                            className="h-72 w-full rounded-2xl border border-slate-800 object-cover"
                        />
                        <div>
                            <h2 className="text-3xl font-bold text-white">
                                Built for Speed &amp; Precision
                            </h2>
                            <p className="mt-4 text-slate-400">
                                Powered by a high-concurrency Rust backend with atomic ledger
                                transactions, automated holiday-aware interest payouts, and real-time
                                demo market execution.
                            </p>
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                                    <p className="text-2xl font-bold text-amber-400">3 Wallets</p>
                                    <p className="text-xs text-slate-400">
                                        Deposit, Interest &amp; Demo
                                    </p>
                                </div>
                                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                                    <p className="text-2xl font-bold text-emerald-400">3 Levels</p>
                                    <p className="text-xs text-slate-400">
                                        Referral Commission Tiers
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-t border-slate-800 bg-slate-900/40 py-16">
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="mb-10 text-center">
                            <h2 className="text-3xl font-bold text-white">Investment Plans</h2>
                            <p className="mt-2 text-sm text-slate-400">
                                Transparent returns with scheduled payouts.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-3">
                            {plans.map((plan) => {
                                const isFixed = Number(plan.fixed_amount) > 0;
                                return (
                                    <div
                                        key={plan.id}
                                        className={`flex flex-col justify-between rounded-2xl border p-6 ${
                                            plan.featured
                                                ? 'border-amber-500/60 bg-slate-900'
                                                : 'border-slate-800 bg-slate-900/80'
                                        }`}
                                    >
                                        <div>
                                            <h3 className="text-lg font-bold text-white">
                                                {plan.name}
                                            </h3>
                                            <p className="mt-3 text-3xl font-bold text-amber-400">
                                                {plan.interest}
                                                {plan.interest_status ? '%' : ''}
                                                <span className="ml-1 text-sm font-normal text-slate-400">
                                                    / {plan.times}h
                                                </span>
                                            </p>
                                            <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                                                <li>
                                                    Range:{' '}
                                                    {isFixed
                                                        ? `${plan.fixed_amount} (Fixed)`
                                                        : `${plan.minimum} - ${plan.maximum}`}
                                                </li>
                                                <li>
                                                    Duration:{' '}
                                                    {plan.lifetime_status
                                                        ? 'Lifetime'
                                                        : `${plan.repeat_time} Payouts`}
                                                </li>
                                                <li>
                                                    Capital Back:{' '}
                                                    {plan.capital_back_status ? 'Yes' : 'No'}
                                                </li>
                                            </ul>
                                        </div>
                                        <Link
                                            href="/user/plan"
                                            className="mt-6 block w-full rounded-lg bg-amber-500 py-2.5 text-center text-sm font-semibold text-slate-950 hover:bg-amber-400"
                                        >
                                            Invest Now
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500">
                    &copy; {new Date().getFullYear()} {sitename}. Powered by Laravel for Rust.
                </footer>
            </div>
        </>
    );
}
