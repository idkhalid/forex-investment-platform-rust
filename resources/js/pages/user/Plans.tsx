import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface PlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    featured: boolean;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface PlansProps {
    plans: PlanItem[];
}

export default function Plans({ plans }: PlansProps) {
    const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);

    return (
        <UserLayout>
            <Head title="Investment Plans" />

            <div className="row layout-top-spacing">
                <div className="col-12 mb-3">
                    <h4 className="text-white">Investment Plans</h4>
                </div>

                {plans.map((plan) => {
                    const isFixed = Number(plan.fixed_amount) > 0;
                    return (
                        <div key={plan.id} className="col-lg-4 col-md-6 mb-4">
                            <div className="cork-card p-4 h-100 d-flex flex-column justify-content-between">
                                <div>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 className="text-white mb-0">{plan.name}</h5>
                                        {plan.featured && (
                                            <span className="badge badge-warning">Featured</span>
                                        )}
                                    </div>
                                    <h3 className="text-warning my-3">
                                        {plan.interest}
                                        {plan.interest_status ? '%' : ''}{' '}
                                        <small className="text-muted">/ {plan.times}h</small>
                                    </h3>
                                    <ul className="list-unstyled text-light small">
                                        <li className="mb-2">
                                            Range:{' '}
                                            {isFixed
                                                ? `${plan.fixed_amount} (Fixed)`
                                                : `${plan.minimum} - ${plan.maximum}`}
                                        </li>
                                        <li className="mb-2">
                                            Duration:{' '}
                                            {plan.lifetime_status
                                                ? 'Lifetime'
                                                : `${plan.repeat_time} Payouts`}
                                        </li>
                                        <li>
                                            Capital Back: {plan.capital_back_status ? 'Yes' : 'No'}
                                        </li>
                                    </ul>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedPlan(plan)}
                                    className="btn btn-warning btn-block mt-3 font-weight-bold"
                                >
                                    Invest Now
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedPlan && (
                <div
                    className="modal d-block"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                    role="dialog"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content cork-card p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="text-white mb-0">Invest in {selectedPlan.name}</h5>
                                <button
                                    type="button"
                                    onClick={() => setSelectedPlan(null)}
                                    className="btn btn-sm btn-secondary"
                                >
                                    Close
                                </button>
                            </div>
                            <Form
                                action="/user/plans"
                                method="post"
                                onSuccess={() => setSelectedPlan(null)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <input
                                            type="hidden"
                                            name="plan_id"
                                            value={selectedPlan.id}
                                        />
                                        <div className="form-group">
                                            <label className="text-light">Select Wallet</label>
                                            <select
                                                name="wallet_type"
                                                defaultValue="deposit_wallet"
                                                className="form-control"
                                            >
                                                <option value="deposit_wallet">
                                                    Deposit Wallet
                                                </option>
                                                <option value="interest_wallet">
                                                    Interest Wallet
                                                </option>
                                                <option value="balance_demo">Demo Balance</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="text-light">Amount</label>
                                            <input
                                                name="amount"
                                                type="text"
                                                defaultValue={
                                                    Number(selectedPlan.fixed_amount) > 0
                                                        ? selectedPlan.fixed_amount
                                                        : selectedPlan.minimum
                                                }
                                                readOnly={Number(selectedPlan.fixed_amount) > 0}
                                                className="form-control"
                                                required
                                            />
                                            {errors.amount && (
                                                <p className="text-danger small mt-1">
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-warning btn-block font-weight-bold"
                                        >
                                            {processing ? 'Processing...' : 'Confirm Investment'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}
        </UserLayout>
    );
}
