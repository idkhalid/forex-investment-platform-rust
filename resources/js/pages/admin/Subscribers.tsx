import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface SubscriberItem {
    id: number;
    email: string;
    created_at: string;
}

export default function AdminSubscribers({ subscribers }: { subscribers: SubscriberItem[] }) {
    return (
        <AdminLayout title="Manage Subscribers">
            <Head title="Subscribers" />
            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--sm table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>Joined</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subscribers.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={3}>
                                                    No subscribers found
                                                </td>
                                            </tr>
                                        ) : (
                                            subscribers.map((s) => (
                                                <tr key={s.id}>
                                                    <td data-label="Email">{s.email}</td>
                                                    <td data-label="Joined">{s.created_at}</td>
                                                    <td data-label="Action">
                                                        <Form
                                                            action={`/admin/subscribers/${s.id}/remove`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="icon-btn btn--danger"
                                                                >
                                                                    <i className="las la-trash" />
                                                                </button>
                                                            )}
                                                        </Form>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
