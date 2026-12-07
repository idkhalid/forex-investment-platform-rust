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
}

export default function Transactions({
    walletType,
    transactions,
}: {
    walletType: string;
    transactions: TransactionItem[];
}) {
    return (
        <UserLayout>
            <Head title="Transactions" />
            <div className="cork-card p-4 mt-2">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h5 className="text-white mb-0">Transactions</h5>
                    <div>
                        <Link
                            href="/user/transactions/deposit-wallet"
                            className={`btn btn-sm mr-2 ${
                                walletType === 'deposit_wallet'
                                    ? 'btn-warning'
                                    : 'btn-outline-secondary'
                            }`}
                        >
                            Deposit Wallet
                        </Link>
                        <Link
                            href="/user/transactions/interest-wallet"
                            className={`btn btn-sm ${
                                walletType === 'interest_wallet'
                                    ? 'btn-warning'
                                    : 'btn-outline-secondary'
                            }`}
                        >
                            Interest Wallet
                        </Link>
                    </div>
                </div>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>TRX</th>
                                <th>Amount</th>
                                <th>Charge</th>
                                <th>Post Balance</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((t) => (
                                <tr key={t.id}>
                                    <td>{t.trx}</td>
                                    <td
                                        className={
                                            t.trx_type === '+' ? 'text-success' : 'text-danger'
                                        }
                                    >
                                        {t.trx_type}
                                        {t.amount}
                                    </td>
                                    <td>{t.charge}</td>
                                    <td>{t.post_balance}</td>
                                    <td>{t.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </UserLayout>
    );
}
