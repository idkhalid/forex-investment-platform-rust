import { Head, Link, usePage } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface DepositPreviewProps {
    deposit: {
        id: number;
        amount: string;
        charge: string;
        rate: string;
        final_amo: string;
        method_currency: string;
        method_code: number;
    };
    payable: string;
    gatewayName: string;
    gatewayImage: string | null;
    crypto: boolean;
}

export default function DepositPreview({
    deposit,
    payable,
    gatewayName,
    gatewayImage,
    crypto,
}: DepositPreviewProps) {
    const { general } = usePage<SharedProps>().props;
    const curText = general?.cur_text ?? 'IDR';
    const imgUrl =
        gatewayImage && gatewayImage.trim().length > 0
            ? `/assets/images/gateway/${gatewayImage}`
            : '/assets/images/default.png';

    return (
        <UserLayout>
            <Head title="Payment Preview" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Payment Preview" />

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 d-block mx-auto layout-spacing">
                    <div
                        className="widget widget-account-invoice-three"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="widget-heading">
                            <div className="wallet-usr-info">
                                <img
                                    src={imgUrl}
                                    alt={gatewayName}
                                    className="rounded-circle"
                                    style={{ width: '30%', display: 'block', margin: 'auto' }}
                                />
                            </div>
                            <div className="wallet-balance">
                                <p className="d-block mx-auto text-center">{gatewayName}</p>
                            </div>
                        </div>

                        <div className="widget-amount">
                            <div className="w-a-info funds-received d-block mx-auto mt-4">
                                <span className="d-block mx-auto text-center">Payment Review</span>
                            </div>
                        </div>

                        <div className="widget-content">
                            <div className="invoice-list">
                                <div className="inv-detail">
                                    <div className="info-detail-1 d-flex justify-content-between">
                                        <p>Amount</p>
                                        <p>
                                            <span className="w-currency">{curText}</span>{' '}
                                            <span className="bill-amount">
                                                {Number(deposit.amount)}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="info-detail-2 d-flex justify-content-between">
                                        <p>Charge</p>
                                        <p>
                                            <span className="w-currency">{curText}</span>{' '}
                                            <span className="bill-amount">
                                                {Number(deposit.charge)}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="info-detail-2 d-flex justify-content-between">
                                        <p>Payable</p>
                                        <p>
                                            <span className="w-currency">{curText}</span>{' '}
                                            <span className="bill-amount">{Number(payable)}</span>
                                        </p>
                                    </div>
                                    <div className="info-detail-2 d-flex justify-content-between">
                                        <p>Conversion Rate</p>
                                        <p>
                                            <span className="bill-amount">
                                                1 {curText} = {Number(deposit.rate)}{' '}
                                                {deposit.method_currency}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="info-detail-2 d-flex justify-content-between">
                                        <p>In {deposit.method_currency}</p>
                                        <p>
                                            <span className="bill-amount">
                                                {Number(deposit.final_amo)}
                                            </span>
                                        </p>
                                    </div>
                                    {crypto && (
                                        <div className="info-detail-2">
                                            <p>
                                                Conversion with <b>{deposit.method_currency}</b> and
                                                final value will Show on next step
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="inv-action text-center">
                                    <Link
                                        href="/user/deposit/manual"
                                        className="btn btn-primary"
                                        style={{
                                            width: '150px',
                                            padding: '10px',
                                            marginTop: '10px',
                                        }}
                                    >
                                        Confirm
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
