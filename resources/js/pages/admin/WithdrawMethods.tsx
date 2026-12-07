import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface WithdrawMethodItem {
    id: number;
    name: string;
    image: string | null;
    min_limit: string;
    max_limit: string;
    delay: string | null;
    fixed_charge: string;
    rate: string;
    percent_charge: string;
    currency: string;
    user_data: string | null;
    description: string | null;
    status: boolean;
}

interface DynamicFieldRow {
    id: number;
    name: string;
    type: string;
    validation: string;
}

function parseUserDataRows(raw: string | null): DynamicFieldRow[] {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw) as Record<
            string,
            { field_level?: string; field_name?: string; type?: string; validation?: string }
        >;
        return Object.entries(parsed).map(([k, spec], i) => ({
            id: i + 1,
            name: spec.field_level ?? spec.field_name ?? k,
            type: spec.type ?? 'text',
            validation: spec.validation ?? 'required',
        }));
    } catch {
        return [];
    }
}

export default function AdminWithdrawMethods({
    methods,
}: {
    methods: WithdrawMethodItem[];
}) {
    const [editing, setEditing] = useState<WithdrawMethodItem | null>(null);
    const [creating, setCreating] = useState(false);
    const [rows, setRows] = useState<DynamicFieldRow[]>([]);

    const openCreate = () => {
        setEditing(null);
        setRows([
            { id: 1, name: 'Nama Bank', type: 'text', validation: 'required' },
            { id: 2, name: 'No Rekening', type: 'text', validation: 'required' },
            { id: 3, name: 'Nama Rekening', type: 'text', validation: 'required' },
        ]);
        setCreating(true);
    };

    const openEdit = (m: WithdrawMethodItem) => {
        setCreating(false);
        setRows(parseUserDataRows(m.user_data));
        setEditing(m);
    };

    const closeModal = () => {
        setCreating(false);
        setEditing(null);
    };

    const addRow = () => {
        setRows((prev) => [
            ...prev,
            { id: Date.now(), name: '', type: 'text', validation: 'required' },
        ]);
    };

    const removeRow = (id: number) => {
        setRows((prev) => prev.filter((r) => r.id !== id));
    };

    const activeTarget = editing;
    const showModal = creating || editing !== null;

    return (
        <AdminLayout
            title="Withdraw Methods"
            actions={
                <button
                    type="button"
                    onClick={openCreate}
                    className="btn btn-sm btn--primary box--shadow1 text--small"
                >
                    <i className="fa fa-fw fa-plus" /> Add New
                </button>
            }
        >
            <Head title="Withdraw Methods" />

            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--sm table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Method</th>
                                            <th>Currency</th>
                                            <th>Charge</th>
                                            <th>Withdraw Limit</th>
                                            <th>Processing Time</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {methods.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={7}>
                                                    No withdraw methods found
                                                </td>
                                            </tr>
                                        ) : (
                                            methods.map((m) => (
                                                <tr key={m.id}>
                                                    <td data-label="Method">
                                                        <div className="user">
                                                            <div className="thumb">
                                                                <img
                                                                    src={
                                                                        m.image
                                                                            ? `/assets/images/withdraw/method/${m.image}`
                                                                            : '/assets/images/default.png'
                                                                    }
                                                                    alt={m.name}
                                                                />
                                                            </div>
                                                            <span className="name">{m.name}</span>
                                                        </div>
                                                    </td>
                                                    <td data-label="Currency" className="font-weight-bold">
                                                        {m.currency}
                                                    </td>
                                                    <td data-label="Charge" className="font-weight-bold">
                                                        {m.fixed_charge} + {m.percent_charge}%
                                                    </td>
                                                    <td data-label="Withdraw Limit" className="font-weight-bold">
                                                        {m.min_limit} - {m.max_limit}
                                                    </td>
                                                    <td data-label="Processing Time">
                                                        {m.delay ?? '-'}
                                                    </td>
                                                    <td data-label="Status">
                                                        <span
                                                            className={`text--small badge font-weight-normal ${
                                                                m.status
                                                                    ? 'badge--success'
                                                                    : 'badge--warning'
                                                            }`}
                                                        >
                                                            {m.status ? 'Active' : 'Disabled'}
                                                        </span>
                                                    </td>
                                                    <td data-label="Action">
                                                        <div className="d-inline-flex">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEdit(m)}
                                                                className="icon-btn mr-1"
                                                                title="Edit"
                                                            >
                                                                <i className="la la-pencil" />
                                                            </button>
                                                            <Form
                                                                action={`/admin/withdraw/method/${m.id}/toggle`}
                                                                method="post"
                                                            >
                                                                {({ processing }) => (
                                                                    <button
                                                                        type="submit"
                                                                        disabled={processing}
                                                                        className={`icon-btn ${m.status ? 'bg--danger' : 'bg--success'}`}
                                                                        title={
                                                                            m.status
                                                                                ? 'Deactivate'
                                                                                : 'Activate'
                                                                        }
                                                                    >
                                                                        <i
                                                                            className={`la ${m.status ? 'la-eye-slash' : 'la-eye'}`}
                                                                        />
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
                    <div className="modal-dialog modal-lg" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {activeTarget
                                        ? `Edit Withdraw Method: ${activeTarget.name}`
                                        : 'New Withdraw Method'}
                                </h5>
                                <button type="button" className="close" onClick={closeModal}>
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={
                                    activeTarget
                                        ? `/admin/withdraw/method/${activeTarget.id}/update`
                                        : '/admin/withdraw/method'
                                }
                                method="post"
                                encType="multipart/form-data"
                                onSuccess={closeModal}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <div className="row">
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold">
                                                        Method Name{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        className="form-control"
                                                        defaultValue={activeTarget?.name ?? ''}
                                                        required
                                                    />
                                                    {errors.name && (
                                                        <small className="text-danger">
                                                            {errors.name}
                                                        </small>
                                                    )}
                                                </div>
                                                <div className="col-md-2 form-group">
                                                    <label className="font-weight-bold">
                                                        Currency{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="currency"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.currency ?? 'IDR'
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Rate <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="rate"
                                                        className="form-control"
                                                        defaultValue={activeTarget?.rate ?? '1'}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Processing Time
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="delay"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.delay ?? '1 - 24 Jam'
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Min Limit{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="min_limit"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.min_limit ?? '15'
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Max Limit{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="max_limit"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.max_limit ?? '100000'
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Fixed Charge{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="fixed_charge"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.fixed_charge ?? '0'
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="font-weight-bold">
                                                        Percent Charge (%){' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="percent_charge"
                                                        className="form-control"
                                                        defaultValue={
                                                            activeTarget?.percent_charge ?? '0'
                                                        }
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Method Image (800x800)
                                                </label>
                                                <input
                                                    type="file"
                                                    name="image"
                                                    accept=".png,.jpg,.jpeg"
                                                    className="form-control"
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Withdraw Instruction
                                                </label>
                                                <textarea
                                                    name="instruction"
                                                    rows={3}
                                                    className="form-control"
                                                    defaultValue={activeTarget?.description ?? ''}
                                                />
                                            </div>

                                            <div className="border rounded p-3">
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <h6 className="mb-0">User Data Form Fields</h6>
                                                    <button
                                                        type="button"
                                                        onClick={addRow}
                                                        className="btn btn-sm btn--primary"
                                                    >
                                                        <i className="la la-plus" /> Add Field
                                                    </button>
                                                </div>
                                                {rows.map((r) => (
                                                    <div
                                                        key={r.id}
                                                        className="row align-items-center mb-2"
                                                    >
                                                        <div className="col-md-4">
                                                            <input
                                                                type="text"
                                                                name="field_names[]"
                                                                defaultValue={r.name}
                                                                placeholder="Field Name"
                                                                className="form-control"
                                                            />
                                                        </div>
                                                        <div className="col-md-4">
                                                            <select
                                                                name="field_types[]"
                                                                defaultValue={r.type}
                                                                className="form-control"
                                                            >
                                                                <option value="text">
                                                                    Input Text
                                                                </option>
                                                                <option value="textarea">
                                                                    Textarea
                                                                </option>
                                                                <option value="file">
                                                                    File upload
                                                                </option>
                                                            </select>
                                                        </div>
                                                        <div className="col-md-3">
                                                            <select
                                                                name="field_validations[]"
                                                                defaultValue={r.validation}
                                                                className="form-control"
                                                            >
                                                                <option value="required">
                                                                    Required
                                                                </option>
                                                                <option value="nullable">
                                                                    Optional
                                                                </option>
                                                            </select>
                                                        </div>
                                                        <div className="col-md-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeRow(r.id)}
                                                                className="btn btn-sm btn--danger"
                                                            >
                                                                <i className="la la-times" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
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
                                                {processing ? 'Saving...' : 'Save Method'}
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
