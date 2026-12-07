import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface WithdrawMethodItem {
    id: number;
    name: string;
    min_limit: string;
    max_limit: string;
    delay: string | null;
    fixed_charge: string;
    percent_charge: string;
    currency: string;
}

interface WithdrawProps {
    methods: WithdrawMethodItem[];
}

export default function Withdraw({ methods }: WithdrawProps) {
    const [selectedId, setSelectedId] = useState<number>(methods[0]?.id ?? 0);
    const selected = methods.find((m) => m.id === selectedId) ?? methods[0];

    return (
        <UserLayout>
            <Head title="Withdraw" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Withdraw Funds</h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Withdraw earnings from your Interest Wallet.
                    </p>
                </div>
                <Link
                    href="/user/withdraw/history"
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-amber-400 hover:text-amber-400"
                >
                    Withdraw History
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-3">
                    {methods.map((method) => (
                        <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedId(method.id)}
                            className={`w-full rounded-xl border p-4 text-left transition ${
                                method.id === selected?.id
                                    ? 'border-amber-500 bg-slate-900'
                                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                            }`}
                        >
                            <p className="font-semibold text-white">{method.name}</p>
                            <p className="mt-1 text-xs text-slate-400">
                                Limit: {method.min_limit} - {method.max_limit} {method.currency}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Processing: {method.delay ?? 'Standard'}
                            </p>
                        </button>
                    ))}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
                    {selected ? (
                        <Form action="/user/withdraw" method="post" className="space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <input type="hidden" name="method_id" value={selected.id} />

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
                                            defaultValue={selected.min_limit}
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
                                            htmlFor="withdraw_information"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Destination Account / Wallet Address
                                        </label>
                                        <textarea
                                            id="withdraw_information"
                                            name="withdraw_information"
                                            rows={3}
                                            placeholder="Bank account number or USDT TRC20 wallet..."
                                            required
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                                    >
                                        {processing ? 'Submitting...' : 'Request Withdrawal'}
                                    </button>
                                </>
                            )}
                        </Form>
                    ) : (
                        <p className="text-sm text-slate-400">No withdrawal methods available.</p>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
