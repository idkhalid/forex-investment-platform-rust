import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminDepositItem {
    id: number;
    trx: string;
    amount: string;
    method_currency: string;
    detail: string | null;
    status: number;
    user?: { username: string } | null;
}

export default function AdminDeposits({ deposits }: { deposits: AdminDepositItem[] }) {
    return (
        <AdminLayout>
            <Head title="Manage Deposits" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-3">Deposit Requests</h5>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>TRX</th>
                                <th>User</th>
                                <th>Amount</th>
                                <th>Detail</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deposits.map((dep) => (
                                <tr key={dep.id}>
                                    <td>{dep.trx}</td>
                                    <td>@{dep.user?.username ?? 'user'}</td>
                                    <td>
                                        {dep.amount} {dep.method_currency}
                                    </td>
                                    <td className="small">{dep.detail ?? '-'}</td>
                                    <td>
                                        {dep.status === 1
                                            ? 'Approved'
                                            : dep.status === 2
                                              ? 'Pending'
                                              : 'Rejected'}
                                    </td>
                                    <td>
                                        {dep.status === 2 && (
                                            <div className="d-flex">
                                                <Form
                                                    action={`/admin/deposits/${dep.id}/approve`}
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
                                                    action={`/admin/deposits/${dep.id}/reject`}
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
