import { Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface ReferredUser {
    id: number;
    username: string;
    email: string;
    created_at: string;
}

interface CommissionItem {
    id: number;
    level: number;
    commission_amount: string;
    percent: string;
    title: string | null;
    trx: string | null;
}

interface ReferralsProps {
    referralCode: string;
    referredUsers: ReferredUser[];
    commissions: CommissionItem[];
}

export default function Referrals({
    referralCode,
    referredUsers,
    commissions,
}: ReferralsProps) {
    const invitePath = `/register/${referralCode}`;

    return (
        <UserLayout>
            <Head title="Referrals" />
            <h1 className="mb-6 text-2xl font-bold">Referrals &amp; Commissions</h1>

            <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm text-slate-400">Your Referral Link</p>
                <p className="mt-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-amber-400">
                    {invitePath}
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                    <h2 className="mb-4 text-lg font-semibold">Referred Users</h2>
                    {referredUsers.length === 0 ? (
                        <p className="text-sm text-slate-400">No referred users yet.</p>
                    ) : (
                        <ul className="divide-y divide-slate-800/60 text-sm">
                            {referredUsers.map((u) => (
                                <li key={u.id} className="flex justify-between py-2.5">
                                    <span className="font-medium text-white">@{u.username}</span>
                                    <span className="text-slate-400">{u.email}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                    <h2 className="mb-4 text-lg font-semibold">Commission Logs</h2>
                    {commissions.length === 0 ? (
                        <p className="text-sm text-slate-400">No commissions earned yet.</p>
                    ) : (
                        <ul className="divide-y divide-slate-800/60 text-sm">
                            {commissions.map((c) => (
                                <li key={c.id} className="flex justify-between py-2.5">
                                    <div>
                                        <p className="text-slate-200">{c.title}</p>
                                        <p className="text-xs text-slate-500">
                                            Level {c.level} ({c.percent}%)
                                        </p>
                                    </div>
                                    <span className="font-semibold text-emerald-400">
                                        +{c.commission_amount}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </UserLayout>
    );
}
