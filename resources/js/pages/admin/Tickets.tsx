import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminTicketItem {
    id: number;
    ticket: string;
    subject: string;
    name: string | null;
    email: string | null;
    status: number;
    last_reply: string | null;
}

export default function AdminTickets({ tickets }: { tickets: AdminTicketItem[] }) {
    return (
        <AdminLayout title="Support Tickets">
            <Head title="Support Tickets" />
            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--sm table-responsive">
                                <table className="table table--light">
                                    <thead>
                                        <tr>
                                            <th>Subject</th>
                                            <th>Submitted By</th>
                                            <th>Status</th>
                                            <th>Last Reply</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tickets.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={5}>
                                                    No support tickets found
                                                </td>
                                            </tr>
                                        ) : (
                                            tickets.map((t) => (
                                                <tr key={t.id}>
                                                    <td data-label="Subject">
                                                        <Link
                                                            href={`/admin/tickets/${t.id}`}
                                                            className="font-weight-bold"
                                                        >
                                                            [Ticket#{t.ticket}] {t.subject}
                                                        </Link>
                                                    </td>
                                                    <td data-label="Submitted By">
                                                        {t.name ?? '-'}
                                                    </td>
                                                    <td data-label="Status">
                                                        {t.status === 0 ? (
                                                            <span className="badge badge--success">
                                                                Open
                                                            </span>
                                                        ) : t.status === 1 ? (
                                                            <span className="badge badge--primary">
                                                                Answered
                                                            </span>
                                                        ) : t.status === 2 ? (
                                                            <span className="badge badge--warning">
                                                                Customer Reply
                                                            </span>
                                                        ) : (
                                                            <span className="badge badge--dark">
                                                                Closed
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td data-label="Last Reply">
                                                        {t.last_reply ?? '-'}
                                                    </td>
                                                    <td data-label="Action">
                                                        <Link
                                                            href={`/admin/tickets/${t.id}`}
                                                            className="icon-btn ml-1"
                                                        >
                                                            <i className="las la-desktop" />
                                                        </Link>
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
