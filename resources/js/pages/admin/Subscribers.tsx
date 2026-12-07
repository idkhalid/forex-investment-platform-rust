import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface SubscriberItem {
    id: number;
    email: string;
    created_at: string;
}

export default function AdminSubscribers({ subscribers }: { subscribers: SubscriberItem[] }) {
    return (
        <AdminLayout>
            <Head title="Subscribers" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-3">Newsletter Subscribers</h5>
                <table className="table table-dark table-striped mb-0">
                    <thead>
                        <tr>
                            <th>Email</th>
                            <th>Subscribed At</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {subscribers.map((s) => (
                            <tr key={s.id}>
                                <td>{s.email}</td>
                                <td className="small">{s.created_at}</td>
                                <td>
                                    <Form
                                        action={`/admin/subscribers/${s.id}/remove`}
                                        method="post"
                                    >
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-sm btn-danger"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </Form>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
