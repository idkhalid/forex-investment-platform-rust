import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface AttachmentItem {
    id: number;
    image: string;
}

interface MessageItem {
    id: number;
    admin_id: number;
    message: string;
    created_at?: string;
    attachments?: AttachmentItem[];
}

export default function AdminTicketView({
    ticket,
    messages,
}: {
    ticket: {
        id: number;
        ticket: string;
        subject: string;
        name: string | null;
        email: string | null;
        status: number;
    };
    messages: MessageItem[];
}) {
    const [fileInputs, setFileInputs] = useState<number[]>([1]);

    return (
        <AdminLayout
            title={`[Ticket#${ticket.ticket}] ${ticket.subject}`}
            actions={
                <div className="d-inline-flex">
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
                                    className="btn btn-sm btn--danger"
                                >
                                    <i className="la la-times" /> Close Ticket
                                </button>
                            )}
                        </Form>
                    )}
                    <Link href="/admin/tickets" className="btn btn-sm btn--primary">
                        <i className="la la-fw la-backward" /> Go Back
                    </Link>
                </div>
            }
        >
            <Head title={`Admin Ticket #${ticket.ticket}`} />

            {ticket.status !== 3 && (
                <div className="card b-radius--10 mb-4">
                    <div className="card-body">
                        <Form
                            action={`/admin/tickets/${ticket.id}/reply`}
                            method="post"
                            encType="multipart/form-data"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="form-group">
                                        <textarea
                                            name="message"
                                            rows={4}
                                            className="form-control"
                                            placeholder="Your Message"
                                            required
                                        />
                                        {errors.message && (
                                            <small className="text-danger">{errors.message}</small>
                                        )}
                                    </div>

                                    <div className="row align-items-end">
                                        <div className="col-md-9">
                                            <label className="font-weight-bold small">
                                                Attachments (Max 5 files: .jpg, .jpeg, .png, .pdf)
                                            </label>
                                            {fileInputs.map((fid) => (
                                                <input
                                                    key={fid}
                                                    type="file"
                                                    name="attachments[]"
                                                    accept=".png,.jpg,.jpeg,.pdf"
                                                    className="form-control mb-2"
                                                />
                                            ))}
                                            {fileInputs.length < 5 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFileInputs((p) => [...p, Date.now()])
                                                    }
                                                    className="btn btn-sm btn--dark mb-2"
                                                >
                                                    <i className="la la-plus" /> Add Attachment
                                                </button>
                                            )}
                                        </div>
                                        <div className="col-md-3">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--primary btn-block btn-lg"
                                            >
                                                <i className="la la-reply" /> Reply
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            )}

            {messages.map((m) => (
                <div
                    key={m.id}
                    className={`card b-radius--10 mb-3 ${m.admin_id > 0 ? 'border--warning' : 'border--primary'}`}
                >
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                            <h6 className="mb-0">
                                {m.admin_id > 0 ? 'Admin (Staff)' : (ticket.name ?? 'User')}
                            </h6>
                            <span className="text-muted small">{m.created_at ?? ''}</span>
                        </div>
                        <p className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>
                            {m.message}
                        </p>
                        {m.attachments && m.attachments.length > 0 && (
                            <div className="mt-2">
                                {m.attachments.map((att, idx) => (
                                    <a
                                        key={att.id}
                                        href={`/ticket/download/${att.id}`}
                                        className="mr-3 font-weight-bold text--primary"
                                    >
                                        <i className="fa fa-file mr-1" />
                                        Attachment {idx + 1}
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </AdminLayout>
    );
}
