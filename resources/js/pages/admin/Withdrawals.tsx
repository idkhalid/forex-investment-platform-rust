import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminWithdrawalItem {
    id: number;
    user_id: number;
    trx: string;
    amount: string;
    charge: string;
    final_amount: string;
    currency: string;
    withdraw_information: string | null;
    admin_feedback: string | null;
    status: number;
    created_at: string;
    user?: { id: number; username: string } | null;
    method?: { name: string } | null;
}

interface ParsedWithdrawEntry {
    label: string;
    value: string;
    type: string;
}

function parseWithdrawInfo(raw: string | null): ParsedWithdrawEntry[] {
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
        return [{ label: 'Destination', value: String(parsed), type: 'text' }];
    } catch {
        return [{ label: 'Destination', value: raw, type: 'text' }];
    }
}

export default function AdminWithdrawals({
    withdrawals,
}: {
    withdrawals: AdminWithdrawalItem[];
}) {
    const [selected, setSelected] = useState<AdminWithdrawalItem | null>(null);
    const [approveTarget, setApproveTarget] = useState<AdminWithdrawalItem | null>(null);
    const [rejectTarget, setRejectTarget] = useState<AdminWithdrawalItem | null>(null);

    return (
        <AdminLayout title="Withdrawals Log">
            <Head title="Manage Withdrawals" />

            <div className="row">
                <div className="col-lg-12">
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
                                        {withdrawals.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={7}>
                                                    No withdrawals found
                                                </td>
                                            </tr>
                                        ) : (
                                            withdrawals.map((w) => (
                                                <tr key={w.id}>
                                                    <td data-label="Gateway | Trx">
                                                        <span className="font-weight-bold text--primary">
                                                            {w.method?.name ??
                                                                `${w.currency} (User Rekening)`}
                                                        </span>
                                                        <br />
                                                        <small>{w.trx}</small>
                                                    </td>
                                                    <td data-label="Initiated">{w.created_at}</td>
                                                    <td data-label="User">
                                                        <Link
                                                            href={`/admin/user/detail/${w.user_id}`}
                                                        >
                                                            @{w.user?.username ?? 'user'}
                                                        </Link>
                                                    </td>
                                                    <td data-label="Amount">
                                                        <strong>{w.amount}</strong> -{' '}
                                                        <span className="text-danger">
                                                            {w.charge}
                                                        </span>
                                                    </td>
                                                    <td data-label="Payable">
                                                        <strong>
                                                            {w.final_amount} {w.currency}
                                                        </strong>
                                                    </td>
                                                    <td data-label="Status">
                                                        {w.status === 1 ? (
                                                            <span className="badge badge--success">
                                                                Approved
                                                            </span>
                                                        ) : w.status === 2 ? (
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
                                                                onClick={() => setSelected(w)}
                                                                className="icon-btn ml-1"
                                                                title="Details"
                                                            >
                                                                <i className="la la-desktop" />
                                                            </button>
                                                            {w.status === 2 && (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setApproveTarget(w)
                                                                        }
                                                                        className="btn btn-sm btn--success ml-1"
                                                                    >
                                                                        Approve
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setRejectTarget(w)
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
                                            ))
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
                                    Withdraw Details ({selected.trx})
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
                                        <span>Payable Amount</span>
                                        <strong>
                                            {selected.final_amount} {selected.currency}
                                        </strong>
                                    </li>
                                    {selected.admin_feedback && (
                                        <li className="list-group-item">
                                            <strong>Admin Feedback:</strong>{' '}
                                            {selected.admin_feedback}
                                        </li>
                                    )}
                                </ul>

                                <h6 className="mb-2">Destination / Account Information</h6>
                                <ul className="list-group">
                                    {parseWithdrawInfo(selected.withdraw_information).map(
                                        (entry) => (
                                            <li key={entry.label} className="list-group-item">
                                                <div className="text-capitalize font-weight-bold mb-1">
                                                    {entry.label}
                                                </div>
                                                {entry.type === 'file' ? (
                                                    <img
                                                        src={`/assets/images/verify/withdraw/${entry.value}`}
                                                        alt={entry.label}
                                                        className="img-fluid rounded border"
                                                        style={{ maxHeight: '260px' }}
                                                    />
                                                ) : (
                                                    <div>{entry.value}</div>
                                                )}
                                            </li>
                                        ),
                                    )}
                                </ul>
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

            {approveTarget && (
                <div className="modal-backdrop-react">
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Approve Withdrawal ({approveTarget.trx})
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setApproveTarget(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={`/admin/withdrawals/${approveTarget.id}/approve`}
                                method="post"
                                onSuccess={() => setApproveTarget(null)}
                            >
                                {({ processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <p>
                                                Have you sent{' '}
                                                <strong>
                                                    {approveTarget.final_amount}{' '}
                                                    {approveTarget.currency}
                                                </strong>{' '}
                                                to <strong>@{approveTarget.user?.username}</strong>?
                                            </p>
                                            <div className="form-group">
                                                <textarea
                                                    name="feedback"
                                                    rows={3}
                                                    className="form-control"
                                                    placeholder="Provide transaction details or note (optional)..."
                                                />
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn--dark"
                                                onClick={() => setApproveTarget(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--success"
                                            >
                                                Approve
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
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
                                    Reject Withdrawal ({rejectTarget.trx})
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
                                action={`/admin/withdrawals/${rejectTarget.id}/reject`}
                                method="post"
                                onSuccess={() => setRejectTarget(null)}
                            >
                                {({ processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <p>
                                                Rejecting will refund{' '}
                                                <strong>{rejectTarget.amount}</strong> back to{' '}
                                                <strong>@{rejectTarget.user?.username}</strong>.
                                            </p>
                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Reason of Rejection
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
                                                Reject &amp; Refund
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
