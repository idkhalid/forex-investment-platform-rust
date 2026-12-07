import { Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface InvestItem {
    id: number;
    amount: string;
    interest: string;
    period: number;
    time_name: string;
    return_rec_time: number;
    next_time: string;
    status: boolean;
    plan?: { name: string } | null;
}

export default function InterestLog({ invests }: { invests: InvestItem[] }) {
    return (
        <UserLayout>
            <Head title="Interest Log" />
            <div className="cork-card p-4 mt-3">
                <h5 className="text-white mb-3">Investment &amp; Interest Log</h5>
                {invests.length === 0 ? (
                    <p className="text-muted mb-0">No investments yet.</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>Plan</th>
                                    <th>Amount</th>
                                    <th>Interest</th>
                                    <th>Progress</th>
                                    <th>Status</th>
                                    <th>Next Payout</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invests.map((inv) => (
                                    <tr key={inv.id}>
                                        <td>{inv.plan?.name ?? 'Plan'}</td>
                                        <td>{inv.amount}</td>
                                        <td className="text-warning">
                                            {inv.interest} / {inv.time_name}
                                        </td>
                                        <td>
                                            {inv.return_rec_time} /{' '}
                                            {inv.period === -1 ? 'Lifetime' : inv.period}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${
                                                    inv.status ? 'badge-success' : 'badge-secondary'
                                                }`}
                                            >
                                                {inv.status ? 'Running' : 'Completed'}
                                            </span>
                                        </td>
                                        <td className="small">{inv.next_time}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </UserLayout>
    );
}
