import { Form, Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface TransferBalanceProps {
    enabled: boolean;
    fixedCharge: string;
    percentCharge: string;
}

export default function TransferBalance({
    enabled,
    fixedCharge,
    percentCharge,
}: TransferBalanceProps) {
    return (
        <UserLayout>
            <Head title="Transfer Balance" />
            <div className="mx-auto max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-8">
                <h1 className="text-2xl font-bold">Transfer Balance</h1>
                <p className="mt-1 text-sm text-slate-400">
                    Send funds from your Deposit Wallet to another user. Fee: {fixedCharge} +{' '}
                    {percentCharge}%.
                </p>

                {!enabled ? (
                    <p className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
                        Balance transfer is currently disabled by administrator.
                    </p>
                ) : (
                    <Form action="/user/transfer-balance" method="post" className="mt-6 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="username"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Recipient Username
                                    </label>
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.username}
                                        </p>
                                    )}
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
                                    {processing ? 'Transferring...' : 'Transfer Balance'}
                                </button>
                            </>
                        )}
                    </Form>
                )}
            </div>
        </UserLayout>
    );
}
