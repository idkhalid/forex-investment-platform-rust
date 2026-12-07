import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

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

interface PlansProps {
    plans: PlanItem[];
}

export default function Plans({ plans }: PlansProps) {
    const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);

    return (
        <UserLayout>
            <Head title="Investment Plans" />
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Investment Plans</h1>
                <p className="mt-1 text-sm text-slate-400">
                    Choose a plan and invest from your Deposit, Interest, or Demo wallet.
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
                                    ? 'border-amber-500/60 bg-slate-900 shadow-lg shadow-amber-500/10'
                                    : 'border-slate-800 bg-slate-900'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-bold text-white">{plan.name}</h2>
                                    {plan.featured && (
                                        <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                                            Featured
                                        </span>
                                    )}
                                </div>
                                <p className="mt-4 text-3xl font-bold text-amber-400">
                                    {plan.interest}
                                    {plan.interest_status ? '%' : ''}
                                    <span className="ml-1 text-sm font-normal text-slate-400">
                                        / {plan.times}h
                                    </span>
                                </p>

                                <ul className="mt-5 space-y-2 text-sm text-slate-300">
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
                                        Capital Back: {plan.capital_back_status ? 'Yes' : 'No'}
                                    </li>
                                </ul>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedPlan(plan)}
                                className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                            >
                                Invest Now
                            </button>
                        </div>
                    );
                })}
            </div>

            {selectedPlan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
                    <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-white">
                                Invest in {selectedPlan.name}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setSelectedPlan(null)}
                                className="text-sm text-slate-400 hover:text-white"
                            >
                                Close
                            </button>
                        </div>

                        <Form
                            action="/user/plans"
                            method="post"
                            className="space-y-4"
                            onSuccess={() => setSelectedPlan(null)}
                        >
                            {({ errors, processing }) => (
                                <>
                                    <input type="hidden" name="plan_id" value={selectedPlan.id} />

                                    <div>
                                        <label
                                            htmlFor="wallet_type"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Select Wallet
                                        </label>
                                        <select
                                            id="wallet_type"
                                            name="wallet_type"
                                            defaultValue="deposit_wallet"
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                        >
                                            <option value="deposit_wallet">Deposit Wallet</option>
                                            <option value="interest_wallet">Interest Wallet</option>
                                            <option value="balance_demo">Demo Balance</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="amount"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Amount
                                        </label>
                                        <input
                                            id="amount"
                                            name="amount"
                                            type="text"
                                            defaultValue={
                                                Number(selectedPlan.fixed_amount) > 0
                                                    ? selectedPlan.fixed_amount
                                                    : selectedPlan.minimum
                                            }
                                            readOnly={Number(selectedPlan.fixed_amount) > 0}
                                            required
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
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
                                        className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                                    >
                                        {processing ? 'Processing...' : 'Confirm Investment'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            )}
        </UserLayout>
    );
}
