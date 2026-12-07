import { Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface WithdrawalItem {
    id: number;
    trx: string;
    currency: string;
    amount: string;
    charge: string;
    final_amount: string;
    status: number;
}

export default function WithdrawHistory({ withdrawals }: { withdrawals: WithdrawalItem[] }) {
    return (
        <UserLayout>
            <Head title="Withdraw History" />
            <div className="cork-card p-4 mt-2">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="text-white mb-0">Withdraw History</h5>
                    <Link href="/user/withdraw" className="btn btn-warning btn-sm">
                        New Withdrawal
                    </Link>
                </div>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>TRX</th>
                                <th>Amount</th>
                                <th>Charge</th>
                                <th>Final</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {withdrawals.map((w) => (
                                <tr key={w.id}>
                                    <td>{w.trx}</td>
                                    <td>
                                        {w.amount} {w.currency}
                                    </td>
                                    <td>{w.charge}</td>
                                    <td>{w.final_amount}</td>
                                    <td>
                                        {w.status === 1
                                            ? 'Approved'
                                            : w.status === 2
                                              ? 'Pending'
                                              : 'Rejected'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </UserLayout>
    );
}
