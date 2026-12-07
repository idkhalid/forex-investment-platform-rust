import { Form, Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface MessageItem {
    id: number;
    admin_id: number;
    message: string;
}

export default function TicketView({
    ticket,
    messages,
}: {
    ticket: { id: number; ticket: string; subject: string; status: number };
    messages: MessageItem[];
}) {
    return (
        <UserLayout>
            <Head title={`Ticket #${ticket.ticket}`} />
            <div className="d-flex justify-content-between align-items-center mb-3 mt-2">
                <h5 className="text-white mb-0">
                    #{ticket.ticket} - {ticket.subject}
                </h5>
                <Link href="/ticket" className="btn btn-sm btn-outline-warning">
                    Back
                </Link>
            </div>

            {messages.map((m) => (
                <div key={m.id} className="cork-card p-3 mb-3">
                    <div className="small text-warning font-weight-bold mb-1">
                        {m.admin_id > 0 ? 'Support Staff' : 'You'}
                    </div>
                    <p className="text-light mb-0">{m.message}</p>
                </div>
            ))}

            {ticket.status !== 3 && (
                <div className="cork-card p-4">
                    <Form action={`/ticket/reply/${ticket.id}`} method="post">
                        {({ processing }) => (
                            <>
                                <div className="form-group">
                                    <textarea
                                        name="message"
                                        rows={3}
                                        className="form-control"
                                        placeholder="Write a reply..."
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
        </UserLayout>
    );
}
