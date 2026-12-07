import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    wallet_type: string;
    details: string | null;
    user?: { username: string } | null;
}

interface InvestItem {
    id: number;
    trx: string | null;
    amount: string;
    interest: string;
    return_rec_time: number;
    period: number;
    status: boolean;
    user?: { username: string } | null;
    plan?: { name: string } | null;
}

interface CommissionItem {
    id: number;
    level: number;
    commission_amount: string;
    percent: string;
    title: string | null;
    trx: string | null;
}

export default function AdminReports({
    reportType,
    transactions,
    invests,
    commissions,
}: {
    reportType: string;
    transactions: TransactionItem[];
    invests: InvestItem[];
    commissions: CommissionItem[];
}) {
    return (
        <AdminLayout>
            <Head title="Platform Reports" />
            <div className="mb-3">
                <Link
                    href="/admin/report/transactions"
                    className={`btn mr-2 ${
                        reportType === 'transactions' ? 'btn-warning' : 'btn-primary'
                    }`}
                >
                    Transactions
                </Link>
                <Link
                    href="/admin/report/invests"
                    className={`btn mr-2 ${
                        reportType === 'invests' ? 'btn-warning' : 'btn-primary'
                    }`}
                >
                    Investments
                </Link>
                <Link
                    href="/admin/report/commissions"
                    className={`btn ${
                        reportType === 'commissions' ? 'btn-warning' : 'btn-primary'
                    }`}
                >
                    Commissions
                </Link>
            </div>

            <div className="cork-card p-4">
                {reportType === 'transactions' && (
                    <div className="table-responsive">
                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>TRX</th>
                                    <th>User</th>
                                    <th>Wallet</th>
                                    <th>Amount</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((t) => (
                                    <tr key={t.id}>
                                        <td>{t.trx}</td>
                                        <td>@{t.user?.username ?? 'user'}</td>
                                        <td>{t.wallet_type}</td>
                                        <td
                                            className={
                                                t.trx_type === '+' ? 'text-success' : 'text-danger'
                                            }
                                        >
                                            {t.trx_type}
                                            {t.amount}
                                        </td>
                                        <td>{t.details}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {reportType === 'invests' && (
                    <div className="table-responsive">
                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>TRX</th>
                                    <th>User</th>
                                    <th>Plan</th>
                                    <th>Amount</th>
                                    <th>Interest</th>
                                    <th>Progress</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invests.map((i) => (
                                    <tr key={i.id}>
                                        <td>{i.trx ?? '-'}</td>
                                        <td>@{i.user?.username ?? 'user'}</td>
                                        <td>{i.plan?.name ?? 'Plan'}</td>
                                        <td>{i.amount}</td>
                                        <td className="text-warning">{i.interest}</td>
                                        <td>
                                            {i.return_rec_time} /{' '}
                                            {i.period === -1 ? 'Lifetime' : i.period}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {reportType === 'commissions' && (
                    <div className="table-responsive">
                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>TRX</th>
                                    <th>Level</th>
                                    <th>Percent</th>
                                    <th>Amount</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {commissions.map((c) => (
                                    <tr key={c.id}>
                                        <td>{c.trx ?? '-'}</td>
                                        <td>Level {c.level}</td>
                                        <td>{c.percent}%</td>
                                        <td className="text-success">+{c.commission_amount}</td>
                                        <td>{c.title}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
