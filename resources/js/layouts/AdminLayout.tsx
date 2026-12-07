import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface AdminLayoutProps {
    title?: string;
    actions?: ReactNode;
    children: ReactNode;
}

const adminStyles = [
    '/assets/admin/css/vendor/bootstrap.min.css',
    '/assets/admin/css/all.min.css',
    '/assets/admin/css/line-awesome.min.css',
    '/assets/admin/css/app.css',
];

const adminInlineCss = `
#sidebar__menuWrapper {
    overflow-y: auto;
    max-height: calc(100vh - 95px);
}
.sidebar-submenu.sidebar-submenu__open {
    display: block;
}
.cork-card {
    background: #ffffff;
    border-radius: 10px;
    box-shadow: 0 0.75rem 1.5rem rgba(18, 38, 63, 0.03);
    border: 1px solid #e5e9f2;
    color: #5b6e88;
}
.modal-backdrop-react {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    z-index: 1050;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    overflow-y: auto;
}
.modal-backdrop-react .modal-dialog {
    width: 100%;
    margin: auto;
}
`;

export default function AdminLayout({ title, actions, children }: AdminLayoutProps) {
    useThemeStyles(adminStyles, '', adminInlineCss);
    const { url, props } = usePage<SharedProps>();
    const { auth, status, general } = props;

    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const isPath = (prefix: string) => url.startsWith(prefix);

    const [openGroup, setOpenGroup] = useState<string>(() => {
        if (isPath('/admin/time-setting') || isPath('/admin/plans')) return 'plans';
        if (isPath('/admin/user') || isPath('/admin/users')) return 'users';
        if (isPath('/admin/deposit')) return 'deposits';
        if (isPath('/admin/withdraw')) return 'withdrawals';
        if (isPath('/admin/tickets')) return 'tickets';
        if (isPath('/admin/report')) return 'reports';
        return '';
    });

    const toggleGroup = (key: string) => {
        setOpenGroup((prev) => (prev === key ? '' : key));
    };

    return (
        <div className="page-wrapper default-version">
            <div
                className={`sidebar capsule--rounded bg_img overlay--dark ${mobileSidebarOpen ? 'open' : ''}`}
                style={{ backgroundImage: "url('/assets/admin/images/sidebar/2.jpg')" }}
            >
                <button
                    type="button"
                    className="res-sidebar-close-btn"
                    onClick={() => setMobileSidebarOpen(false)}
                >
                    <i className="las la-times" />
                </button>
                <div className="sidebar__inner">
                    <div className="sidebar__logo">
                        <Link href="/admin/dashboard" className="sidebar__main-logo">
                            <img src="/assets/images/logoIcon/logo.png" alt="logo" />
                        </Link>
                        <Link href="/admin/dashboard" className="sidebar__logo-shape">
                            <img src="/assets/images/logoIcon/favicon.png" alt="favicon" />
                        </Link>
                    </div>

                    <div className="sidebar__menu-wrapper" id="sidebar__menuWrapper">
                        <ul className="sidebar__menu">
                            <li
                                className={`sidebar-menu-item ${url === '/admin/dashboard' ? 'active' : ''}`}
                            >
                                <Link href="/admin/dashboard" className="nav-link">
                                    <i className="menu-icon las la-home" />
                                    <span className="menu-title">Dashboard</span>
                                </Link>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/referral') ? 'active' : ''}`}
                            >
                                <Link href="/admin/referral" className="nav-link">
                                    <i className="menu-icon las la-tree" />
                                    <span className="menu-title">Manage Referral</span>
                                </Link>
                            </li>

                            <li className="sidebar-menu-item sidebar-dropdown">
                                <a
                                    href="#plans"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleGroup('plans');
                                    }}
                                    className={openGroup === 'plans' ? 'side-menu--open' : ''}
                                >
                                    <i className="menu-icon las la-clipboard-check" />
                                    <span className="menu-title">Plan Manage</span>
                                </a>
                                <div
                                    className={`sidebar-submenu ${openGroup === 'plans' ? 'sidebar-submenu__open' : ''}`}
                                >
                                    <ul>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/time-setting') ? 'active' : ''}`}
                                        >
                                            <Link href="/admin/time-setting" className="nav-link">
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Time Manage</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/plans') ? 'active' : ''}`}
                                        >
                                            <Link href="/admin/plans" className="nav-link">
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Plan Manage</span>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </li>

                            <li className="sidebar-menu-item sidebar-dropdown">
                                <a
                                    href="#users"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleGroup('users');
                                    }}
                                    className={openGroup === 'users' ? 'side-menu--open' : ''}
                                >
                                    <i className="menu-icon las la-users" />
                                    <span className="menu-title">Manage Users</span>
                                </a>
                                <div
                                    className={`sidebar-submenu ${openGroup === 'users' ? 'sidebar-submenu__open' : ''}`}
                                >
                                    <ul>
                                        <li
                                            className={`sidebar-menu-item ${url === '/admin/users' ? 'active' : ''}`}
                                        >
                                            <Link href="/admin/users" className="nav-link">
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">All Users</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${url === '/admin/users?scope=active' ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/users?scope=active"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Active Users</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${url === '/admin/users?scope=banned' ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/users?scope=banned"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Banned Users</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${url === '/admin/users?scope=email_unverified' ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/users?scope=email_unverified"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Email Unverified</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/users/login/history') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/users/login/history"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Login History</span>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </li>

                            <li className="sidebar-menu-item sidebar-dropdown">
                                <a
                                    href="#deposits"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleGroup('deposits');
                                    }}
                                    className={openGroup === 'deposits' ? 'side-menu--open' : ''}
                                >
                                    <i className="menu-icon las la-credit-card" />
                                    <span className="menu-title">Deposit System</span>
                                </a>
                                <div
                                    className={`sidebar-submenu ${openGroup === 'deposits' ? 'sidebar-submenu__open' : ''}`}
                                >
                                    <ul>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/deposit/gateway/manual') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/deposit/gateway/manual"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Manual Gateways</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/deposits') ? 'active' : ''}`}
                                        >
                                            <Link href="/admin/deposits" className="nav-link">
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">All Deposits</span>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </li>

                            <li className="sidebar-menu-item sidebar-dropdown">
                                <a
                                    href="#withdrawals"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleGroup('withdrawals');
                                    }}
                                    className={
                                        openGroup === 'withdrawals' ? 'side-menu--open' : ''
                                    }
                                >
                                    <i className="menu-icon la la-bank" />
                                    <span className="menu-title">Withdrawals</span>
                                </a>
                                <div
                                    className={`sidebar-submenu ${openGroup === 'withdrawals' ? 'sidebar-submenu__open' : ''}`}
                                >
                                    <ul>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/withdraw/method') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/withdraw/method"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Withdraw Methods</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/withdrawals') ? 'active' : ''}`}
                                        >
                                            <Link href="/admin/withdrawals" className="nav-link">
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Withdrawals Log</span>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/tickets') ? 'active' : ''}`}
                            >
                                <Link href="/admin/tickets" className="nav-link">
                                    <i className="menu-icon la la-ticket" />
                                    <span className="menu-title">Support Ticket</span>
                                </Link>
                            </li>

                            <li className="sidebar-menu-item sidebar-dropdown">
                                <a
                                    href="#reports"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleGroup('reports');
                                    }}
                                    className={openGroup === 'reports' ? 'side-menu--open' : ''}
                                >
                                    <i className="menu-icon la la-list" />
                                    <span className="menu-title">Report</span>
                                </a>
                                <div
                                    className={`sidebar-submenu ${openGroup === 'reports' ? 'sidebar-submenu__open' : ''}`}
                                >
                                    <ul>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/report/transactions') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/report/transactions"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Transaction Log</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/report/invests') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/report/invests"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Invest Plan Log</span>
                                            </Link>
                                        </li>
                                        <li
                                            className={`sidebar-menu-item ${isPath('/admin/report/commissions') ? 'active' : ''}`}
                                        >
                                            <Link
                                                href="/admin/report/commissions"
                                                className="nav-link"
                                            >
                                                <i className="menu-icon las la-dot-circle" />
                                                <span className="menu-title">Commission Log</span>
                                            </Link>
                                        </li>
                                    </ul>
                                </div>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/promotional-tool') ? 'active' : ''}`}
                            >
                                <Link href="/admin/promotional-tool" className="nav-link">
                                    <i className="menu-icon las la-ad" />
                                    <span className="menu-title">Promotional Tool</span>
                                </Link>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/buysell') ? 'active' : ''}`}
                            >
                                <Link href="/admin/buysell" className="nav-link">
                                    <i className="menu-icon las la-exchange-alt" />
                                    <span className="menu-title">Buy Sell</span>
                                </Link>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/subscribers') ? 'active' : ''}`}
                            >
                                <Link href="/admin/subscribers" className="nav-link">
                                    <i className="menu-icon las la-thumbs-up" />
                                    <span className="menu-title">Subscribers</span>
                                </Link>
                            </li>

                            <li className="sidebar__menu-header">Settings</li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/setting') ? 'active' : ''}`}
                            >
                                <Link href="/admin/setting" className="nav-link">
                                    <i className="menu-icon las la-life-ring" />
                                    <span className="menu-title">General &amp; Logo Setting</span>
                                </Link>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/holiday-setting') ? 'active' : ''}`}
                            >
                                <Link href="/admin/holiday-setting" className="nav-link">
                                    <i className="menu-icon la la-toggle-off" />
                                    <span className="menu-title">Holiday Setting</span>
                                </Link>
                            </li>

                            <li
                                className={`sidebar-menu-item ${isPath('/admin/notifications') ? 'active' : ''}`}
                            >
                                <Link href="/admin/notifications" className="nav-link">
                                    <i className="menu-icon las la-bell" />
                                    <span className="menu-title">Notifications</span>
                                </Link>
                            </li>
                        </ul>

                        <div className="text-center my-3 text-uppercase">
                            <span className="text--primary">
                                {general?.sitename ?? 'OCFX World'}
                            </span>{' '}
                            <span className="text--success">V2.0</span>
                        </div>
                    </div>
                </div>
            </div>

            <nav className="navbar-wrapper">
                <div className="navbar__left">
                    <button
                        type="button"
                        className="res-sidebar-open-btn"
                        onClick={() => setMobileSidebarOpen(true)}
                    >
                        <i className="las la-bars" />
                    </button>
                </div>

                <div className="navbar__right">
                    <ul className="navbar__action-list">
                        <li>
                            <Link
                                href="/admin/notifications"
                                className="primary--layer"
                                title="Notifications"
                            >
                                <i className="las la-bell text--primary" />
                            </Link>
                        </li>

                        <li className={`dropdown ${profileOpen ? 'show' : ''}`}>
                            <button
                                type="button"
                                onClick={() => setProfileOpen((v) => !v)}
                                aria-expanded={profileOpen}
                            >
                                <span className="navbar-user">
                                    <span className="navbar-user__thumb">
                                        <img
                                            src={
                                                auth.user?.image
                                                    ? `/assets/images/user/profile/${auth.user.image}`
                                                    : '/assets/images/default.png'
                                            }
                                            alt="admin"
                                        />
                                    </span>
                                    <span className="navbar-user__info">
                                        <span className="navbar-user__name">
                                            {auth.user?.username ?? 'admin'}
                                        </span>
                                    </span>
                                    <span className="icon">
                                        <i className="las la-chevron-circle-down" />
                                    </span>
                                </span>
                            </button>

                            <div
                                className={`dropdown-menu dropdown-menu--sm p-0 border-0 box--shadow1 dropdown-menu-right ${profileOpen ? 'show' : ''}`}
                            >
                                <Link
                                    href="/user/dashboard"
                                    className="dropdown-menu__item d-flex align-items-center px-3 py-2"
                                >
                                    <i className="dropdown-menu__icon las la-user-circle" />
                                    <span className="dropdown-menu__caption">User Panel</span>
                                </Link>
                                <Link
                                    href="/admin/setting"
                                    className="dropdown-menu__item d-flex align-items-center px-3 py-2"
                                >
                                    <i className="dropdown-menu__icon las la-cog" />
                                    <span className="dropdown-menu__caption">Settings</span>
                                </Link>
                                <Form action="/logout" method="post">
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="dropdown-menu__item d-flex align-items-center px-3 py-2 w-100 bg-transparent border-0 text-left"
                                        >
                                            <i className="dropdown-menu__icon las la-sign-out-alt" />
                                            <span className="dropdown-menu__caption">Logout</span>
                                        </button>
                                    )}
                                </Form>
                            </div>
                        </li>
                    </ul>
                </div>
            </nav>

            <div className="body-wrapper">
                <div className="bodywrapper__inner">
                    {title && (
                        <div className="row align-items-center mb-30 justify-content-between">
                            <div className="col-lg-6 col-sm-6">
                                <h6 className="page-title">{title}</h6>
                            </div>
                            <div className="col-lg-6 col-sm-6 text-sm-right mt-sm-0 mt-3">
                                {actions}
                            </div>
                        </div>
                    )}

                    {typeof status === 'string' && status.length > 0 && (
                        <div className="alert alert-success mb-3">{status}</div>
                    )}

                    {children}
                </div>
            </div>
        </div>
    );
}
