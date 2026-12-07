import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps, UserRekening } from '../../types';

interface WithdrawMethodItem {
    id: number;
    name: string;
    image: string | null;
    min_limit: string;
    max_limit: string;
    fixed_charge: string;
    percent_charge: string;
    rate: string;
    currency: string;
    delay: string | null;
    description: string | null;
}

interface WithdrawProps {
    methods: WithdrawMethodItem[];
    rekening: UserRekening | null;
}

function maskAccountNumber(num: string): string {
    if (num.length <= 6) return num;
    return `${num.slice(0, 4)}****${num.slice(-4)}`;
}

export default function Withdraw({ methods, rekening }: WithdrawProps) {
    const { auth, general } = usePage<SharedProps>().props;
    const user = auth.user;
    const curText = general?.cur_text ?? 'IDR';
    const curSym = general?.cur_sym ?? 'Rp';

    const [selectedMethod, setSelectedMethod] = useState<WithdrawMethodItem | null>(null);
    const [quickAmount, setQuickAmount] = useState('');
    const [modalAmount, setModalAmount] = useState('');

    const demoBalanceNum = Number(user?.balance_demo ?? 0);
    const formattedDemoBalance = demoBalanceNum.toLocaleString('en-US', {
        maximumFractionDigits: 0,
    });

    const hasRekening = Boolean(
        rekening && (rekening.type || rekening.number || rekening.name),
    );

    return (
        <UserLayout>
            <Head title="Withdraw Money" />
            <div className="row layout-top-spacing px-3">
                <UserBreadcrumb title="Withdraw Money" />

                <div
                    className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 mt-3 p-0 layout-spacing"
                    style={{
                        background: '#1f1f1f',
                        borderRadius: '5px',
                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                    }}
                >
                    <div className="head pt-4 px-3">
                        <h5>Withdrawal</h5>
                    </div>
                    <hr style={{ border: 'none', borderBottom: '1px solid #4e4e4e' }} />

                    {!hasRekening && (
                        <div className="alert alert-danger mx-3" role="alert">
                            To make a withdrawal, you must first fill in your bank account details.{' '}
                            <Link
                                className="text-warning font-weight-bold d-block mt-1"
                                href="/user/profile-setting"
                            >
                                Click Here
                            </Link>
                        </div>
                    )}

                    <div className="formWD px-3">
                        <Form action="/user/withdraw" method="post">
                            {({ errors, processing }) => (
                                <div className="row mt-3">
                                    {Object.keys(errors).length > 0 && (
                                        <div className="col-12">
                                            <div className="alert alert-danger">
                                                {Object.values(errors)[0]}
                                            </div>
                                        </div>
                                    )}

                                    <div className="col-12">
                                        <label>Available Balance</label>
                                        <div className="input-group mt-2 mb-4">
                                            <div className="input-group-prepend">
                                                <span
                                                    className="input-group-text"
                                                    style={{ background: 'none' }}
                                                >
                                                    {curText}
                                                </span>
                                            </div>
                                            <input
                                                type="text"
                                                className="form-control"
                                                style={{
                                                    background:
                                                        demoBalanceNum === 0
                                                            ? '#9e0303'
                                                            : '#039e54',
                                                }}
                                                value={`${curSym} ${formattedDemoBalance} `}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <label>Withdrawal Currency</label>
                                        <select
                                            name="currency"
                                            className="form-control"
                                            defaultValue="USDT"
                                        >
                                            <option value="USDT">USDT</option>
                                        </select>
                                    </div>

                                    <div className="col-12 mt-4">
                                        <label>Withdrawal To</label>
                                        <select
                                            name="method_code"
                                            className="form-control"
                                            defaultValue={hasRekening ? rekening?.type : ''}
                                            required
                                        >
                                            <option disabled value="">
                                                Bank : DANA
                                            </option>
                                            {hasRekening && rekening && (
                                                <option value={rekening.type}>
                                                    USDT : {rekening.type} -{' '}
                                                    {maskAccountNumber(rekening.number)} A/N{' '}
                                                    {rekening.name}
                                                </option>
                                            )}
                                        </select>
                                    </div>

                                    <div className="col-12 mt-4">
                                        <label>Amount Withdrawal</label>
                                        <div className="input-group mt-2 mb-4">
                                            <div className="input-group-prepend">
                                                <span
                                                    className="input-group-text"
                                                    style={{ background: 'none' }}
                                                >
                                                    {curText}
                                                </span>
                                            </div>
                                            <input
                                                type="text"
                                                name="amount"
                                                value={quickAmount}
                                                onChange={(e) =>
                                                    setQuickAmount(
                                                        e.target.value.replace(/[^\d.]/g, ''),
                                                    )
                                                }
                                                className="form-control"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="col-12 mt-2 mb-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={!hasRekening || processing}
                                        >
                                            {processing ? 'Submitting...' : 'Submit'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Form>
                    </div>
                </div>

                {methods.map((data) => {
                    const imgUrl =
                        data.image && data.image.trim().length > 0
                            ? `/assets/images/withdraw/method/${data.image}`
                            : '/assets/images/default.png';

                    return (
                        <div
                            key={data.id}
                            className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 mt-3 layout-spacing"
                        >
                            <div
                                className="p-3 h-100"
                                style={{
                                    background: '#1f1f1f',
                                    borderRadius: '5px',
                                    boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                }}
                            >
                                <h4>Withdrawal</h4>
                                <div className="widget widget-account-invoice-three">
                                    <div className="widget-heading">
                                        <div className="wallet-usr-info">
                                            <img
                                                src={imgUrl}
                                                alt={data.name}
                                                className="rounded-circle"
                                                style={{
                                                    width: '30%',
                                                    display: 'block',
                                                    margin: 'auto',
                                                }}
                                            />
                                        </div>
                                        <div className="wallet-balance">
                                            <p className="d-block mx-auto text-center">
                                                {data.name}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="widget-amount">
                                        <div className="w-a-info funds-received">
                                            <span className="d-block mx-auto text-center">
                                                Limit
                                            </span>
                                            <p style={{ fontSize: '12px' }}>
                                                {Number(data.min_limit)} - {Number(data.max_limit)}{' '}
                                                {curText}
                                            </p>
                                        </div>

                                        <div className="w-a-info funds-spent">
                                            <span className="d-block mx-auto text-center">
                                                Charge
                                            </span>
                                            <p style={{ fontSize: '12px' }}>
                                                {Number(data.fixed_charge)} {curText} +{' '}
                                                {Number(data.percent_charge)}%
                                            </p>
                                        </div>
                                    </div>

                                    <div className="widget-content">
                                        <div className="invoice-list">
                                            <div className="inv-action text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedMethod(data);
                                                        setModalAmount('');
                                                    }}
                                                    className="btn btn-primary deposit"
                                                    style={{
                                                        width: '150px',
                                                        padding: '10px',
                                                        marginTop: '20px',
                                                    }}
                                                >
                                                    Withdraw Now
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedMethod && (
                <div
                    className="modal fade show d-block"
                    tabIndex={-1}
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title method-name">
                                    Withdraw Via {selectedMethod.name}
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setSelectedMethod(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form action="/user/withdraw" method="post">
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            {Object.keys(errors).length > 0 && (
                                                <div className="alert alert-danger">
                                                    {Object.values(errors)[0]}
                                                </div>
                                            )}
                                            <div className="row">
                                                <div className="col-md-12">
                                                    <input
                                                        type="hidden"
                                                        name="mode"
                                                        value="method"
                                                    />
                                                    <input
                                                        type="hidden"
                                                        name="method_code"
                                                        value={selectedMethod.id}
                                                    />
                                                    <div className="form-group">
                                                        <label>Enter Amount</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="amount"
                                                            value={modalAmount}
                                                            onChange={(e) =>
                                                                setModalAmount(
                                                                    e.target.value.replace(
                                                                        /[^\d.]/g,
                                                                        '',
                                                                    ),
                                                                )
                                                            }
                                                            placeholder="0.00"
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
                                                onClick={() => setSelectedMethod(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                {processing ? 'Processing...' : 'Confirm'}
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
