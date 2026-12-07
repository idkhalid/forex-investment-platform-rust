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
    capital_status: boolean;
    trx: string | null;
    plan?: {
        name: string;
    } | null;
}

interface InterestLogProps {
    invests: InvestItem[];
}

export default function InterestLog({ invests }: InterestLogProps) {
    return (
        <UserLayout>
            <Head title="Interest Log" />
            <h1 className="mb-6 text-2xl font-bold">Investment &amp; Interest Log</h1>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                {invests.length === 0 ? (
                    <p className="text-sm text-slate-400">You have not purchased any plan yet.</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="py-2">Plan</th>
                                <th className="py-2">Amount</th>
                                <th className="py-2">Interest</th>
                                <th className="py-2">Progress</th>
                                <th className="py-2">Status</th>
                                <th className="py-2">Next Payout</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                            {invests.map((inv) => (
                                <tr key={inv.id}>
                                    <td className="py-3 font-medium text-white">
                                        {inv.plan?.name ?? 'Plan'}
                                    </td>
                                    <td className="py-3 text-slate-300">{inv.amount}</td>
                                    <td className="py-3 text-amber-400">
                                        {inv.interest} / {inv.time_name}
                                    </td>
                                    <td className="py-3 text-slate-300">
                                        {inv.return_rec_time} /{' '}
                                        {inv.period === -1 ? 'Lifetime' : inv.period}
                                    </td>
                                    <td className="py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                inv.status
                                                    ? 'bg-emerald-500/20 text-emerald-300'
                                                    : 'bg-slate-700 text-slate-300'
                                            }`}
                                        >
                                            {inv.status ? 'Running' : 'Completed'}
                                        </span>
                                    </td>
                                    <td className="py-3 text-xs text-slate-400">{inv.next_time}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </UserLayout>
    );
}
