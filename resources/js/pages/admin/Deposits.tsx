import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminDepositItem {
    id: number;
    user_id: number;
    method_code: number;
    trx: string;
    amount: string;
    charge: string;
    rate: string;
    final_amo: string;
    method_currency: string;
    detail: string | null;
    admin_feedback: string | null;
    status: number;
    created_at: string;
    user?: { id: number; username: string } | null;
}

interface ParsedDetailEntry {
    label: string;
    value: string;
    type: string;
}

function parseDepositDetail(raw: string | null): ParsedDetailEntry[] {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw) as unknown;
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
            return Object.entries(parsed as Record<string, unknown>).map(([key, val]) => {
                const prettyKey = key.replace(/_/g, ' ');
                if (typeof val === 'object' && val !== null && 'field_name' in val) {
                    const obj = val as { field_name?: string; type?: string };
                    return {
                        label: prettyKey,
                        value: String(obj.field_name ?? ''),
                        type: String(obj.type ?? 'text'),
                    };
                }
                return {
                    label: prettyKey,
                    value: typeof val === 'string' ? val : JSON.stringify(val),
                    type: 'text',
                };
            });
        }
        return [{ label: 'Detail', value: String(parsed), type: 'text' }];
    } catch {
        return [{ label: 'Detail', value: raw, type: 'text' }];
    }
}

export default function AdminDeposits({
    deposits,
    gatewayNames = {},
}: {
    deposits: AdminDepositItem[];
    gatewayNames?: Record<string, string>;
}) {
    const [selected, setSelected] = useState<AdminDepositItem | null>(null);
    const [rejectTarget, setRejectTarget] = useState<AdminDepositItem | null>(null);

    return (
        <AdminLayout title="Deposit History">
            <Head title="Manage Deposits" />

            <div className="row">
                <div className="col-md-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--sm table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Gateway | Trx</th>
                                            <th>Initiated</th>
                                            <th>User</th>
                                            <th>Amount</th>
                                            <th>Payable</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deposits.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={7}>
                                                    No deposits found
                                                </td>
                                            </tr>
                                        ) : (
                                            deposits.map((dep) => {
                                                const gName =
                                                    gatewayNames[String(dep.method_code)] ??
                                                    dep.method_currency;
                                                return (
                                                    <tr key={dep.id}>
                                                        <td data-label="Gateway | Trx">
                                                            <span className="font-weight-bold text--primary">
                                                                {gName}
                                                            </span>
                                                            <br />
                                                            <small>{dep.trx}</small>
                                                        </td>
                                                        <td data-label="Initiated">
                                                            {dep.created_at}
                                                        </td>
                                                        <td data-label="User">
                                                            <Link
                                                                href={`/admin/user/detail/${dep.user_id}`}
                                                            >
                                                                @{dep.user?.username ?? 'user'}
                                                            </Link>
                                                        </td>
                                                        <td data-label="Amount">
                                                            <strong>{dep.amount}</strong> +{' '}
                                                            <span className="text-danger">
                                                                {dep.charge}
                                                            </span>
                                                        </td>
                                                        <td data-label="Payable">
                                                            <strong>
                                                                {dep.final_amo}{' '}
                                                                {dep.method_currency}
                                                            </strong>
                                                        </td>
                                                        <td data-label="Status">
                                                            {dep.status === 1 ? (
                                                                <span className="badge badge--success">
                                                                    Approved
                                                                </span>
                                                            ) : dep.status === 2 ? (
                                                                <span className="badge badge--warning">
                                                                    Pending
                                                                </span>
                                                            ) : (
                                                                <span className="badge badge--danger">
                                                                    Rejected
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td data-label="Action">
                                                            <div className="d-inline-flex align-items-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSelected(dep)}
                                                                    className="icon-btn ml-1"
                                                                    title="View Details"
                                                                >
                                                                    <i className="la la-desktop" />
                                                                </button>
                                                                {dep.status === 2 && (
                                                                    <>
                                                                        <Form
                                                                            action={`/admin/deposits/${dep.id}/approve`}
                                                                            method="post"
                                                                            className="ml-1"
                                                                        >
                                                                            {({ processing }) => (
                                                                                <button
                                                                                    type="submit"
                                                                                    disabled={
                                                                                        processing
                                                                                    }
                                                                                    className="btn btn-sm btn--success"
                                                                                >
                                                                                    Approve
                                                                                </button>
                                                                            )}
                                                                        </Form>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setRejectTarget(dep)
                                                                            }
                                                                            className="btn btn-sm btn--danger ml-1"
                                                                        >
                                                                            Reject
                                                                        </button>
                                                                    </>
                                                                )}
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

            {selected && (
                <div className="modal-backdrop-react">
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Deposit Details ({selected.trx})
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setSelected(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                <ul className="list-group mb-3">
                                    <li className="list-group-item d-flex justify-content-between">
                                        <span>User</span>
                                        <strong>@{selected.user?.username}</strong>
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between">
                                        <span>Amount</span>
                                        <strong>
                                            {selected.amount} (Payable: {selected.final_amo}{' '}
                                            {selected.method_currency})
                                        </strong>
                                    </li>
                                    {selected.admin_feedback && (
                                        <li className="list-group-item">
                                            <span className="text-danger font-weight-bold">
                                                Admin Feedback:
                                            </span>{' '}
                                            {selected.admin_feedback}
                                        </li>
                                    )}
                                </ul>

                                <h6 className="mb-2">User Submitted Information</h6>
                                {parseDepositDetail(selected.detail).length === 0 ? (
                                    <p className="text-muted small">
                                        No manual verification data attached.
                                    </p>
                                ) : (
                                    <ul className="list-group">
                                        {parseDepositDetail(selected.detail).map((entry) => (
                                            <li key={entry.label} className="list-group-item">
                                                <div className="text-capitalize font-weight-bold mb-1">
                                                    {entry.label}
                                                </div>
                                                {entry.type === 'file' ? (
                                                    <div>
                                                        <img
                                                            src={`/assets/images/verify/deposit/${entry.value}`}
                                                            alt={entry.label}
                                                            className="img-fluid rounded border"
                                                            style={{ maxHeight: '260px' }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div>{entry.value}</div>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn--dark"
                                    onClick={() => setSelected(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {rejectTarget && (
                <div className="modal-backdrop-react">
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Reject Deposit Confirmation ({rejectTarget.trx})
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setRejectTarget(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={`/admin/deposits/${rejectTarget.id}/reject`}
                                method="post"
                                onSuccess={() => setRejectTarget(null)}
                            >
                                {({ processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <p>
                                                Are you sure to <strong>reject</strong>{' '}
                                                {rejectTarget.amount} deposit of{' '}
                                                <strong>@{rejectTarget.user?.username}</strong>?
                                            </p>
                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Reason for Rejection
                                                </label>
                                                <textarea
                                                    name="feedback"
                                                    rows={3}
                                                    className="form-control"
                                                    placeholder="Provide rejection reason..."
                                                />
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn--dark"
                                                onClick={() => setRejectTarget(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--danger"
                                            >
                                                Reject Deposit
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
