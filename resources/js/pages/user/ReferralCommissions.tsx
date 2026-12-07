import { Head, Link, usePage } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface CommissionLogItem {
    id: number;
    from_username: string;
    level: number;
    percent: string;
    commission_amount: string;
    commission_type: string;
    created_at: string;
}

interface ReferralCommissionsProps {
    commissionType: string;
    pageTitle?: string;
    logs: CommissionLogItem[];
}

function ordinal(n: number): string {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export default function ReferralCommissions({
    commissionType,
    pageTitle = 'Deposit Referral Commissions',
    logs,
}: ReferralCommissionsProps) {
    const { general } = usePage<SharedProps>().props;
    const curSym = general?.cur_sym ?? 'Rp';

    return (
        <UserLayout>
            <Head title={pageTitle} />
            <div className="row layout-top-spacing" id="cancel-row">
                <UserBreadcrumb title={pageTitle} />

                <div className="col-xl-12 col-lg-12 col-sm-12">
                    <div className="d-block mx-auto mb-3">
                        <Link
                            href="/user/referral/commissions/deposit"
                            className={`btn btn-primary mr-2 ${
                                commissionType === 'deposit' ? 'disabled' : ''
                            }`}
                        >
                            Deposit
                        </Link>
                        <Link
                            href="/user/referral/commissions/interest"
                            className={`btn btn-primary mr-2 ${
                                commissionType === 'interest' ? 'disabled' : ''
                            }`}
                        >
                            Interest
                        </Link>
                        <Link
                            href="/user/referral/commissions/invest"
                            className={`btn btn-primary ${
                                commissionType === 'invest' ? 'disabled' : ''
                            }`}
                        >
                            Invest
                        </Link>
                    </div>
                </div>

                <div className="col-xl-12 col-lg-12 col-sm-12 layout-spacing">
                    <div
                        className="widget-content widget-content-area br-6"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="table-responsive">
                            <table
                                id="restable"
                                className="table dt-table-hover text-white"
                                style={{ width: '100%' }}
                            >
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>From</th>
                                        <th>Level</th>
                                        <th>Percent</th>
                                        <th>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center text-muted">
                                                No result found
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.map((data) => (
                                            <tr key={data.id}>
                                                <td>
                                                    {new Date(data.created_at).toLocaleDateString()}
                                                </td>
                                                <td>
                                                    <strong>{data.from_username}</strong>
                                                </td>
                                                <td>{ordinal(data.level)} Level</td>
                                                <td>{Number(data.percent)} %</td>
                                                <td>
                                                    {curSym} {Number(data.commission_amount)}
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
        </UserLayout>
    );
}
