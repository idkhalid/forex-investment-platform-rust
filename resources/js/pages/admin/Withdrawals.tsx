import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminWithdrawalItem {
    id: number;
    trx: string;
    amount: string;
    currency: string;
    withdraw_information: string | null;
    status: number;
    user?: { username: string } | null;
    method?: { name: string } | null;
}

export default function AdminWithdrawals({
    withdrawals,
}: {
    withdrawals: AdminWithdrawalItem[];
}) {
    return (
        <AdminLayout>
            <Head title="Manage Withdrawals" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-3">Withdrawal Requests</h5>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>TRX</th>
                                <th>User</th>
                                <th>Method</th>
                                <th>Amount</th>
                                <th>Destination</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {withdrawals.map((w) => (
                                <tr key={w.id}>
                                    <td>{w.trx}</td>
                                    <td>@{w.user?.username ?? 'user'}</td>
                                    <td>{w.method?.name ?? '-'}</td>
                                    <td>
                                        {w.amount} {w.currency}
                                    </td>
                                    <td className="small">{w.withdraw_information ?? '-'}</td>
                                    <td>
                                        {w.status === 1
                                            ? 'Approved'
                                            : w.status === 2
                                              ? 'Pending'
                                              : 'Rejected'}
                                    </td>
                                    <td>
                                        {w.status === 2 && (
                                            <div className="d-flex">
                                                <Form
                                                    action={`/admin/withdrawals/${w.id}/approve`}
                                                    method="post"
                                                    className="mr-2"
                                                >
                                                    {({ processing }) => (
                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="btn btn-sm btn-success"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                </Form>
                                                <Form
                                                    action={`/admin/withdrawals/${w.id}/reject`}
                                                    method="post"
                                                >
                                                    {({ processing }) => (
                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="btn btn-sm btn-danger"
                                                        >
                                                            Reject
                                                        </button>
                                                    )}
                                                </Form>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
