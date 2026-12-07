import { Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    charge: string;
    post_balance: string;
    details: string | null;
    created_at: string;
}

interface TransactionsProps {
    walletType: string;
    transactions: TransactionItem[];
}

export default function Transactions({ walletType, transactions }: TransactionsProps) {
    return (
        <UserLayout>
            <Head title="Transactions" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Transactions</h1>
                <div className="flex gap-2">
                    <Link
                        href="/user/transactions/deposit-wallet"
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                            walletType === 'deposit_wallet'
                                ? 'bg-amber-500 text-slate-950'
                                : 'border border-slate-700 text-slate-300'
                        }`}
                    >
                        Deposit Wallet
                    </Link>
                    <Link
                        href="/user/transactions/interest-wallet"
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                            walletType === 'interest_wallet'
                                ? 'bg-amber-500 text-slate-950'
                                : 'border border-slate-700 text-slate-300'
                        }`}
                    >
                        Interest Wallet
                    </Link>
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                {transactions.length === 0 ? (
                    <p className="text-sm text-slate-400">No transactions in this wallet.</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="py-2">TRX</th>
                                <th className="py-2">Amount</th>
                                <th className="py-2">Charge</th>
                                <th className="py-2">Post Balance</th>
                                <th className="py-2">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {transactions.map((trx) => (
                                <tr key={trx.id}>
                                    <td className="py-3 font-mono text-xs text-slate-300">
                                        {trx.trx}
                                    </td>
                                    <td
                                        className={`py-3 font-semibold ${
                                            trx.trx_type === '+'
                                                ? 'text-emerald-400'
                                                : 'text-rose-400'
                                        }`}
                                    >
                                        {trx.trx_type}
                                        {trx.amount}
                                    </td>
                                    <td className="py-3 text-slate-400">{trx.charge}</td>
                                    <td className="py-3 text-slate-200">{trx.post_balance}</td>
                                    <td className="py-3 text-slate-300">{trx.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </UserLayout>
    );
}
