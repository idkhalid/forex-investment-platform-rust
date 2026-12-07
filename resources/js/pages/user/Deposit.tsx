import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface GatewayCurrencyItem {
    id: number;
    name: string | null;
    currency: string;
    min_amount: string;
    max_amount: string;
    percent_charge: string;
    fixed_charge: string;
}

export default function Deposit({ gateways }: { gateways: GatewayCurrencyItem[] }) {
    const [selectedId, setSelectedId] = useState<number>(gateways[0]?.id ?? 0);
    const selected = gateways.find((g) => g.id === selectedId) ?? gateways[0];

    return (
        <UserLayout>
            <Head title="Deposit" />
            <div className="d-flex justify-content-between align-items-center mb-3 mt-2">
                <h4 className="text-white mb-0">Deposit Funds</h4>
                <Link href="/user/deposit/history" className="btn btn-outline-warning btn-sm">
                    Deposit History
                </Link>
            </div>
            <div className="row">
                <div className="col-lg-4 mb-3">
                    {gateways.map((gw) => (
                        <button
                            key={gw.id}
                            type="button"
                            onClick={() => setSelectedId(gw.id)}
                            className={`cork-card p-3 mb-2 w-100 text-left ${
                                gw.id === selected?.id ? 'border border-warning' : ''
                            }`}
                        >
                            <div className="text-white font-weight-bold">
                                {gw.name ?? gw.currency}
                            </div>
                            <div className="small text-muted">
                                Limit: {gw.min_amount} - {gw.max_amount} {gw.currency}
                            </div>
                        </button>
                    ))}
                </div>
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        {selected ? (
                            <Form action="/user/deposit" method="post">
                                {({ errors, processing }) => (
                                    <>
                                        <input
                                            type="hidden"
                                            name="gateway_currency_id"
                                            value={selected.id}
                                        />
                                        <div className="form-group">
                                            <label className="text-light">
                                                Amount ({selected.currency})
                                            </label>
                                            <input
                                                name="amount"
                                                type="text"
                                                defaultValue={selected.min_amount}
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
                                                Payment Proof / Reference
                                            </label>
                                            <textarea
                                                name="detail"
                                                rows={3}
                                                className="form-control"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-warning btn-block font-weight-bold"
                                        >
                                            {processing ? 'Submitting...' : 'Submit Deposit'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        ) : (
                            <p className="text-muted mb-0">No gateways available.</p>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
