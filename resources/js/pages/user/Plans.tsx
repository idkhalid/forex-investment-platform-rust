import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface PlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    time_name: string;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface PlansProps {
    plans: PlanItem[];
    curSym: string;
    curText: string;
}

function fmtNum(v: string | number): string {
    const n = Number(v);
    if (Number.isNaN(n)) return String(v);
    return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export default function Plans({ plans, curSym, curText }: PlansProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
    const [investAmount, setInvestAmount] = useState('');

    const openInvestModal = (plan: PlanItem) => {
        setSelectedPlan(plan);
        if (Number(plan.fixed_amount) > 0) {
            setInvestAmount(String(Number(plan.fixed_amount)));
        } else {
            setInvestAmount('');
        }
    };

    return (
        <UserLayout>
            <Head title="Investment Plan" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Investment Plan" />

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing mb-3">
                    <Link href="/user/interest/log" className="btn btn-primary">
                        My Investment
                    </Link>
                </div>

                {plans.map((plan) => {
                    const isFixed = Number(plan.fixed_amount) > 0;
                    const totalReturn = Number(plan.interest) * plan.repeat_time;

                    return (
                        <div
                            key={plan.id}
                            className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing"
                        >
                            <div className="widget widget-account-invoice-two">
                                <div className="widget-content">
                                    <div className="account-box">
                                        <div className="info">
                                            <div className="inv-title">
                                                <h4>{plan.name}</h4>
                                                <span className="text-white">
                                                    <ul className="nav flex-column ml-1">
                                                        <li className="nav-item">
                                                            Return {Number(plan.interest)}
                                                            {plan.interest_status ? '%' : ` ${curText}`}
                                                        </li>
                                                        <li className="nav-item">
                                                            Every {plan.time_name}
                                                        </li>
                                                        <li className="nav-item">
                                                            For{' '}
                                                            {!plan.lifetime_status
                                                                ? `${plan.repeat_time} ${plan.time_name}`
                                                                : 'Lifetime'}
                                                        </li>
                                                        <li className="nav-item">
                                                            {!plan.lifetime_status ? (
                                                                <>
                                                                    Total {totalReturn}
                                                                    {plan.interest_status
                                                                        ? '%'
                                                                        : ` ${curText}`}
                                                                    {plan.capital_back_status && (
                                                                        <>
                                                                            {' '}
                                                                            +{' '}
                                                                            <span className="badge badge-success">
                                                                                Capital
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </>
                                                            ) : (
                                                                'Lifetime Earning'
                                                            )}
                                                        </li>
                                                    </ul>
                                                </span>
                                            </div>
                                            <div className="inv-balance-info">
                                                <p className="inv-balance">
                                                    {!isFixed
                                                        ? `${curSym}${fmtNum(plan.minimum)} - ${curSym}${fmtNum(plan.maximum)}`
                                                        : `${curSym}${fmtNum(plan.fixed_amount)}`}
                                                </p>
                                            </div>
                                        </div>
                                        <div
                                            className="acc-action"
                                            style={{ marginTop: '-115px', float: 'right' }}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => openInvestModal(plan)}
                                                className="btn btn-primary p-2"
                                            >
                                                Invest Now
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedPlan && (
                <div
                    className="modal fade show d-block"
                    tabIndex={-1}
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Confirm to invest on{' '}
                                    <span className="planName">{selectedPlan.name}</span>
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setSelectedPlan(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form action="/user/plans" method="post">
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            {Object.keys(errors).length > 0 && (
                                                <div className="alert alert-danger">
                                                    {Object.values(errors)[0]}
                                                </div>
                                            )}
                                            <div className="row">
                                                <div
                                                    className="col-md-12 text-white"
                                                    style={{ fontSize: '15px' }}
                                                >
                                                    <p className="mb-1">
                                                        Invest:{' '}
                                                        {Number(selectedPlan.fixed_amount) === 0
                                                            ? `${curSym}${fmtNum(selectedPlan.minimum)} - ${curSym}${fmtNum(selectedPlan.maximum)}`
                                                            : `${curSym}${fmtNum(selectedPlan.fixed_amount)}`}
                                                    </p>
                                                    <p className="mb-1">
                                                        <strong>
                                                            Interest: {Number(selectedPlan.interest)}
                                                            {selectedPlan.interest_status
                                                                ? ' %'
                                                                : ` ${curText}`}
                                                        </strong>
                                                    </p>
                                                    <p className="mb-0">
                                                        <strong>
                                                            Per {selectedPlan.times} Hours ,{' '}
                                                            {!selectedPlan.lifetime_status
                                                                ? `${selectedPlan.repeat_time} Times`
                                                                : 'Lifetime'}
                                                        </strong>
                                                    </p>
                                                </div>
                                            </div>
                                            <hr style={{ borderColor: '#454041' }} />
                                            <div className="row">
                                                <div className="col-md-12">
                                                    <input
                                                        type="hidden"
                                                        name="plan_id"
                                                        value={selectedPlan.id}
                                                    />
                                                    <div className="form-group">
                                                        <label>Select wallet</label>
                                                        <select
                                                            className="form-control"
                                                            name="wallet_type"
                                                            defaultValue="balance_demo"
                                                            required
                                                        >
                                                            <option value="balance_demo">
                                                                Deposit Wallet - {curSym}
                                                                {fmtNum(user?.balance_demo ?? 0)}
                                                            </option>
                                                            {Number(user?.deposit_wallet ?? 0) >
                                                                0 && (
                                                                <option value="deposit_wallet">
                                                                    Main Deposit Wallet - {curSym}
                                                                    {fmtNum(
                                                                        user?.deposit_wallet ?? 0,
                                                                    )}
                                                                </option>
                                                            )}
                                                            <option value="interest_wallet">
                                                                Interest Wallet - {curSym}
                                                                {fmtNum(user?.interest_wallet ?? 0)}
                                                            </option>
                                                            <option value="checkout">
                                                                Checkout
                                                            </option>
                                                        </select>
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Invest Amount</label>
                                                        <input
                                                            className="form-control"
                                                            name="amount"
                                                            value={investAmount}
                                                            readOnly={
                                                                Number(selectedPlan.fixed_amount) >
                                                                0
                                                            }
                                                            onChange={(e) =>
                                                                setInvestAmount(
                                                                    e.target.value.replace(
                                                                        /[^\d.]/g,
                                                                        '',
                                                                    ),
                                                                )
                                                            }
                                                            autoComplete="off"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                onClick={() => setSelectedPlan(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                {processing ? 'Submitting...' : 'Submit'}
                                            </button>
                                        </div>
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
