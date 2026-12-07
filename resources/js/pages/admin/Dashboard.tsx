import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminStats {
    totalUsers: number;
    verifiedUsers: number;
    emailUnverified: number;
    smsUnverified: number;
    totalPlans: number;
    activeInvests: number;
    totalInvestAmount: string;
    totalDepositWallet: string;
    totalInterestWallet: string;
    totalDepositAmount: string;
    totalDepositCount: number;
    totalDepositCharge: string;
    pendingDeposits: number;
    totalWithdrawAmount: string;
    totalWithdrawCount: number;
    totalWithdrawCharge: string;
    pendingWithdrawals: number;
    totalTrades: number;
    openTickets: number;
    unreadNotifications: number;
}

export default function AdminDashboard({
    curSym = 'Rp',
    stats,
}: {
    curSym?: string;
    stats: AdminStats;
}) {
    const cards = [
        {
            bg: 'bg--4',
            icon: 'fa fa-users',
            amount: String(stats.totalUsers),
            currency: '',
            label: 'Total Users',
            href: '/admin/users',
        },
        {
            bg: 'bg--8',
            icon: 'fa fa-users',
            amount: String(stats.verifiedUsers),
            currency: '',
            label: 'Total Verified Users',
            href: '/admin/users?scope=active',
        },
        {
            bg: 'bg--red',
            icon: 'la la-ban',
            amount: String(stats.emailUnverified),
            currency: '',
            label: 'Total Email Unverified Users',
            href: '/admin/users?scope=email_unverified',
        },
        {
            bg: 'bg--9',
            icon: 'la la-ban',
            amount: String(stats.smsUnverified),
            currency: '',
            label: 'Total SMS Unverified Users',
            href: '/admin/users?scope=sms_unverified',
        },
        {
            bg: 'bg--2',
            icon: 'fa fa-wallet',
            amount: stats.totalDepositWallet,
            currency: curSym,
            label: 'User Deposit Wallet',
            href: '/admin/users',
        },
        {
            bg: 'bg--3',
            icon: 'las la-dollar-sign',
            amount: stats.totalInterestWallet,
            currency: curSym,
            label: 'User Interest Wallet',
            href: '/admin/users',
        },
        {
            bg: 'bg--17',
            icon: 'las la-clipboard-check',
            amount: String(stats.totalPlans),
            currency: '',
            label: 'Total Plans',
            href: '/admin/plans',
        },
        {
            bg: 'bg--18',
            icon: 'las la-chart-bar',
            amount: stats.totalInvestAmount,
            currency: curSym,
            label: `Total Investment (${stats.activeInvests} Active)`,
            href: '/admin/report/invests',
        },
        {
            bg: 'bg--success',
            icon: 'fas fa-hand-holding-usd',
            amount: stats.totalDepositAmount,
            currency: curSym,
            label: 'Total Deposit',
            href: '/admin/deposits',
        },
        {
            bg: 'bg--warning',
            icon: 'fa fa-spinner',
            amount: String(stats.pendingDeposits),
            currency: '',
            label: 'Pending Deposits',
            href: '/admin/deposits',
        },
        {
            bg: 'bg--primary',
            icon: 'fas fa-percentage',
            amount: stats.totalDepositCharge,
            currency: curSym,
            label: 'Total Deposit Charge',
            href: '/admin/deposits',
        },
        {
            bg: 'bg--6',
            icon: 'lar la-credit-card',
            amount: stats.totalWithdrawAmount,
            currency: curSym,
            label: 'Total Withdraw',
            href: '/admin/withdrawals',
        },
        {
            bg: 'bg--4',
            icon: 'las la-sync',
            amount: String(stats.pendingWithdrawals),
            currency: '',
            label: 'Pending Withdrawals',
            href: '/admin/withdrawals',
        },
        {
            bg: 'bg--12',
            icon: 'las la-percent',
            amount: stats.totalWithdrawCharge,
            currency: curSym,
            label: 'Total Withdraw Charge',
            href: '/admin/withdrawals',
        },
        {
            bg: 'bg--15',
            icon: 'las la-exchange-alt',
            amount: String(stats.totalTrades),
            currency: '',
            label: 'Buy / Sell Trades',
            href: '/admin/buysell',
        },
        {
            bg: 'bg--1',
            icon: 'la la-ticket',
            amount: String(stats.openTickets),
            currency: '',
            label: 'Open Support Tickets',
            href: '/admin/tickets',
        },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />
            <div className="row mb-none-30">
                {cards.map((c) => (
                    <div key={c.label} className="col-xl-3 col-lg-4 col-sm-6 mb-30">
                        <div className={`dashboard-w1 ${c.bg} b-radius--10 box-shadow`}>
                            <div className="icon">
                                <i className={c.icon} />
                            </div>
                            <div className="details">
                                <div className="numbers">
                                    <span className="amount">{c.amount}</span>
                                    {c.currency && (
                                        <span className="currency-sign"> {c.currency}</span>
                                    )}
                                </div>
                                <div className="desciption">
                                    <span className="text--small">{c.label}</span>
                                </div>
                                <Link
                                    href={c.href}
                                    className="btn btn-sm text--small bg--white text--black box--shadow3 mt-3"
                                >
                                    View All
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}
