import { Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface CommissionLogItem {
    id: number;
    level: number;
    percent: string;
    commission_amount: string;
    title: string | null;
    type: string | null;
    created_at: string;
}

export default function ReferralCommissions({
    commissionType,
    logs,
}: {
    commissionType: string;
    logs: CommissionLogItem[];
}) {
    return (
        <UserLayout>
            <Head title="Referral Commissions" />
            <div className="row layout-top-spacing">
                <div className="col-12 mb-3">
                    <Link
                        href="/user/referral/commissions/deposit"
                        className={`btn mr-2 ${
                            commissionType === 'deposit' ? 'btn-warning' : 'btn-primary'
                        }`}
                    >
                        Deposit
                    </Link>
                    <Link
                        href="/user/referral/commissions/interest"
                        className={`btn mr-2 ${
                            commissionType === 'interest' ? 'btn-warning' : 'btn-primary'
                        }`}
                    >
                        Interest
                    </Link>
                    <Link
                        href="/user/referral/commissions/invest"
                        className={`btn ${
                            commissionType === 'invest' ? 'btn-warning' : 'btn-primary'
                        }`}
                    >
                        Invest
                    </Link>
                </div>

                <div className="col-12 layout-spacing">
                    <div className="widget-content widget-content-area br-6 cork-card p-3">
                        <div className="table-responsive">
                            <table className="table table-dark table-striped mb-0">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Level</th>
                                        <th>Percent</th>
                                        <th>Amount</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center text-muted">
                                                No {commissionType} commissions yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.map((item) => (
                                            <tr key={item.id}>
                                                <td className="small">{item.created_at}</td>
                                                <td>Level {item.level}</td>
                                                <td>{item.percent} %</td>
                                                <td className="text-success font-weight-bold">
                                                    +{item.commission_amount}
                                                </td>
                                                <td>{item.title}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
