import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface AttachmentItem {
    id: number;
    image: string;
}

interface SupportMessageItem {
    id: number;
    admin_id: number;
    author_name: string;
    message: string;
    created_at: string;
    attachments: AttachmentItem[];
}

interface SupportTicketItem {
    id: number;
    ticket: string;
    subject: string;
    status: number;
}

interface TicketViewProps {
    ticket: SupportTicketItem;
    messages: SupportMessageItem[];
}

function statusBadge(status: number) {
    if (status === 0) return <span className="badge badge-success py-1 px-3 text-white">Open</span>;
    if (status === 1)
        return <span className="badge badge-primary py-1 px-3 text-white">Answered</span>;
    if (status === 2)
        return <span className="badge badge-warning py-1 px-3 text-white">Replied</span>;
    return <span className="badge badge-dark py-1 px-3 text-white">Closed</span>;
}

export default function TicketView({ ticket, messages }: TicketViewProps) {
    const [extraInputs, setExtraInputs] = useState<number[]>([]);
    const [confirmClose, setConfirmClose] = useState(false);

    const addAttachmentInput = () => {
        if (extraInputs.length >= 4) return;
        setExtraInputs((prev) => [...prev, Date.now()]);
    };

    return (
        <UserLayout>
            <Head title="Support Tickets" />
            <div className="row layout-top-spacing" id="cancel-row">
                <UserBreadcrumb title="Support Tickets" />

                <div className="col-xl-12 col-lg-12 col-sm-12 col-12 layout-spacing">
                    <div
                        className="account-settings-container p-4"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="row">
                            <div className="col-12 mb-3">
                                <div className="text-white">
                                    {statusBadge(ticket.status)}{' '}
                                    <span className="text-white ml-2">
                                        [Ticket#{ticket.ticket}] {ticket.subject}
                                    </span>
                                </div>
                            </div>

                            {ticket.status !== 3 && (
                                <div className="col-12 mb-4">
                                    <Form
                                        method="post"
                                        action={`/ticket/reply/${ticket.id}`}
                                        encType="multipart/form-data"
                                        resetOnSuccess
                                    >
                                        {({ errors, processing }) => (
                                            <div className="info">
                                                {Object.keys(errors).length > 0 && (
                                                    <div className="alert alert-danger">
                                                        {Object.values(errors)[0]}
                                                    </div>
                                                )}
                                                <input
                                                    type="hidden"
                                                    name="replayTicket"
                                                    value="1"
                                                />
                                                <div className="row">
                                                    <div className="col-12">
                                                        <div className="form-group">
                                                            <textarea
                                                                name="message"
                                                                className="form-control form-control-lg"
                                                                style={{ height: 'auto' }}
                                                                placeholder="Your Reply ..."
                                                                rows={4}
                                                                required
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="col-sm-12 col-12">
                                                        <div className="row form-group">
                                                            <div className="col-12">
                                                                <label>Attachments</label>
                                                            </div>
                                                            <div className="col-9">
                                                                <input
                                                                    type="file"
                                                                    name="attachments[]"
                                                                    accept=".jpg,.jpeg,.png,.pdf"
                                                                    className="form-control"
                                                                />
                                                                {extraInputs.map((k) => (
                                                                    <input
                                                                        key={k}
                                                                        type="file"
                                                                        name="attachments[]"
                                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                                        className="form-control my-3"
                                                                    />
                                                                ))}
                                                            </div>
                                                            <div className="col-3">
                                                                <button
                                                                    type="button"
                                                                    onClick={addAttachmentInput}
                                                                    className="btn btn-primary mt-1 w-100"
                                                                >
                                                                    + Add More
                                                                </button>
                                                                {extraInputs.length > 0 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setExtraInputs([])
                                                                        }
                                                                        className="btn btn-danger mt-2 w-100"
                                                                    >
                                                                        - Delete
                                                                    </button>
                                                                )}
                                                            </div>
                                                            <div className="col-12 mt-2">
                                                                <label className="text-muted">
                                                                    Allowed File Extensions: .jpg,
                                                                    .jpeg, .png, .pdf
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="col-12">
                                                        <div className="row">
                                                            <div className="col-6">
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="btn btn-primary w-100 mt-2"
                                                                >
                                                                    {processing
                                                                        ? 'Sending...'
                                                                        : 'Reply'}
                                                                </button>
                                                            </div>
                                                            <div className="col-6">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setConfirmClose(true)
                                                                    }
                                                                    className="btn btn-danger w-100 mt-2"
                                                                >
                                                                    Close
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </Form>
                                </div>
                            )}

                            <div className="col-12">
                                {messages.map((message) => {
                                    const isClient = message.admin_id === 0;
                                    return (
                                        <div
                                            key={message.id}
                                            className="row my-3 py-3 mx-1 px-2"
                                            style={{
                                                borderRadius: '8px',
                                                background: isClient
                                                    ? 'rgba(6,8,24,1)'
                                                    : 'rgba(6,8,24,0.8)',
                                            }}
                                        >
                                            <div className="col-md-6 col-6">
                                                <div
                                                    className="text-white"
                                                    style={{
                                                        fontSize: isClient ? '15px' : '18px',
                                                    }}
                                                >
                                                    {message.author_name} &middot;{' '}
                                                    {isClient ? 'Client' : 'Staff'}
                                                </div>
                                            </div>
                                            <div className="col-md-6 col-6 text-white">
                                                <div className="float-right mb-3">
                                                    {new Date(message.created_at).toLocaleString()}
                                                </div>
                                            </div>

                                            <div
                                                className="col-md-12 col-12"
                                                style={{
                                                    borderTop: '1px solid rgba(255,255,255,0.1)',
                                                }}
                                            >
                                                <p className="mt-3 text-white mb-1">
                                                    {message.message}
                                                </p>
                                                {message.attachments &&
                                                    message.attachments.length > 0 && (
                                                        <div className="mt-2">
                                                            {message.attachments.map((att, idx) => (
                                                                <a
                                                                    key={att.id}
                                                                    href={`/ticket/download/${att.id}`}
                                                                    className="mr-3 text-warning"
                                                                >
                                                                    <i className="fa fa-file" />{' '}
                                                                    Attachment {idx + 1}
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {confirmClose && (
                <div
                    className="modal fade show d-block"
                    tabIndex={-1}
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <Form
                                method="post"
                                action={`/ticket/reply/${ticket.id}`}
                                onSuccess={() => setConfirmClose(false)}
                            >
                                {({ processing }) => (
                                    <>
                                        <input type="hidden" name="replayTicket" value="2" />
                                        <div className="modal-header">
                                            <h5 className="modal-title">Confirmation!</h5>
                                            <button
                                                type="button"
                                                className="close"
                                                onClick={() => setConfirmClose(false)}
                                            >
                                                &times;
                                            </button>
                                        </div>
                                        <div className="modal-body">
                                            <p className="text-white">
                                                Are you sure you want to Close This Support Ticket?
                                            </p>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => setConfirmClose(false)}
                                            >
                                                <i className="fa fa-times" /> Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                Confirm
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}
        </UserLayout>
    );
}
