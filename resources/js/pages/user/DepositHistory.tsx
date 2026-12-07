import { Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface DepositItem {
    id: number;
    trx: string;
    method_currency: string;
    amount: string;
    charge: string;
    final_amo: string;
    status: number;
    admin_feedback: string | null;
}

export default function DepositHistory({ deposits }: { deposits: DepositItem[] }) {
    return (
        <UserLayout>
            <Head title="Deposit History" />
            <div className="cork-card p-4 mt-2">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="text-white mb-0">Deposit History</h5>
                    <Link href="/user/deposit" className="btn btn-warning btn-sm">
                        New Deposit
                    </Link>
                </div>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>TRX</th>
                                <th>Amount</th>
                                <th>Charge</th>
                                <th>Payable</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deposits.map((dep) => (
                                <tr key={dep.id}>
                                    <td>{dep.trx}</td>
                                    <td>
                                        {dep.amount} {dep.method_currency}
                                    </td>
                                    <td>{dep.charge}</td>
                                    <td>{dep.final_amo}</td>
                                    <td>
                                        {dep.status === 1
                                            ? 'Approved'
                                            : dep.status === 2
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
