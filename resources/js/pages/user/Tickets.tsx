import { Head, Link } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface SupportTicketItem {
    id: number;
    ticket: string;
    subject: string;
    status: number;
    last_reply: string | null;
    created_at: string;
}

interface TicketsProps {
    tickets: SupportTicketItem[];
}

function statusBadge(status: number) {
    if (status === 0) return <span className="badge badge-primary py-1 px-2">Open</span>;
    if (status === 1) return <span className="badge badge-success py-1 px-2">Answered</span>;
    if (status === 2) return <span className="badge badge-warning py-1 px-2">Customer reply</span>;
    return <span className="badge badge-dark py-1 px-2">Closed</span>;
}

export default function Tickets({ tickets }: TicketsProps) {
    return (
        <UserLayout>
            <Head title="Support Tickets" />
            <div className="row layout-top-spacing" id="cancel-row">
                <UserBreadcrumb title="Support Tickets" />

                <div className="col-xl-12 col-lg-12 col-sm-12 layout-spacing">
                    <Link href="/ticket/new" className="btn btn-primary">
                        <i className="fa fa-plus" /> New Ticket
                    </Link>
                </div>

                <div className="col-xl-12 col-lg-12 col-sm-12 layout-spacing">
                    {tickets.length === 0 ? (
                        <div
                            className="widget-content widget-content-area br-6 p-4 text-center text-muted"
                            style={{
                                background: '#1f1f1f',
                                borderRadius: '5px',
                                boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                            }}
                        >
                            No Data Found!
                        </div>
                    ) : (
                        tickets.map((support) => (
                            <Link
                                key={support.id}
                                href={`/ticket/view/${support.id}`}
                                className="d-block"
                                style={{ textDecoration: 'none' }}
                            >
                                <div
                                    className="widget-content widget-content-area br-6 p-3 mb-3"
                                    style={{
                                        background: '#1f1f1f',
                                        borderRadius: '5px',
                                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                    }}
                                >
                                    <div className="row">
                                        <div
                                            className="col-12 text-white"
                                            style={{ fontSize: '16px' }}
                                        >
                                            <b>
                                                [Ticket#{support.ticket}] {support.subject}
                                            </b>
                                        </div>
                                    </div>
                                    <div id="TrxDetails">
                                        <div className="row mt-4 text-muted">
                                            <div className="col-6">Last Reply</div>
                                            <div className="col-6 text-right">
                                                {support.last_reply
                                                    ? new Date(support.last_reply).toLocaleString()
                                                    : '-'}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row mt-2" id="TrxFooter">
                                        <div className="col-8 text-muted">
                                            {new Date(support.created_at).toLocaleString()}
                                        </div>
                                        <div className="col-4 text-right">
                                            {statusBadge(support.status)}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
