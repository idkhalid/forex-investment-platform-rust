import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    post_balance?: string;
    wallet_type: string;
    details: string | null;
    created_at?: string;
    user?: { id?: number; username: string } | null;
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
    const titleMap: Record<string, string> = {
        transactions: 'Transaction Logs',
        invests: 'Invest Plan Logs',
        commissions: 'Referral Commission Logs',
    };

    return (
        <AdminLayout
            title={titleMap[reportType] ?? 'Platform Reports'}
            actions={
                <div>
                    <Link
                        href="/admin/report/transactions"
                        className={`btn btn-sm mr-2 ${
                            reportType === 'transactions' ? 'btn--primary' : 'btn--dark'
                        }`}
                    >
                        Transactions
                    </Link>
                    <Link
                        href="/admin/report/invests"
                        className={`btn btn-sm mr-2 ${
                            reportType === 'invests' ? 'btn--primary' : 'btn--dark'
                        }`}
                    >
                        Investments
                    </Link>
                    <Link
                        href="/admin/report/commissions"
                        className={`btn btn-sm ${
                            reportType === 'commissions' ? 'btn--primary' : 'btn--dark'
                        }`}
                    >
                        Commissions
                    </Link>
                </div>
            }
        >
            <Head title={titleMap[reportType] ?? 'Platform Reports'} />

            <div className="card b-radius--10">
                <div className="card-body p-0">
                    {reportType === 'transactions' && (
                        <div className="table-responsive--sm table-responsive">
                            <table className="table table--light style--two">
                                <thead>
                                    <tr>
                                        <th>TRX</th>
                                        <th>User</th>
                                        <th>Wallet</th>
                                        <th>Amount</th>
                                        <th>Detail</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.length === 0 ? (
                                        <tr>
                                            <td className="text-muted text-center" colSpan={5}>
                                                No transactions found
                                            </td>
                                        </tr>
                                    ) : (
                                        transactions.map((t) => (
                                            <tr key={t.id}>
                                                <td data-label="TRX">
                                                    <strong>{t.trx}</strong>
                                                </td>
                                                <td data-label="User">
                                                    @{t.user?.username ?? 'user'}
                                                </td>
                                                <td data-label="Wallet">{t.wallet_type}</td>
                                                <td
                                                    data-label="Amount"
                                                    className={`font-weight-bold ${
                                                        t.trx_type === '+'
                                                            ? 'text-success'
                                                            : 'text-danger'
                                                    }`}
                                                >
                                                    {t.trx_type} {t.amount}
                                                </td>
                                                <td data-label="Detail">{t.details ?? '-'}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {reportType === 'invests' && (
                        <div className="table-responsive--sm table-responsive">
                            <table className="table table--light style--two">
                                <thead>
                                    <tr>
                                        <th>TRX</th>
                                        <th>User</th>
                                        <th>Plan</th>
                                        <th>Amount</th>
                                        <th>Interest</th>
                                        <th>Returned</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invests.length === 0 ? (
                                        <tr>
                                            <td className="text-muted text-center" colSpan={6}>
                                                No investments found
                                            </td>
                                        </tr>
                                    ) : (
                                        invests.map((i) => (
                                            <tr key={i.id}>
                                                <td data-label="TRX">{i.trx ?? '-'}</td>
                                                <td data-label="User">
                                                    @{i.user?.username ?? 'user'}
                                                </td>
                                                <td data-label="Plan">
                                                    {i.plan?.name ?? 'Plan'}
                                                </td>
                                                <td data-label="Amount">{i.amount}</td>
                                                <td data-label="Interest">{i.interest}</td>
                                                <td data-label="Returned">
                                                    {i.return_rec_time} /{' '}
                                                    {i.period === -1 ? 'Lifetime' : i.period}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {reportType === 'commissions' && (
                        <div className="table-responsive--sm table-responsive">
                            <table className="table table--light style--two">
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
                                    {commissions.length === 0 ? (
                                        <tr>
                                            <td className="text-muted text-center" colSpan={5}>
                                                No commissions found
                                            </td>
                                        </tr>
                                    ) : (
                                        commissions.map((c) => (
                                            <tr key={c.id}>
                                                <td data-label="TRX">{c.trx ?? '-'}</td>
                                                <td data-label="Level">Level {c.level}</td>
                                                <td data-label="Percent">{c.percent}%</td>
                                                <td
                                                    data-label="Amount"
                                                    className="text-success font-weight-bold"
                                                >
                                                    +{c.commission_amount}
                                                </td>
                                                <td data-label="Details">{c.title ?? '-'}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
