import { Form, Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface TicketItem {
    id: number;
    ticket: string;
    subject: string;
    status: number;
}

export default function Tickets({ tickets }: { tickets: TicketItem[] }) {
    return (
        <UserLayout>
            <Head title="Support Tickets" />
            <div className="row mt-2">
                <div className="col-lg-4 mb-3">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Open New Ticket</h5>
                        <Form action="/ticket/create" method="post">
                            {({ processing }) => (
                                <>
                                    <div className="form-group">
                                        <label className="text-light">Subject</label>
                                        <input
                                            name="subject"
                                            type="text"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">Message</label>
                                        <textarea
                                            name="message"
                                            rows={4}
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning btn-block font-weight-bold"
                                    >
                                        Submit Ticket
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">My Tickets</h5>
                        <div className="table-responsive">
                            <table className="table table-dark table-striped mb-0">
                                <thead>
                                    <tr>
                                        <th>Ticket</th>
                                        <th>Subject</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tickets.map((t) => (
                                        <tr key={t.id}>
                                            <td>#{t.ticket}</td>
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
                                                    href={`/ticket/view/${t.id}`}
                                                    className="btn btn-sm btn-warning"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
