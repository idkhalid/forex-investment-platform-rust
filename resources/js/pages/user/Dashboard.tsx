import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    wallet_type: string;
    details: string | null;
    created_at: string;
}

interface DashboardProps {
    activeInvests: number;
    recentTransactions: TransactionItem[];
}

export default function Dashboard({ activeInvests, recentTransactions }: DashboardProps) {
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
                    <div className="widget widget-chart-one cork-card p-4">
                        <div className="widget-heading mb-3">
                            <h5 className="text-white">Referral Link</h5>
                        </div>
                        <div className="row">
                            <div className="col-md-10 col-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={referralUrl}
                                    readOnly
                                />
                            </div>
                            <div className="col-md-2 col-3">
                                <button
                                    type="button"
                                    onClick={copyReferral}
                                    className="btn btn-primary btn-block"
                                    style={{ height: '42px', background: '#ff9901', border: 'none' }}
                                >
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card p-4">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value text-white">{activeInvests}</span>
                                    <span className="w-numeric-title d-block mt-2">
                                        Active Packages
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-file-alt fa-2x text-warning" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card p-4">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value text-info">
                                        {user?.balance_demo ?? '0.00'}
                                    </span>
                                    <span className="w-numeric-title d-block mt-2">
                                        Demo Balance
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-chart-line fa-2x text-info" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card p-4">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value text-success">
                                        {user?.deposit_wallet ?? '0.00'}
                                    </span>
                                    <span className="w-numeric-title d-block mt-2">
                                        Deposit Wallet Balance
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-dollar-sign fa-2x text-success" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-6 col-12 layout-spacing">
                    <div className="widget-two cork-card p-4">
                        <div className="widget-content">
                            <div className="w-numeric-value">
                                <div className="w-content">
                                    <span className="w-value text-warning">
                                        {user?.interest_wallet ?? '0.00'}
                                    </span>
                                    <span className="w-numeric-title d-block mt-2">
                                        Interest Wallet Balance
                                    </span>
                                </div>
                                <div className="w-icon">
                                    <i className="fas fa-coins fa-2x text-warning" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 layout-spacing">
                    <div className="cork-card p-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="text-white mb-0">Recent Transactions</h5>
                            <Link
                                href="/user/transactions/deposit-wallet"
                                className="text-warning small"
                            >
                                View All
                            </Link>
                        </div>

                        {recentTransactions.length === 0 ? (
                            <p className="text-muted mb-0">No transactions yet.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-dark table-striped mb-0">
                                    <thead>
                                        <tr>
                                            <th>TRX</th>
                                            <th>Wallet</th>
                                            <th>Amount</th>
                                            <th>Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentTransactions.map((trx) => (
                                            <tr key={trx.id}>
                                                <td>{trx.trx}</td>
                                                <td>{trx.wallet_type}</td>
                                                <td>
                                                    {trx.trx_type}
                                                    {trx.amount}
                                                </td>
                                                <td>{trx.details}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
