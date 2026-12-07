import { Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface ReferredUser {
    id: number;
    username: string;
    email: string;
}

interface CommissionItem {
    id: number;
    level: number;
    commission_amount: string;
    percent: string;
    title: string | null;
}

export default function Referrals({
    referralCode,
    referredUsers,
    commissions,
}: {
    referralCode: string;
    referredUsers: ReferredUser[];
    commissions: CommissionItem[];
}) {
    return (
        <UserLayout>
            <Head title="Referrals" />
            <div className="cork-card p-4 mt-2 mb-4">
                <h5 className="text-white mb-2">Your Referral Link</h5>
                <input
                    type="text"
                    readOnly
                    value={`/register/${referralCode}`}
                    className="form-control"
                />
            </div>

            <div className="row">
                <div className="col-lg-6 mb-3">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Referred Users</h5>
                        {referredUsers.length === 0 ? (
                            <p className="text-muted mb-0">No referred users yet.</p>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {referredUsers.map((u) => (
                                    <li
                                        key={u.id}
                                        className="list-group-item bg-transparent text-light d-flex justify-content-between px-0"
                                    >
                                        <span>@{u.username}</span>
                                        <span className="text-muted small">{u.email}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                <div className="col-lg-6 mb-3">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Commission Logs</h5>
                        {commissions.length === 0 ? (
                            <p className="text-muted mb-0">No commissions yet.</p>
                        ) : (
                            <ul className="list-group list-group-flush">
                                {commissions.map((c) => (
                                    <li
                                        key={c.id}
                                        className="list-group-item bg-transparent text-light d-flex justify-content-between px-0"
                                    >
                                        <span>
                                            Level {c.level} ({c.percent}%)
                                        </span>
                                        <span className="text-success font-weight-bold">
                                            +{c.commission_amount}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
