import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface BuySellItem {
    id: number;
    user_id: number;
    username: string;
    coin: string;
    amount: string;
    ratestake: string;
    endrate: string | null;
    market: number;
    gotime: string;
    status: number;
    winlose: number;
    created_at: string;
}

export default function AdminBuySell({ trades }: { trades: BuySellItem[] }) {
    return (
        <AdminLayout title="Buy / Sell Trade Log">
            <Head title="Buy / Sell Trade Log" />
            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>User</th>
                                            <th>Pair</th>
                                            <th>Market</th>
                                            <th>Amount</th>
                                            <th>Stake Rate</th>
                                            <th>End Rate</th>
                                            <th>Duration</th>
                                            <th>Result</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trades.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={9}>
                                                    No trade logs found
                                                </td>
                                            </tr>
                                        ) : (
                                            trades.map((t) => (
                                                <tr key={t.id}>
                                                    <td data-label="Date">{t.created_at}</td>
                                                    <td data-label="User">
                                                        <Link
                                                            href={`/admin/user/detail/${t.user_id}`}
                                                        >
                                                            @{t.username}
                                                        </Link>
                                                    </td>
                                                    <td
                                                        data-label="Pair"
                                                        className="font-weight-bold"
                                                    >
                                                        {t.coin}
                                                    </td>
                                                    <td data-label="Market">
                                                        <span
                                                            className={`badge ${t.market === 1 ? 'bg--success' : 'bg--danger'}`}
                                                        >
                                                            {t.market === 1 ? 'BUY' : 'SELL'}
                                                        </span>
                                                    </td>
                                                    <td data-label="Amount">{t.amount}</td>
                                                    <td data-label="Stake Rate">{t.ratestake}</td>
                                                    <td data-label="End Rate">
                                                        {t.endrate ?? '-'}
                                                    </td>
                                                    <td data-label="Duration">{t.gotime}</td>
                                                    <td data-label="Result">
                                                        {t.status === 0 ? (
                                                            <span className="badge bg--warning">
                                                                Running
                                                            </span>
                                                        ) : t.winlose === 1 ? (
                                                            <span className="badge bg--success">
                                                                WIN
                                                            </span>
                                                        ) : (
                                                            <span className="badge bg--danger">
                                                                LOSE
                                                            </span>
                                                        )}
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
        </AdminLayout>
    );
}
