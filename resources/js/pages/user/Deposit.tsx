import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface GatewayCard {
    id: number;
    name: string;
    currency: string;
    symbol: string;
    method_code: number;
    min_amount: string;
    max_amount: string;
    percent_charge: string;
    fixed_charge: string;
    rate: string;
    image: string | null;
}

interface DepositProps {
    gateways: GatewayCard[];
    checkoutAmount: string | null;
    pageTitle: string;
}

export default function Deposit({ gateways, checkoutAmount, pageTitle }: DepositProps) {
    const { general } = usePage<SharedProps>().props;
    const curText = general?.cur_text ?? 'IDR';
    const [selectedGateway, setSelectedGateway] = useState<GatewayCard | null>(null);
    const [amount, setAmount] = useState(checkoutAmount ?? '');

    const openModal = (gw: GatewayCard) => {
        setSelectedGateway(gw);
        setAmount(checkoutAmount ?? '');
    };

    const cardBoxStyle = {
        background: '#1f1f1f',
        borderRadius: '5px',
        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
    };

    return (
        <UserLayout>
            <Head title={pageTitle} />
            <div className="row layout-top-spacing px-3">
                <UserBreadcrumb title={pageTitle} />
            </div>

            <div className="row layout-top-spacing">
                {gateways.map((data) => {
                    const imgUrl =
                        data.image && data.image.trim().length > 0
                            ? `/assets/images/gateway/${data.image}`
                            : '/assets/images/default.png';

                    return (
                        <div
                            key={data.id}
                            className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing"
                        >
                            <div
                                className="widget widget-account-invoice-three"
                                style={cardBoxStyle}
                            >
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
                                                objectFit: 'cover',
                                            }}
                                        />
                                    </div>
                                    <div className="wallet-balance">
                                        <p className="d-block mx-auto text-center">{data.name}</p>
                                    </div>
                                </div>

                                <div className="widget-amount">
                                    <div
                                        className="w-a-info funds-received"
                                        style={cardBoxStyle}
                                    >
                                        <span className="d-block mx-auto text-center">Limit</span>
                                        <p style={{ fontSize: '13px' }}>
                                            {Number(data.min_amount)} - {Number(data.max_amount)}{' '}
                                            {curText}
                                        </p>
                                    </div>

                                    <div className="w-a-info funds-spent" style={cardBoxStyle}>
                                        <span className="d-block mx-auto text-center">Charge</span>
                                        <p style={{ fontSize: '13px' }}>
                                            {Number(data.fixed_charge)} {curText} +{' '}
                                            {Number(data.percent_charge)}%
                                        </p>
                                    </div>
                                </div>

                                <div className="widget-content">
                                    <div className="invoice-list">
                                        <div className="inv-action">
                                            <button
                                                type="button"
                                                onClick={() => openModal(data)}
                                                className="btn btn-primary deposit"
                                                style={{
                                                    width: '150px',
                                                    padding: '10px',
                                                    marginTop: '20px',
                                                }}
                                            >
                                                {checkoutAmount ? 'Pay Now' : 'Deposit'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedGateway && (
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
                                    Payment By {selectedGateway.name}
                                </h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setSelectedGateway(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form action="/user/deposit/insert" method="post">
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
                                                        name="currency"
                                                        value={selectedGateway.currency}
                                                    />
                                                    <input
                                                        type="hidden"
                                                        name="method_code"
                                                        value={selectedGateway.method_code}
                                                    />
                                                    <div className="form-group">
                                                        <label>Enter Amount:</label>
                                                        <div className="input-group">
                                                            <input
                                                                id="amount"
                                                                type="text"
                                                                className="form-control"
                                                                name="amount"
                                                                placeholder="0.00"
                                                                value={amount}
                                                                readOnly={Boolean(checkoutAmount)}
                                                                onChange={(e) =>
                                                                    setAmount(
                                                                        e.target.value.replace(
                                                                            /[^\d.]/g,
                                                                            '',
                                                                        ),
                                                                    )
                                                                }
                                                                required
                                                                autoComplete="off"
                                                            />
                                                            <div className="input-group-prepend">
                                                                <span className="input-group-text currency-addon">
                                                                    {curText}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                onClick={() => setSelectedGateway(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                {processing ? 'Processing...' : 'Next'}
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
