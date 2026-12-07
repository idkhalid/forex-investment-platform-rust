import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface GatewayCurrencyItem {
    id: number;
    name: string | null;
    currency: string;
    symbol: string;
    method_code: number;
    min_amount: string;
    max_amount: string;
    percent_charge: string;
    fixed_charge: string;
    rate: string;
}

interface DepositProps {
    gateways: GatewayCurrencyItem[];
}

export default function Deposit({ gateways }: DepositProps) {
    const [selectedId, setSelectedId] = useState<number>(gateways[0]?.id ?? 0);
    const selected = gateways.find((g) => g.id === selectedId) ?? gateways[0];

    return (
        <UserLayout>
            <Head title="Deposit" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Deposit Funds</h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Top up your Deposit Wallet via Bank Transfer or USDT.
                    </p>
                </div>
                <Link
                    href="/user/deposit/history"
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-amber-400 hover:text-amber-400"
                >
                    Deposit History
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-3">
                    {gateways.map((gw) => (
                        <button
                            key={gw.id}
                            type="button"
                            onClick={() => setSelectedId(gw.id)}
                            className={`w-full rounded-xl border p-4 text-left transition ${
                                gw.id === selected?.id
                                    ? 'border-amber-500 bg-slate-900'
                                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                            }`}
                        >
                            <p className="font-semibold text-white">{gw.name ?? gw.currency}</p>
                            <p className="mt-1 text-xs text-slate-400">
                                Limit: {gw.min_amount} - {gw.max_amount} {gw.currency}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Charge: {gw.fixed_charge} + {gw.percent_charge}%
                            </p>
                        </button>
                    ))}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
                    {selected ? (
                        <Form action="/user/deposit" method="post" className="space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <input
                                        type="hidden"
                                        name="gateway_currency_id"
                                        value={selected.id}
                                    />

                                    <div>
                                        <label
                                            htmlFor="amount"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Amount ({selected.currency})
                                        </label>
                                        <input
                                            id="amount"
                                            name="amount"
                                            type="text"
                                            defaultValue={selected.min_amount}
                                            required
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                        />
                                        {errors.amount && (
                                            <p className="mt-1 text-xs text-rose-400">
                                                {errors.amount}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="detail"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Payment Proof / Transaction Reference
                                        </label>
                                        <textarea
                                            id="detail"
                                            name="detail"
                                            rows={3}
                                            placeholder="Sender bank name / account or TX hash..."
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                                    >
                                        {processing ? 'Submitting...' : 'Submit Deposit'}
                                    </button>
                                </>
                            )}
                        </Form>
                    ) : (
                        <p className="text-sm text-slate-400">No active gateways available.</p>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
