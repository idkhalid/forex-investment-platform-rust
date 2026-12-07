import { Form, Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminNotificationItem {
    id: number;
    user_id: number;
    title: string | null;
    read_status: boolean;
    click_url: string | null;
    created_at: string | null;
}

export default function AdminNotifications({
    notifications,
}: {
    notifications: AdminNotificationItem[];
}) {
    return (
        <AdminLayout
            title="Notifications"
            actions={
                <Form action="/admin/notifications/read-all" method="post">
                    {({ processing }) => (
                        <button
                            type="submit"
                            disabled={processing}
                            className="btn btn--primary"
                        >
                            <i className="las la-check-double mr-1" />
                            Mark All as Read
                        </button>
                    )}
                </Form>
            }
        >
            <Head title="Admin Notifications" />
            <div className="notify__area">
                {notifications.length === 0 ? (
                    <div className="card b-radius--10">
                        <div className="card-body text-center py-5 text-muted">
                            No notifications found
                        </div>
                    </div>
                ) : (
                    notifications.map((n) => (
                        <Link
                            key={n.id}
                            href={n.click_url || '/admin/dashboard'}
                            className="notify__item d-flex align-items-center justify-content-between card b-radius--10 mb-2 p-3 text-decoration-none"
                        >
                            <div>
                                <h6 className="mb-1 text-dark">
                                    {n.title ?? 'System Notification'}
                                </h6>
                                <span className="text--small text-muted">
                                    <i className="far fa-clock mr-1" />
                                    {n.created_at ?? '-'}
                                </span>
                            </div>
                            <span
                                className={`badge badge-pill ${n.read_status ? 'bg--success' : 'bg--primary'}`}
                            >
                                {n.read_status ? 'Read' : 'Unread'}
                            </span>
                        </Link>
                    ))
                )}
            </div>
        </AdminLayout>
    );
}
