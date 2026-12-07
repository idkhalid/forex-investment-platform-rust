import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TradeOrderItem {
    id: number;
    amount: string;
    coin: string;
    ratestake: string;
    endrate: string | null;
    status: number;
    gotime: string;
    market: number;
    winlose: number;
    dateend: string;
}

interface TradeProps {
    trades: TradeOrderItem[];
    currentPrice: string | null;
}

const durations = ['30s', '1m', '2m', '3m', '5m', '10m', '1h', '1d', '1w', '1M'];

export default function Trade({ trades, currentPrice }: TradeProps) {
    const { auth } = usePage<SharedProps>().props;
    const [market, setMarket] = useState<number>(0);

    return (
        <UserLayout>
            <Head title="Trade" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Demo Trading Terminal</h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Demo Balance:{' '}
                        <span className="font-semibold text-sky-400">
                            {auth.user?.balance_demo ?? '0.00'}
                        </span>
                    </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                        BTC / USD
                    </span>
                    <p className="text-lg font-bold text-amber-400">
                        {currentPrice ? `$${currentPrice}` : 'Live feed unavailable'}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                    <h2 className="mb-4 text-lg font-semibold">Place Order</h2>
                    <Form action="/user/trade" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <input type="hidden" name="coin" value="BTCUSD" />
                                <input type="hidden" name="market" value={market} />

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setMarket(0)}
                                        className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                                            market === 0
                                                ? 'bg-emerald-500 text-slate-950'
                                                : 'border border-slate-700 text-slate-300'
                                        }`}
                                    >
                                        Buy / Up
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMarket(1)}
                                        className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                                            market === 1
                                                ? 'bg-rose-500 text-white'
                                                : 'border border-slate-700 text-slate-300'
                                        }`}
                                    >
                                        Sell / Down
                                    </button>
                                </div>

                                <div>
                                    <label
                                        htmlFor="gotime"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Duration
                                    </label>
                                    <select
                                        id="gotime"
                                        name="gotime"
                                        defaultValue="1m"
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                    >
                                        {durations.map((d) => (
                                            <option key={d} value={d}>
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="amount"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Stake Amount
                                    </label>
                                    <input
                                        id="amount"
                                        name="amount"
                                        type="text"
                                        defaultValue="100"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                    {errors.amount && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {processing ? 'Placing Order...' : 'Execute Trade'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
                    <h2 className="mb-4 text-lg font-semibold">Recent Orders</h2>
                    {trades.length === 0 ? (
                        <p className="text-sm text-slate-400">No trade orders yet.</p>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-2">Pair</th>
                                    <th className="py-2">Direction</th>
                                    <th className="py-2">Stake</th>
                                    <th className="py-2">Entry</th>
                                    <th className="py-2">Exit</th>
                                    <th className="py-2">Result</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60">
                                {trades.map((t) => (
                                    <tr key={t.id}>
                                        <td className="py-3 font-medium text-white">{t.coin}</td>
                                        <td
                                            className={`py-3 font-medium ${
                                                t.market === 0
                                                    ? 'text-emerald-400'
                                                    : 'text-rose-400'
                                            }`}
                                        >
                                            {t.market === 0 ? 'Buy' : 'Sell'} ({t.gotime})
                                        </td>
                                        <td className="py-3 text-slate-300">{t.amount}</td>
                                        <td className="py-3 font-mono text-xs text-slate-300">
                                            {t.ratestake}
                                        </td>
                                        <td className="py-3 font-mono text-xs text-slate-400">
                                            {t.endrate ?? '-'}
                                        </td>
                                        <td className="py-3">
                                            {t.status === 0 ? (
                                                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs text-amber-300">
                                                    Pending
                                                </span>
                                            ) : t.winlose === 1 ? (
                                                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs text-emerald-300">
                                                    Win
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs text-rose-300">
                                                    Lose
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </section>
            </div>
        </UserLayout>
    );
}
