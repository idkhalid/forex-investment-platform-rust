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
    background: #2f2f2e;
    overflow-x: hidden;
    overflow-y: auto;
    letter-spacing: 0.0312rem;
    font-family: 'Nunito', sans-serif;
}
.navbar {
    background: #242a34;
}
.sub-header-container .navbar {
    box-shadow: 0 6px 10px 0 rgba(0, 0, 0, .14), 0 1px 18px 0 rgba(0, 0, 0, .12), 0 3px 5px -1px rgba(0, 0, 0, .2);
    background: #ff9901;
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
    color: rgba(255,255,255, 0.6) !important;
}
.navbar .navbar-item .nav-item.user-profile-dropdown .dropdown-menu {
    max-width: 300px !important;
    width: 300px !important;
    background: #1f1f1f !important;
    border: 1px solid #fff;
}
.cork-card {
    background: #1f1f1f !important;
    border-radius: 5px;
    box-shadow: 0 0 10px rgba(255,255,255, 0.1) !important;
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
    const [openMenu, setOpenMenu] = useState<string | null>(null);

    const toggleMenu = (key: string) => {
        setOpenMenu((prev) => (prev === key ? null : key));
    };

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
                                    right: 0,
                                    left: 'auto',
                                }}
                                aria-labelledby="userProfileDropdown"
                            >
                                <div
                                    className="user-profile-section"
                                    style={{
                                        paddingBottom: '20px',
                                        borderBottom: '1px solid #1f1f1f',
                                        background: '#1f1f1f',
                                    }}
                                >
                                    <div className="media mx-auto">
                                        <img
                                            src="/assets/images/default.jpg"
                                            className="img-fluid mr-2 rounded-circle"
                                            alt="avatar"
                                            style={{ width: '90px', height: '90px' }}
                                        />
                                        <div className="media-body" style={{ marginLeft: '5px' }}>
                                            <h5 style={{ fontSize: '20px' }}>({user?.username})</h5>
                                            <p style={{ fontSize: '14px', marginTop: '5px' }}>
                                                {user?.firstname} {user?.lastname}
                                            </p>
                                            <Link
                                                href="/user/profile-setting"
                                                className="btn btn-sm btn-primary rounded mt-2 w-75"
                                                style={{ borderRadius: '48px' }}
                                            >
                                                View Profile
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                                <div className="dropdown-item">
                                    <Link href="/user/profile-setting">
                                        <span>My Profile</span>
                                    </Link>
                                </div>
                                <div className="dropdown-item">
                                    <Link href="/user/interest/log">
                                        <span>My Investment</span>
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
                                                Log Out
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
                            <div
                                className="user-block"
                                style={{ display: 'block', margin: '30px auto' }}
                            >
                                <h6 style={{ textAlign: 'center' }}>Welcome User</h6>
                                <img
                                    src="/assets/images/default.jpg"
                                    alt="avatar"
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        display: 'block',
                                        margin: '30px auto 20px auto',
                                    }}
                                    className="rounded-circle"
                                />
                                <span
                                    style={{
                                        display: 'block',
                                        margin: 'auto',
                                        textAlign: 'center',
                                    }}
                                >
                                    {user?.firstname} <br />( {user?.username} )
                                </span>
                            </div>

                            <li className="menu">
                                <Link href="/user/dashboard" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-home mr-2 text-white" />
                                        <span>Dashboard</span>
                                    </div>
                                </Link>
                            </li>

                            <li className="menu">
                                <a
                                    href="#account"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleMenu('account');
                                    }}
                                    aria-expanded={openMenu === 'account'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-cog mr-2 text-white" />
                                        <span>Setting</span>
                                    </div>
                                    <div>
                                        <i className="fas fa-chevron-right text-white" />
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'account' ? 'show' : ''
                                    }`}
                                >
                                    <li>
                                        <Link href="/user/profile-setting">Profile Setting</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/transfer-balance">Transfer Balance</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/change-password">Change Password</Link>
                                    </li>
                                    <li>
                                        <Link href="/ticket">Support Ticket</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/promotional-tool">Promotional Tool</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/twofactor">2FA Security</Link>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu">
                                <Link href="/user/plan" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-check-circle mr-2 text-white" />
                                        <span>Investment</span>
                                    </div>
                                </Link>
                            </li>

                            <li className="menu">
                                <Link href="/user/trade" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-chart-bar mr-2 text-white" />
                                        <span>Trade</span>
                                    </div>
                                </Link>
                            </li>

                            <li className="menu">
                                <a
                                    href="#depo"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleMenu('depo');
                                    }}
                                    aria-expanded={openMenu === 'depo'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-dollar-sign mr-2 text-white" />
                                        <span>Deposit</span>
                                    </div>
                                    <div>
                                        <i className="fas fa-chevron-right text-white" />
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'depo' ? 'show' : ''
                                    }`}
                                >
                                    <li>
                                        <Link href="/user/deposit">Deposit</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/deposit/history">Deposit History</Link>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu">
                                <a
                                    href="#wd"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleMenu('wd');
                                    }}
                                    aria-expanded={openMenu === 'wd'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-credit-card mr-2 text-white" />
                                        <span>Withdraw</span>
                                    </div>
                                    <div>
                                        <i className="fas fa-chevron-right text-white" />
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'wd' ? 'show' : ''
                                    }`}
                                >
                                    <li>
                                        <Link href="/user/withdraw">Withdraw</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/withdraw/history">Withdraw History</Link>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu">
                                <Link
                                    href="/user/transactions/deposit-wallet"
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-book-open mr-2 text-white" />
                                        <span>Transactions</span>
                                    </div>
                                </Link>
                            </li>

                            <li className="menu">
                                <a
                                    href="#referral"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        toggleMenu('referral');
                                    }}
                                    aria-expanded={openMenu === 'referral'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <i className="fas fa-users mr-2 text-white" />
                                        <span>Referrals</span>
                                    </div>
                                    <div>
                                        <i className="fas fa-chevron-right text-white" />
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'referral' ? 'show' : ''
                                    }`}
                                >
                                    <li>
                                        <Link href="/user/referral/users">Referred Users</Link>
                                    </li>
                                    <li>
                                        <Link href="/user/referral/commissions/deposit">
                                            Referrals Commissions
                                        </Link>
                                    </li>
                                </ul>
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

                            <li className="menu">
                                <Form action="/logout" method="post">
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-danger text-white dropdown-toggle w-100 text-left"
                                        >
                                            <div>
                                                <i className="fas fa-sign-out-alt mr-2 text-white" />
                                                <span>Sign Out</span>
                                            </div>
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
                        {children}

                        <div className="footer-wrapper">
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
