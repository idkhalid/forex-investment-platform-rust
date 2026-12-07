import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface DashboardProps {
    curSym?: string;
    activePackage?: string;
    referralEarnings?: string;
    totalInvest?: string;
    totalDeposit?: string;
    totalWithdraw?: string;
}

function formatMoney(sym: string | undefined, val: string | undefined) {
    const num = Number(val || 0);
    return `${sym ?? 'Rp'}${num.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export default function Dashboard({
    curSym = 'Rp',
    activePackage = 'No Package',
    referralEarnings = '0',
    totalInvest = '0',
    totalDeposit = '0',
    totalWithdraw = '0',
}: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const [copied, setCopied] = useState(false);

    const referralUrl =
        typeof window !== 'undefined'
            ? `${window.location.origin}/register/${user?.username ?? ''}`
            : `/register/${user?.username ?? ''}`;

    const copyReferral = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(referralUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <UserLayout>
            <Head title="Dashboard" />

            <div className="row layout-top-spacing">
                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    <div className="widget widget-chart-one cork-card">
                        <div className="widget-heading">
                            <h5>Referral Link</h5>
                        </div>
                        <div className="widget-content" style={{ display: 'block', margin: 'auto' }}>
                            <div className="row">
                                <div className="col-md-11 col-9">
                                    <input
                                        id="referralURL"
                                        type="text"
                                        className="form-control"
                                        value={referralUrl}
                                        readOnly
                                    />
                                </div>
                                <div className="col-md-1 col-3">
                                    <input
                                        type="button"
                                        id="copyBoard"
                                        onClick={copyReferral}
                                        className="btn btn-primary"
                                        style={{ marginLeft: '-30px', height: '45px' }}
                                        value={copied ? 'Copied' : 'Copy'}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">{activePackage}</span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Your Active Package
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-file-alt" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, referralEarnings)}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Referral Earnings
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-users" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, user?.deposit_wallet ?? '0')}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Deposit Wallet Balance
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, user?.interest_wallet ?? '0')}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Interest Wallet Balance
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, totalInvest)}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Total Invest
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, totalDeposit)}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Total Deposit
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {formatMoney(curSym, totalWithdraw)}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Total Withdraw
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
