import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface TimeSettingItem {
    id: number;
    name: string;
    time: number;
}

export default function AdminTimeSettings({
    times,
}: {
    times: TimeSettingItem[];
}) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<TimeSettingItem | null>(null);

    const closeModal = () => {
        setCreating(false);
        setEditing(null);
    };

    const showModal = creating || editing !== null;

    return (
        <AdminLayout
            title="Manage Time Settings"
            actions={
                <button
                    type="button"
                    onClick={() => {
                        setEditing(null);
                        setCreating(true);
                    }}
                    className="btn btn-sm btn--primary box--shadow1 text--small"
                >
                    <i className="fa fa-fw fa-plus" /> Add New
                </button>
            }
        >
            <Head title="Time Manage" />

            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Time (in Hours)</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {times.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={3}>
                                                    No time settings configured
                                                </td>
                                            </tr>
                                        ) : (
                                            times.map((t) => (
                                                <tr key={t.id}>
                                                    <td data-label="Name" className="font-weight-bold">
                                                        {t.name}
                                                    </td>
                                                    <td data-label="Time">{t.time} Hours</td>
                                                    <td data-label="Action">
                                                        <div className="d-inline-flex">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setCreating(false);
                                                                    setEditing(t);
                                                                }}
                                                                className="icon-btn mr-1"
                                                                title="Edit"
                                                            >
                                                                <i className="las la-pen" />
                                                            </button>
                                                            <Form
                                                                action={`/admin/time-setting/${t.id}/remove`}
                                                                method="post"
                                                            >
                                                                {({ processing }) => (
                                                                    <button
                                                                        type="submit"
                                                                        disabled={processing}
                                                                        className="icon-btn btn--danger"
                                                                        title="Remove"
                                                                    >
                                                                        <i className="las la-trash" />
                                                                    </button>
                                                                )}
                                                            </Form>
                                                        </div>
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

            {showModal && (
                <div className="modal-backdrop-react">
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {editing ? `Edit Time: ${editing.name}` : 'Add New Time'}
                                </h5>
                                <button type="button" className="close" onClick={closeModal}>
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={
                                    editing
                                        ? `/admin/time-setting/${editing.id}/update`
                                        : '/admin/time-setting'
                                }
                                method="post"
                                onSuccess={closeModal}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Time Name <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    className="form-control"
                                                    placeholder="e.g. Hari / Day / Jam"
                                                    defaultValue={editing?.name ?? ''}
                                                    required
                                                />
                                                {errors.name && (
                                                    <small className="text-danger">
                                                        {errors.name}
                                                    </small>
                                                )}
                                            </div>
                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Time in Hours{' '}
                                                    <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type="number"
                                                        name="time"
                                                        min={1}
                                                        className="form-control"
                                                        defaultValue={editing?.time ?? 24}
                                                        required
                                                    />
                                                    <div className="input-group-append">
                                                        <span className="input-group-text">
                                                            Hours
                                                        </span>
                                                    </div>
                                                </div>
                                                {errors.time && (
                                                    <small className="text-danger">
                                                        {errors.time}
                                                    </small>
                                                )}
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn--dark"
                                                onClick={closeModal}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--primary"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
