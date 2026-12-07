import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface TransferBalanceProps {
    enabled: boolean;
    fixedCharge: string;
    percentCharge: string;
    curText: string;
}

export default function TransferBalance({
    enabled,
    fixedCharge,
    percentCharge,
    curText,
}: TransferBalanceProps) {
    const [amount, setAmount] = useState('');

    const amo = parseFloat(amount);
    const f = parseFloat(fixedCharge) || 0;
    const p = parseFloat(percentCharge) || 0;
    const calculation =
        !Number.isNaN(amo) && amo > 0 ? (amo + f + (amo * p) / 100).toFixed(2) : '0';

    return (
        <UserLayout>
            <Head title="Transfer Balance" />
            <div className="row layout-top-spacing px-3" id="cancel-row">
                <UserBreadcrumb title="Transfer Balance" />

                <div
                    className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 mt-3 p-0 layout-spacing"
                    style={{
                        background: '#1f1f1f',
                        borderRadius: '5px',
                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                    }}
                >
                    <div className="head pt-4 px-3">
                        <h5>Transfer Balance</h5>
                    </div>
                    <hr style={{ border: 'none', borderBottom: '1px solid #4e4e4e' }} />

                    {!enabled ? (
                        <div className="alert alert-danger mx-3 mb-3">
                            User Balance Transfer Currently Disabled
                        </div>
                    ) : (
                        <Form
                            action="/user/transfer-balance"
                            method="post"
                            className="section px-3 pb-3"
                        >
                            {({ errors, processing }) => (
                                <div className="info">
                                    {Object.keys(errors).length > 0 && (
                                        <div className="alert alert-danger">
                                            {Object.values(errors)[0]}
                                        </div>
                                    )}
                                    <div className="row">
                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label>Wallet</label>
                                                <select
                                                    className="form-control"
                                                    name="wallet"
                                                    defaultValue="1"
                                                    required
                                                >
                                                    <option value="1">Deposit Wallet</option>
                                                    <option value="2">Interest Wallet</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label>Username</label>
                                                <input
                                                    type="text"
                                                    name="username"
                                                    className="form-control mb-3"
                                                    placeholder="Username"
                                                    autoComplete="off"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label>
                                                    Amount{' '}
                                                    <small className="text-success">
                                                        ( Charge: {Number(fixedCharge)} {curText} +{' '}
                                                        {Number(percentCharge)}% )
                                                    </small>
                                                </label>
                                                <div className="input-group">
                                                    <input
                                                        type="text"
                                                        name="amount"
                                                        value={amount}
                                                        onChange={(e) =>
                                                            setAmount(
                                                                e.target.value.replace(
                                                                    /[^\d.]/g,
                                                                    '',
                                                                ),
                                                            )
                                                        }
                                                        className="form-control"
                                                        placeholder="0"
                                                        required
                                                    />
                                                    <div className="input-group-append">
                                                        <span
                                                            className="input-group-text"
                                                            style={{ background: 'transparent' }}
                                                        >
                                                            {curText}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-sm-6 col-12">
                                            <div className="form-group">
                                                <label>Amount Will Cut From Your Account</label>
                                                <div className="input-group">
                                                    <input
                                                        type="text"
                                                        value={calculation}
                                                        className="form-control calculation"
                                                        placeholder="0"
                                                        readOnly
                                                    />
                                                    <div className="input-group-append">
                                                        <span
                                                            className="input-group-text"
                                                            style={{ background: 'transparent' }}
                                                        >
                                                            {curText}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="form-group mt-3 mb-0">
                                        <button
                                            className="btn btn-primary w-100 d-block mx-auto"
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing ? 'Transferring...' : 'Transfer'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Form>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
