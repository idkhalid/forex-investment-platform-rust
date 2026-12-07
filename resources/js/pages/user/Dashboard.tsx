import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface DashboardProps {
    curSym: string;
    activePackage: string;
    referralEarnings: string;
    totalInvest: string;
    totalDeposit: string;
    totalWithdraw: string;
}

function fmtAmount(val: string | number | undefined): string {
    const n = Number(val ?? 0);
    if (Number.isNaN(n)) return '0';
    return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export default function Dashboard({
    curSym,
    activePackage,
    referralEarnings,
    totalInvest,
    totalDeposit,
    totalWithdraw,
}: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const [copied, setCopied] = useState(false);

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const referralUrl = `${origin}/register/${user?.username ?? ''}`;

    const handleCopy = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(referralUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const cardStyle = {
        background: '#1f1f1f',
        borderRadius: '5px',
        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
    };

    return (
        <UserLayout>
            <Head title="Dashboard" />
            <div className="row layout-top-spacing px-3">
                <UserBreadcrumb title="Dashboard" />
            </div>

            <div className="row layout-top-spacing">
                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    <div className="widget widget-chart-one" style={cardStyle}>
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
                                    <button
                                        type="button"
                                        id="copyBoard"
                                        onClick={handleCopy}
                                        className="btn btn-primary"
                                        style={{ marginLeft: '-30px', height: '45px' }}
                                    >
                                        {copied ? 'Copied' : 'Copy'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two" style={cardStyle}>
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
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="feather feather-file-text"
                                    >
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="16" y1="13" x2="8" y2="13" />
                                        <line x1="16" y1="17" x2="8" y2="17" />
                                        <polyline points="10 9 9 9 8 9" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two" style={cardStyle}>
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value">
                                        {curSym}
                                        {fmtAmount(referralEarnings)}
                                    </span>
                                    <span
                                        className="w-numeric-title"
                                        style={{ display: 'block', marginTop: '30px' }}
                                    >
                                        Referral Earnings
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="feather feather-users"
                                    >
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {[
                    {
                        label: 'Deposit Wallet Balance',
                        value: `${curSym}${fmtAmount(user?.deposit_wallet)}`,
                    },
                    {
                        label: 'Interest Wallet Balance',
                        value: `${curSym}${fmtAmount(user?.interest_wallet)}`,
                    },
                    { label: 'Total Invest', value: `${curSym}${fmtAmount(totalInvest)}` },
                    { label: 'Total Deposit', value: `${curSym}${fmtAmount(totalDeposit)}` },
                    { label: 'Total Withdraw', value: `${curSym}${fmtAmount(totalWithdraw)}` },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="col-xl-4 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing"
                    >
                        <div className="widget-two" style={cardStyle}>
                            <div className="widget-content">
                                <div className="w-numeric-value">
                                    <div className="w-content">
                                        <span className="w-value">{item.value}</span>
                                        <span
                                            className="w-numeric-title"
                                            style={{ display: 'block', marginTop: '30px' }}
                                        >
                                            {item.label}
                                        </span>
                                    </div>
                                    <div className="w-icon">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-dollar-sign"
                                        >
                                            <line x1="12" y1="1" x2="12" y2="23" />
                                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </UserLayout>
    );
}
