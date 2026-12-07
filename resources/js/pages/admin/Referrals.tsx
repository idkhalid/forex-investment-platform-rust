import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface ReferralRow {
    id: number;
    commission_type: string;
    level: number;
    percent: string;
    status: boolean;
}

export default function AdminReferrals({
    referrals,
    depositCommission,
    investCommission,
    investReturnCommission,
}: {
    referrals: ReferralRow[];
    depositCommission: boolean;
    investCommission: boolean;
    investReturnCommission: boolean;
}) {
    const [levelCounts, setLevelCounts] = useState<Record<string, number>>({
        deposit: 3,
        invest: 3,
        interest: 3,
    });

    const cards = [
        {
            type: 'deposit',
            title: 'Deposit Commission',
            enabled: depositCommission,
        },
        {
            type: 'invest',
            title: 'Invest Commission',
            enabled: investCommission,
        },
        {
            type: 'interest',
            title: 'Interest Return Commission',
            enabled: investReturnCommission,
        },
    ];

    return (
        <AdminLayout title="Manage Referral">
            <Head title="Manage Referral" />
            <div className="row">
                {cards.map((card) => {
                    const rows = referrals.filter((r) => r.commission_type === card.type);
                    const count = levelCounts[card.type] ?? 3;
                    return (
                        <div key={card.type} className="col-md-4 mb-4">
                            <div className="card border--primary parent">
                                <div className="card-header bg--primary d-flex justify-content-between align-items-center">
                                    <h5 className="text-white mb-0">{card.title}</h5>
                                    <Form
                                        action={`/admin/referral/toggle/${card.type}`}
                                        method="post"
                                    >
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className={`btn btn-sm ${card.enabled ? 'btn--danger' : 'btn--success'}`}
                                            >
                                                {card.enabled ? 'Disable Now' : 'Enable Now'}
                                            </button>
                                        )}
                                    </Form>
                                </div>

                                <div className="card-body">
                                    <ul className="list-group list-group-flush mb-3">
                                        {rows.length === 0 ? (
                                            <li className="list-group-item text-muted text-center">
                                                No levels configured
                                            </li>
                                        ) : (
                                            rows.map((r) => (
                                                <li
                                                    key={r.id}
                                                    className="list-group-item d-flex justify-content-between font-weight-bold"
                                                >
                                                    <span>Level #{r.level}</span>
                                                    <span>{r.percent}%</span>
                                                </li>
                                            ))
                                        )}
                                    </ul>

                                    <div className="border-top pt-3">
                                        <label className="font-weight-bold small">
                                            Generate New Levels
                                        </label>
                                        <div className="input-group mb-3">
                                            <input
                                                type="number"
                                                min={1}
                                                max={15}
                                                value={count}
                                                onChange={(e) =>
                                                    setLevelCounts((prev) => ({
                                                        ...prev,
                                                        [card.type]: Math.max(
                                                            1,
                                                            Math.min(15, Number(e.target.value)),
                                                        ),
                                                    }))
                                                }
                                                className="form-control"
                                                placeholder="How many level"
                                            />
                                        </div>

                                        <Form action="/admin/referral" method="post">
                                            {({ processing }) => (
                                                <>
                                                    <input
                                                        type="hidden"
                                                        name="commission_type"
                                                        value={card.type}
                                                    />
                                                    {Array.from({ length: count }).map((_, idx) => {
                                                        const existing = rows.find(
                                                            (r) => r.level === idx + 1,
                                                        );
                                                        return (
                                                            <div
                                                                key={`${card.type}-${idx + 1}`}
                                                                className="input-group mb-2"
                                                            >
                                                                <div className="input-group-prepend">
                                                                    <span className="input-group-text">
                                                                        Level #{idx + 1}
                                                                    </span>
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    name="percents[]"
                                                                    defaultValue={
                                                                        existing?.percent ?? ''
                                                                    }
                                                                    placeholder="Commission %"
                                                                    className="form-control"
                                                                    required
                                                                />
                                                                <div className="input-group-append">
                                                                    <span className="input-group-text">
                                                                        %
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="btn btn--primary btn-block mt-2"
                                                    >
                                                        Submit
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </AdminLayout>
    );
}
