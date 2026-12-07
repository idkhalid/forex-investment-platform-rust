import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminUserItem {
    id: number;
    username: string;
    email: string;
    deposit_wallet: string;
    interest_wallet: string;
    status: boolean;
}

export default function AdminUsers({ users }: { users: AdminUserItem[] }) {
    return (
        <AdminLayout>
            <Head title="Manage Users" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-3">Manage Users</h5>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Deposit Wallet</th>
                                <th>Interest Wallet</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td>
                                        <div className="text-white font-weight-bold">
                                            @{u.username}
                                        </div>
                                        <div className="small text-muted">{u.email}</div>
                                    </td>
                                    <td className="text-success">{u.deposit_wallet}</td>
                                    <td className="text-warning">{u.interest_wallet}</td>
                                    <td>
                                        <span
                                            className={`badge ${
                                                u.status ? 'badge-success' : 'badge-danger'
                                            }`}
                                        >
                                            {u.status ? 'Active' : 'Banned'}
                                        </span>
                                    </td>
                                    <td>
                                        <Form
                                            action={`/admin/users/${u.id}/toggle-status`}
                                            method="post"
                                        >
                                            {({ processing }) => (
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn-sm btn-outline-warning"
                                                >
                                                    {u.status ? 'Ban' : 'Unban'}
                                                </button>
                                            )}
                                        </Form>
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
