import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminTicketItem {
    id: number;
    ticket: string;
    subject: string;
    name: string | null;
    status: number;
}

export default function AdminTickets({ tickets }: { tickets: AdminTicketItem[] }) {
    return (
        <AdminLayout>
            <Head title="Support Tickets" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-3">Support Tickets</h5>
                <div className="table-responsive">
                    <table className="table table-dark table-striped mb-0">
                        <thead>
                            <tr>
                                <th>Ticket</th>
                                <th>User</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.map((t) => (
                                <tr key={t.id}>
                                    <td>#{t.ticket}</td>
                                    <td>{t.name ?? '-'}</td>
                                    <td>{t.subject}</td>
                                    <td>
                                        {t.status === 3
                                            ? 'Closed'
                                            : t.status === 1
                                              ? 'Answered'
                                              : 'Open'}
                                    </td>
                                    <td>
                                        <Link
                                            href={`/admin/tickets/${t.id}`}
                                            className="btn btn-sm btn-warning"
                                        >
                                            View / Reply
                                        </Link>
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
