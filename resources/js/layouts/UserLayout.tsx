import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface UserLayoutProps {
    children: ReactNode;
}

const corkStyles = [
    '/assets/templates/cork/bootstrap/css/bootstrap.min.css',
    '/assets/templates/cork/css/plugins.css',
    '/assets/templates/cork/css/dashboard/dash_1.css',
    '/assets/templates/cork/css/widgets/modules-widgets.css',
];

const corkInlineCss = `
body {
    color: #888ea8;
    height: 100%;
    font-size: 0.875rem;
    background: #2f2f2e !important;
    overflow-x: hidden;
    overflow-y: auto;
    letter-spacing: 0.0312rem;
    font-family: 'Nunito', sans-serif;
}
.navbar {
    background: #242a34 !important;
}
.sub-header-container .navbar {
    box-shadow: 0 6px 10px 0 rgba(0, 0, 0, .14), 0 1px 18px 0 rgba(0, 0, 0, .12), 0 3px 5px -1px rgba(0, 0, 0, .2);
    background: #ff9901 !important;
    border-radius: 0;
    padding: 9px 0;
    justify-content: flex-start;
    min-height: 53px;
    width: 100%;
}
#sidebar {
    background: #232529 !important;
}
#sidebar ul.menu-categories li.menu > .dropdown-toggle {
    color: rgba(255, 255, 255, 0.75) !important;
}
.cork-card {
    background: #1f1f1f !important;
    border-radius: 5px;
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.1) !important;
    border: none !important;
}
.form-control {
    border: 1px solid #242424 !important;
    background: #333333 !important;
    color: #fff !important;
}
`;

export default function UserLayout({ children }: UserLayoutProps) {
    useThemeStyles(corkStyles, '', corkInlineCss);
    const { auth, status } = usePage<SharedProps>().props;
    const user = auth.user;
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [profileOpen, setProfileOpen] = useState(false);

    const formattedDemoBalance = Number(user?.balance_demo ?? 0).toLocaleString('en-US', {
        maximumFractionDigits: 0,
    });

    useEffect(() => {
        if (document.querySelector('script[data-tv-ticker="true"]')) return;
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js';
        script.dataset.tvTicker = 'true';
        document.body.appendChild(script);
    }, []);

    return (
        <>
            <div className="header-container fixed-top">
                <header className="header navbar navbar-expand-sm">
                    <Link href="/user/dashboard" className="d-block mx-auto">
                        <img
                            src="/assets/images/logoIcon/logo.png"
                            className="navbar-logo"
                            alt="logo"
                            style={{ width: '200px' }}
                        />
                    </Link>
                </header>
            </div>

            <div className="sub-header-container">
                <header className="header navbar navbar-expand-sm pt-3">
                    <a
                        href="#sidebar"
                        onClick={(e) => {
                            e.preventDefault();
                            setSidebarOpen((v) => !v);
                        }}
                        className="sidebarCollapse"
                        data-placement="bottom"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 22 22"
                            fill="#ffffff"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="feather feather-menu"
                        >
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </a>

                    <ul className="navbar-item flex-row ml-md-auto ml-auto">
                        <li
                            className="nav-item"
                            style={{
                                background: '#3e3e3e',
                                marginTop: '3px',
                                padding: '7px',
                                paddingTop: '8px',
                                borderRadius: '5px',
                            }}
                        >
                            <span style={{ display: 'block', color: '#fff' }}>
                                Rp {formattedDemoBalance}{' '}
                                <span className="badge badge-danger">FREE</span>
                            </span>
                        </li>

                        <li className="nav-item dropdown notification-dropdown">
                            <a
                                href="#notifications"
                                onClick={(e) => e.preventDefault()}
                                className="nav-link dropdown-toggle"
                                id="notificationDropdown"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="28"
                                    height="28"
                                    viewBox="0 0 22 22"
                                    fill="#ffffff"
                                    stroke="#ffffff"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                </svg>
                                <span className="badge badge-success" />
                            </a>
                        </li>

                        <li
                            className={`nav-item dropdown user-profile-dropdown order-lg-0 order-1 ${
                                profileOpen ? 'show' : ''
                            }`}
                        >
                            <a
                                href="#profile"
                                onClick={(e) => {
                                    e.preventDefault();
                                    setProfileOpen((v) => !v);
                                }}
                                className="nav-link dropdown-toggle user"
                                id="userProfileDropdown"
                                aria-expanded={profileOpen}
                            >
                                <img
                                    src="/assets/images/default.jpg"
                                    alt="admin-profile"
                                    className="img-fluid rounded-circle"
                                />
                            </a>
                            <div
                                className={`dropdown-menu position-absolute animated fadeInUp ${
                                    profileOpen ? 'show' : ''
                                }`}
                                style={{
                                    marginTop: '32px',
                                    width: '250px',
                                    background: '#1f1f1f',
                                    border: '1px solid #fff',
                                    right: 0,
                                    left: 'auto',
                                }}
                                aria-labelledby="userProfileDropdown"
                            >
                                <div
                                    className="user-profile-section"
                                    style={{
                                        paddingBottom: '20px',
                                        borderBottom: '1px solid #494949',
                                        background: '#1f1f1f',
                                    }}
                                >
                                    <div className="media mx-auto">
                                        <img
                                            src="/assets/images/default.jpg"
                                            className="img-fluid mr-2 rounded-circle"
                                            alt="avatar"
                                            style={{
                                                width: '70px',
                                                height: '70px',
                                                objectFit: 'cover',
                                            }}
                                        />
                                        <div className="media-body ml-2">
                                            <h5 className="text-white mb-1">({user?.username})</h5>
                                            <p className="text-light small mb-2">
                                                {user?.firstname} {user?.lastname}
                                            </p>
                                            <Link
                                                href="/user/profile-setting"
                                                className="btn btn-sm btn-primary rounded"
                                                style={{ borderRadius: '48px' }}
                                            >
                                                View Profile
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="dropdown-item">
                                    <Link href="/user/profile-setting" className="text-white">
                                        <i className="fas fa-user mr-2" /> My Profile
                                    </Link>
                                </div>
                                <div className="dropdown-item">
                                    <Link href="/user/interest/log" className="text-white">
                                        <i className="fas fa-check-circle mr-2" /> My Investment
                                    </Link>
                                </div>
                                <div className="dropdown-item">
                                    <Form action="/logout" method="post">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-link p-0 text-white"
                                            >
                                                <i className="fas fa-sign-out-alt mr-2" /> Log Out
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </div>
                        </li>
                    </ul>
                </header>
            </div>

            <div style={{ display: 'block', marginTop: '150px' }}>
                <div
                    dangerouslySetInnerHTML={{
                        __html: `<tv-ticker-tape symbols="FX:EURUSD,BITSTAMP:BTCUSD,BITSTAMP:ETHUSD,CMCMARKETS:GOLD,CRYPTOCAP:BNB" hide-chart theme="dark" style="position: relative; top: -25px;"></tv-ticker-tape>`,
                    }}
                />
            </div>

            <div
                className={`main-container ${sidebarOpen ? '' : 'sidebar-closed sbar-open'}`}
                id="container"
            >
                <div className="sidebar-wrapper sidebar-theme">
                    <nav id="sidebar">
                        <ul className="list-unstyled menu-categories" id="accordionExample">
                            <div className="user-block text-center my-4">
                                <h6>Welcome User</h6>
                                <img
                                    src="/assets/images/default.jpg"
                                    alt="avatar"
                                    className="rounded-circle mx-auto d-block my-3"
                                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                />
                                <span className="d-block text-white">
                                    {user?.firstname ?? user?.username}
                                    <br />({user?.username})
                                </span>
                            </div>

                            <li className="menu">
                                <Link href="/user/dashboard" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-home mr-2" />
                                        <span>Dashboard</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/trade" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-chart-bar mr-2" />
                                        <span>Trade</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/plan" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-check-circle mr-2" />
                                        <span>Investment</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/interest/log" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-clock mr-2" />
                                        <span>Interest Log</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/deposit" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-dollar-sign mr-2" />
                                        <span>Deposit</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/withdraw" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-credit-card mr-2" />
                                        <span>Withdraw</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/transfer-balance" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-exchange-alt mr-2" />
                                        <span>Transfer Balance</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link
                                    href="/user/transactions/deposit-wallet"
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-book-open mr-2" />
                                        <span>Transactions</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/referral/users" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-users mr-2" />
                                        <span>Referrals</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/ticket" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-headset mr-2" />
                                        <span>Support Ticket</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/profile-setting" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-user-cog mr-2" />
                                        <span>Profile Setting</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/user/change-password" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-key mr-2" />
                                        <span>Change Password</span>
                                    </div>
                                </Link>
                            </li>
                            {user?.is_admin && (
                                <li className="menu">
                                    <Link href="/admin/dashboard" className="dropdown-toggle">
                                        <div>
                                            <i className="fas fa-user-shield mr-2 text-warning" />
                                            <span className="text-warning">Admin Panel</span>
                                        </div>
                                    </Link>
                                </li>
                            )}
                            <li className="menu px-3 mt-3">
                                <Form action="/logout" method="post">
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-danger btn-block text-white"
                                        >
                                            <i className="fas fa-sign-out-alt mr-2" />
                                            Sign Out
                                        </button>
                                    )}
                                </Form>
                            </li>
                        </ul>
                    </nav>
                </div>

                <div id="content" className="main-content">
                    <div className="layout-px-spacing">
                        {typeof status === 'string' && status.length > 0 && (
                            <div className="alert alert-success mt-3">{status}</div>
                        )}
                        <div className="pt-3">{children}</div>

                        <div className="footer-wrapper mt-4">
                            <div className="footer-section f-section-1">
                                <p>
                                    &copy; {new Date().getFullYear()}{' '}
                                    <Link href="/">AutoTrading</Link>. All rights reserved
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
