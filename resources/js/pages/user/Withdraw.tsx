import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface WithdrawMethodItem {
    id: number;
    name: string;
    min_limit: string;
    max_limit: string;
    delay: string | null;
    currency: string;
}

export default function Withdraw({ methods }: { methods: WithdrawMethodItem[] }) {
    const [selectedId, setSelectedId] = useState<number>(methods[0]?.id ?? 0);
    const selected = methods.find((m) => m.id === selectedId) ?? methods[0];

    return (
        <UserLayout>
            <Head title="Withdraw" />
            <div className="d-flex justify-content-between align-items-center mb-3 mt-2">
                <h4 className="text-white mb-0">Withdraw Funds</h4>
                <Link href="/user/withdraw/history" className="btn btn-outline-warning btn-sm">
                    Withdraw History
                </Link>
            </div>
            <div className="row">
                <div className="col-lg-4 mb-3">
                    {methods.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedId(m.id)}
                            className={`cork-card p-3 mb-2 w-100 text-left ${
                                m.id === selected?.id ? 'border border-warning' : ''
                            }`}
                        >
                            <div className="text-white font-weight-bold">{m.name}</div>
                            <div className="small text-muted">
                                Limit: {m.min_limit} - {m.max_limit} {m.currency}
                            </div>
                        </button>
                    ))}
                </div>
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        {selected ? (
                            <Form action="/user/withdraw" method="post">
                                {({ errors, processing }) => (
                                    <>
                                        <input type="hidden" name="method_id" value={selected.id} />
                                        <div className="form-group">
                                            <label className="text-light">
                                                Amount ({selected.currency})
                                            </label>
                                            <input
                                                name="amount"
                                                type="text"
                                                defaultValue={selected.min_limit}
                                                className="form-control"
                                                required
                                            />
                                            {errors.amount && (
                                                <p className="text-danger small mt-1">
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>
                                        <div className="form-group">
                                            <label className="text-light">
                                                Account / Wallet Address
                                            </label>
                                            <textarea
                                                name="withdraw_information"
                                                rows={3}
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-warning btn-block font-weight-bold"
                                        >
                                            {processing ? 'Submitting...' : 'Request Withdrawal'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        ) : (
                            <p className="text-muted mb-0">No withdrawal methods available.</p>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
