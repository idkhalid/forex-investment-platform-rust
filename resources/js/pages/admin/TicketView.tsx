import { Form, Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface MessageItem {
    id: number;
    admin_id: number;
    message: string;
}

export default function AdminTicketView({
    ticket,
    messages,
}: {
    ticket: { id: number; ticket: string; subject: string; status: number };
    messages: MessageItem[];
}) {
    return (
        <AdminLayout>
            <Head title={`Admin Ticket #${ticket.ticket}`} />
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="text-white mb-0">
                    #{ticket.ticket} - {ticket.subject}
                </h5>
                <div className="d-flex">
                    {ticket.status !== 3 && (
                        <Form
                            action={`/admin/tickets/${ticket.id}/close`}
                            method="post"
                            className="mr-2"
                        >
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="btn btn-sm btn-danger"
                                >
                                    Close Ticket
                                </button>
                            )}
                        </Form>
                    )}
                    <Link href="/admin/tickets" className="btn btn-sm btn-outline-warning">
                        Back
                    </Link>
                </div>
            </div>

            {messages.map((m) => (
                <div key={m.id} className="cork-card p-3 mb-3">
                    <div className="small text-warning font-weight-bold mb-1">
                        {m.admin_id > 0 ? 'Admin' : 'User'}
                    </div>
                    <p className="text-light mb-0">{m.message}</p>
                </div>
            ))}

            {ticket.status !== 3 && (
                <div className="cork-card p-4">
                    <Form action={`/admin/tickets/${ticket.id}/reply`} method="post">
                        {({ processing }) => (
                            <>
                                <div className="form-group">
                                    <textarea
                                        name="message"
                                        rows={3}
                                        className="form-control"
                                        placeholder="Reply to user..."
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="btn btn-warning font-weight-bold"
                                >
                                    Send Reply
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            )}
        </AdminLayout>
    );
}
