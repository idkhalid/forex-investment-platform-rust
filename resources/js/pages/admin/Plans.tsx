import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminPlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    status: boolean;
    featured: boolean;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface TimeSettingOption {
    id: number;
    name: string;
    time: number;
}

export default function AdminPlans({
    plans,
    times = [],
}: {
    plans: AdminPlanItem[];
    times?: TimeSettingOption[];
}) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<AdminPlanItem | null>(null);
    const [isFixed, setIsFixed] = useState(false);
    const [isLifetime, setIsLifetime] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setIsFixed(false);
        setIsLifetime(false);
        setCreating(true);
    };

    const openEdit = (p: AdminPlanItem) => {
        setCreating(false);
        setIsFixed(Number(p.fixed_amount) > 0);
        setIsLifetime(p.lifetime_status);
        setEditing(p);
    };

    const closeModal = () => {
        setCreating(false);
        setEditing(null);
    };

    const showModal = creating || editing !== null;
    const timeMap = new Map(times.map((t) => [t.time, t.name]));

    return (
        <AdminLayout
            title="Manage Plans"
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
            <Head title="Manage Plans" />

            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Invest Limit</th>
                                            <th>Interest</th>
                                            <th>Time</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {plans.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={6}>
                                                    No plans configured
                                                </td>
                                            </tr>
                                        ) : (
                                            plans.map((p) => {
                                                const fixed = Number(p.fixed_amount) > 0;
                                                const tName =
                                                    timeMap.get(p.times) ?? `${p.times} Hours`;
                                                return (
                                                    <tr key={p.id}>
                                                        <td
                                                            data-label="Name"
                                                            className="font-weight-bold"
                                                        >
                                                            {p.name}
                                                        </td>
                                                        <td data-label="Invest Limit">
                                                            {fixed
                                                                ? `${p.fixed_amount} (Fixed)`
                                                                : `${p.minimum} - ${p.maximum}`}
                                                        </td>
                                                        <td data-label="Interest">
                                                            {p.interest}
                                                            {p.interest_status ? '%' : ''}
                                                        </td>
                                                        <td data-label="Time">
                                                            Every {tName} (
                                                            {p.lifetime_status
                                                                ? 'Lifetime'
                                                                : `${p.repeat_time}x`}
                                                            )
                                                        </td>
                                                        <td data-label="Status">
                                                            <span
                                                                className={`badge ${p.status ? 'badge--success' : 'badge--warning'}`}
                                                            >
                                                                {p.status ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                        <td data-label="Action">
                                                            <div className="d-inline-flex">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEdit(p)}
                                                                    className="icon-btn mr-1"
                                                                    title="Edit"
                                                                >
                                                                    <i className="las la-pen" />
                                                                </button>
                                                                <Form
                                                                    action={`/admin/plans/${p.id}/toggle-status`}
                                                                    method="post"
                                                                >
                                                                    {({ processing }) => (
                                                                        <button
                                                                            type="submit"
                                                                            disabled={processing}
                                                                            className={`btn btn-sm ${p.status ? 'btn--warning' : 'btn--success'}`}
                                                                        >
                                                                            {p.status
                                                                                ? 'Disable'
                                                                                : 'Enable'}
                                                                        </button>
                                                                    )}
                                                                </Form>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })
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
                                    {editing ? `Edit Plan: ${editing.name}` : 'Create New Plan'}
                                </h5>
                                <button type="button" className="close" onClick={closeModal}>
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={
                                    editing ? `/admin/plans/${editing.id}/update` : '/admin/plans'
                                }
                                method="post"
                                onSuccess={closeModal}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <div className="row">
                                                <div className="col-md-6 form-group">
                                                    <label className="font-weight-bold">
                                                        Plan Name{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        className="form-control"
                                                        defaultValue={editing?.name ?? ''}
                                                        required
                                                    />
                                                    {errors.name && (
                                                        <small className="text-danger">
                                                            {errors.name}
                                                        </small>
                                                    )}
                                                </div>
                                                <div className="col-md-6 form-group">
                                                    <label className="font-weight-bold">
                                                        Amount Type
                                                    </label>
                                                    <select
                                                        className="form-control"
                                                        value={isFixed ? 'fixed' : 'range'}
                                                        onChange={(e) =>
                                                            setIsFixed(e.target.value === 'fixed')
                                                        }
                                                    >
                                                        <option value="range">
                                                            Range (Min - Max)
                                                        </option>
                                                        <option value="fixed">Fixed Amount</option>
                                                    </select>
                                                </div>
                                            </div>

                                            {isFixed ? (
                                                <div className="form-group">
                                                    <label className="font-weight-bold">
                                                        Fixed Invest Amount{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="fixed_amount"
                                                        className="form-control"
                                                        defaultValue={
                                                            editing &&
                                                            Number(editing.fixed_amount) > 0
                                                                ? editing.fixed_amount
                                                                : '1000'
                                                        }
                                                        required
                                                    />
                                                </div>
                                            ) : (
                                                <div className="row">
                                                    <div className="col-md-6 form-group">
                                                        <label className="font-weight-bold">
                                                            Minimum Amount{' '}
                                                            <span className="text-danger">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="minimum"
                                                            className="form-control"
                                                            defaultValue={
                                                                editing?.minimum ?? '100'
                                                            }
                                                            required
                                                        />
                                                    </div>
                                                    <div className="col-md-6 form-group">
                                                        <label className="font-weight-bold">
                                                            Maximum Amount{' '}
                                                            <span className="text-danger">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="maximum"
                                                            className="form-control"
                                                            defaultValue={
                                                                editing?.maximum ?? '10000'
                                                            }
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="row">
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold">
                                                        Return / Interest{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="interest"
                                                        className="form-control"
                                                        defaultValue={editing?.interest ?? '10'}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold">
                                                        Interest Type
                                                    </label>
                                                    <select
                                                        name="interest_status"
                                                        className="form-control"
                                                        defaultValue={
                                                            editing
                                                                ? String(editing.interest_status)
                                                                : 'true'
                                                        }
                                                    >
                                                        <option value="true">% (Percent)</option>
                                                        <option value="false">Fixed Amount</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold">
                                                        Every Time{' '}
                                                        <span className="text-danger">*</span>
                                                    </label>
                                                    {times.length > 0 ? (
                                                        <select
                                                            name="times"
                                                            className="form-control"
                                                            defaultValue={editing?.times ?? 24}
                                                        >
                                                            {times.map((t) => (
                                                                <option key={t.id} value={t.time}>
                                                                    {t.name} ({t.time}h)
                                                                </option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <input
                                                            type="number"
                                                            name="times"
                                                            className="form-control"
                                                            defaultValue={editing?.times ?? 24}
                                                            required
                                                        />
                                                    )}
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold d-flex align-items-center mt-2">
                                                        <input
                                                            type="checkbox"
                                                            name="lifetime_status"
                                                            value="true"
                                                            checked={isLifetime}
                                                            onChange={(e) =>
                                                                setIsLifetime(e.target.checked)
                                                            }
                                                            className="mr-2"
                                                        />
                                                        Lifetime Return
                                                    </label>
                                                </div>
                                                {!isLifetime && (
                                                    <>
                                                        <div className="col-md-4 form-group">
                                                            <label className="font-weight-bold">
                                                                Repeat Times
                                                            </label>
                                                            <input
                                                                type="number"
                                                                name="repeat_time"
                                                                min={1}
                                                                className="form-control"
                                                                defaultValue={
                                                                    editing?.repeat_time || 30
                                                                }
                                                            />
                                                        </div>
                                                        <div className="col-md-4 form-group">
                                                            <label className="font-weight-bold d-flex align-items-center mt-2">
                                                                <input
                                                                    type="checkbox"
                                                                    name="capital_back_status"
                                                                    value="true"
                                                                    defaultChecked={
                                                                        editing?.capital_back_status ??
                                                                        true
                                                                    }
                                                                    className="mr-2"
                                                                />
                                                                Capital Back
                                                            </label>
                                                        </div>
                                                    </>
                                                )}
                                                <div className="col-md-4 form-group">
                                                    <label className="font-weight-bold d-flex align-items-center mt-2">
                                                        <input
                                                            type="checkbox"
                                                            name="featured"
                                                            value="true"
                                                            defaultChecked={
                                                                editing?.featured ?? true
                                                            }
                                                            className="mr-2"
                                                        />
                                                        Featured Plan
                                                    </label>
                                                </div>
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
                                                {editing ? 'Update Plan' : 'Create Plan'}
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
