import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

export default function TicketCreate() {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const [extraInputs, setExtraInputs] = useState<number[]>([]);

    const fullName = [user?.firstname, user?.lastname].filter(Boolean).join(' ').trim();

    const addAttachmentInput = () => {
        if (extraInputs.length >= 4) return;
        setExtraInputs((prev) => [...prev, Date.now()]);
    };

    const clearExtraInputs = () => {
        setExtraInputs([]);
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
                        <Form
                            action="/ticket/create"
                            method="post"
                            encType="multipart/form-data"
                            className="section general-info"
                        >
                            {({ errors, processing }) => (
                                <div className="info">
                                    <h6 className="text-white mb-3">Open Ticket</h6>

                                    {Object.keys(errors).length > 0 && (
                                        <div className="alert alert-danger">
                                            {Object.values(errors)[0]}
                                        </div>
                                    )}

                                    <div className="row">
                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label htmlFor="name">Name</label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={fullName || user?.username || ''}
                                                    className="form-control"
                                                    placeholder="Enter Name"
                                                    readOnly
                                                />
                                            </div>
                                        </div>

                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label htmlFor="email">Email address</label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={user?.email ?? ''}
                                                    className="form-control"
                                                    placeholder="Enter your Email"
                                                    readOnly
                                                />
                                            </div>
                                        </div>

                                        <div className="col-sm-12 col-12">
                                            <div className="form-group">
                                                <label>Subject</label>
                                                <input
                                                    type="text"
                                                    name="subject"
                                                    className="form-control"
                                                    placeholder="Subject"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-sm-12 col-12">
                                            <div className="form-group">
                                                <label htmlFor="inputMessage">Message</label>
                                                <textarea
                                                    name="message"
                                                    id="inputMessage"
                                                    rows={8}
                                                    className="form-control"
                                                    style={{ height: 'auto' }}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-sm-12 col-12">
                                            <div className="row form-group">
                                                <div className="col-12">
                                                    <label htmlFor="inputAttachments">
                                                        Attachments
                                                    </label>
                                                </div>
                                                <div className="col-9">
                                                    <input
                                                        type="file"
                                                        name="attachments[]"
                                                        id="inputAttachments"
                                                        accept=".jpg,.jpeg,.png,.pdf"
                                                        className="form-control"
                                                    />
                                                    {extraInputs.map((key) => (
                                                        <input
                                                            key={key}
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
                                                            onClick={clearExtraInputs}
                                                            className="btn btn-danger mt-2 w-100"
                                                        >
                                                            - Delete
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="col-12 mt-2">
                                                    <small className="text-muted">
                                                        Allowed File Extensions: .jpg, .jpeg, .png,
                                                        .pdf (Max 5 files, 2MB each)
                                                    </small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-group mt-3 mb-0">
                                        <button
                                            className="btn btn-primary w-100 d-block mx-auto"
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing ? 'Submitting...' : 'Submit Now'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
