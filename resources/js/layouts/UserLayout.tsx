import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface UserLayoutProps {
    children: ReactNode;
}

const corkStyles = [
    'https://fonts.googleapis.com/css?family=Nunito:400,600,700',
    '/assets/templates/cork/bootstrap/css/bootstrap.min.css',
    '/assets/templates/cork/css/plugins.css',
    '/assets/templates/cork/plugins/apex/apexcharts.css',
    '/assets/templates/cork/css/dashboard/dash_1.css',
    '/assets/templates/cork/css/widgets/modules-widgets.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css',
    '/assets/templates/cork/plugins/table/datatable/datatables.css',
    '/assets/templates/cork/plugins/table/datatable/dt-global_style.css',
    '/assets/templates/cork/plugins/dropify/dropify.min.css',
    '/assets/templates/cork/css/users/account-setting.css',
    '/assets/templates/cork/css/components/custom-countdown.css',
    '/assets/templates/cork/css/elements/avatar.css',
];

const corkInlineCss = `
.ps__rail-x, .ps__rail-y {
    display: none;
}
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
.bottom-link {
    opacity: 0 !important;
    display: none !important;
}
#sidebar {
    background: #232529 !important;
}
#sidebar ul.menu-categories li.menu > .dropdown-toggle {
    color: rgba(255,255,255, 0.6) !important;
}
.alert-success {
    background: #039e54 !important;
    border: 1px solid #039e54 !important;
    color: #fff !important;
}
.alert-error, .alert-danger {
    background: #9e0303 !important;
    border: 1px solid #9e0303 !important;
    color: #fff !important;
}
.navbar .navbar-item .nav-item.user-profile-dropdown .dropdown-menu {
    max-width: 300px !important;
    width: 300px !important;
    background: #1f1f1f !important;
    border: 1px solid #fff;
}
.cork-user-breadcrumb {
    margin-top: -130px !important;
}
.form-control {
    border: 1px solid #454041 !important;
    background: #333333 !important;
    color: #fff !important;
    font-size: 15px;
}
input[readonly] {
    background: #454041 !important;
    color: #fff !important;
}
.input-group-text {
    border: 1px solid #454041 !important;
    color: #fff !important;
}
.modal-content {
    background: #1f1f1f !important;
    color: #fff !important;
    border: 1px solid #454041 !important;
}
.modal-header, .modal-footer {
    border-color: #333333 !important;
}
.close {
    color: #fff !important;
    opacity: 0.8;
}
`;

function detectOpenGroup(url: string): string | null {
    if (
        url.startsWith('/user/profile-setting') ||
        url.startsWith('/user/transfer-balance') ||
        url.startsWith('/user/change-password') ||
        url.startsWith('/ticket') ||
        url.startsWith('/user/promotional-tool') ||
        url.startsWith('/user/twofactor')
    ) {
        return 'account';
    }
    if (url.startsWith('/user/deposit')) {
        return 'depo';
    }
    if (url.startsWith('/user/withdraw')) {
        return 'wd';
    }
    if (url.startsWith('/user/referral')) {
        return 'referral';
    }
    return null;
}

export default function UserLayout({ children }: UserLayoutProps) {
    useThemeStyles(corkStyles, '', corkInlineCss);
    const page = usePage<SharedProps>();
    const { auth, status, general } = page.props;
    const currentUrl = page.url;
    const user = auth.user;
    const curSym = general?.cur_sym ?? 'Rp';
    const sitename = general?.sitename ?? 'Auto Trading';

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [profileOpen, setProfileOpen] = useState(false);
    const [openMenu, setOpenMenu] = useState<string | null>(() => detectOpenGroup(currentUrl));

    useEffect(() => {
        const detected = detectOpenGroup(currentUrl);
        if (detected) {
            setOpenMenu(detected);
        }
    }, [currentUrl]);

    const toggleMenu = (key: string) => {
        setOpenMenu((prev) => (prev === key ? null : key));
    };

    const avatarUrl =
        user?.image && user.image.trim().length > 0
            ? `/assets/images/user/profile/${user.image}`
            : '/assets/images/default.jpg';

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
                            {!user || user.freelive === 0 ? (
                                <span style={{ display: 'block', color: '#fff' }}>
                                    {curSym} {formattedDemoBalance}{' '}
                                    <span className="badge badge-danger">FREE</span>
                                </span>
                            ) : (
                                <span style={{ display: 'block', color: '#fff' }}>
                                    {curSym} {formattedDemoBalance}{' '}
                                    <span className="badge badge-success">REAL</span>
                                </span>
                            )}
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
                                    src={avatarUrl}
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
                                        paddingBottom: '30px',
                                        borderBottom: '1px solid #1f1f1f',
                                        background: '#1f1f1f',
                                    }}
                                >
                                    <div className="media mx-auto">
                                        <img
                                            src={avatarUrl}
                                            className="img-fluid mr-2 rounded-circle"
                                            alt="avatar"
                                            style={{
                                                width: '90px',
                                                height: '90px',
                                                objectFit: 'cover',
                                            }}
                                        />
                                        <div
                                            className="media-body"
                                            style={{ position: 'relative', marginLeft: '5px' }}
                                        >
                                            <h5 style={{ fontSize: '22px' }}>({user?.username})</h5>
                                            <p style={{ fontSize: '15px', marginTop: '5px' }}>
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
                                <div
                                    className="dropdown-item"
                                    style={{
                                        marginTop: '-10px',
                                        border: 'none',
                                        paddingTop: '15px',
                                    }}
                                >
                                    <Link href="/user/profile-setting">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-user"
                                        >
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>{' '}
                                        <span>My Profile</span>
                                    </Link>
                                </div>
                                <div className="dropdown-item" style={{ border: 'none' }}>
                                    <Link href="/user/interest/log">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-check-circle"
                                        >
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>{' '}
                                        <span>My Investment</span>
                                    </Link>
                                </div>
                                <div
                                    className="dropdown-item"
                                    style={{
                                        paddingBottom: '15px',
                                        borderBottom: '1px solid #494949',
                                    }}
                                >
                                    <Form action="/logout" method="post">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-link p-0 text-white d-flex align-items-center"
                                                style={{ textDecoration: 'none' }}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="#fff"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="feather feather-log-out mr-2"
                                                >
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line x1="21" y1="12" x2="9" y2="12" />
                                                </svg>
                                                <span>Log Out</span>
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
                <div className="overlay" />
                <div className="search-overlay" />

                <div className="sidebar-wrapper sidebar-theme">
                    <nav id="sidebar">
                        <ul className="list-unstyled menu-categories" id="accordionExample">
                            <div
                                className="user-block"
                                style={{ display: 'block', margin: '30px auto' }}
                            >
                                <h6 style={{ textAlign: 'center' }}>Welcome User</h6>
                                <img
                                    src={avatarUrl}
                                    alt="avatar"
                                    style={{
                                        width: '60px',
                                        height: '60px',
                                        objectFit: 'cover',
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
                                <Link
                                    href="/user/dashboard"
                                    aria-expanded={currentUrl === '/user/dashboard'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-home"
                                        >
                                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                            <polyline points="9 22 9 12 15 12 15 22" />
                                        </svg>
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
                                    data-active={openMenu === 'account'}
                                    aria-expanded={openMenu === 'account'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-settings"
                                        >
                                            <circle cx="12" cy="12" r="3" />
                                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                        </svg>
                                        <span>Setting</span>
                                    </div>
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-chevron-right"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'account' ? 'show' : ''
                                    }`}
                                >
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/profile-setting')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/profile-setting">Profile Setting</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/transfer-balance')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/transfer-balance">Transfer Balance</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/change-password')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/change-password">Change Password</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/ticket') ? 'active' : ''
                                        }
                                    >
                                        <Link href="/ticket">Support Ticket</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/promotional-tool')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/promotional-tool">Promotional Tool</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/twofactor')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/twofactor">2FA Security</Link>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu">
                                <Link
                                    href="/user/plan"
                                    aria-expanded={currentUrl.startsWith('/user/plan')}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-check-circle"
                                        >
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                        <span>Investment</span>
                                    </div>
                                </Link>
                            </li>

                            <li className="menu">
                                <Link
                                    href="/user/trade"
                                    aria-expanded={currentUrl.startsWith('/user/trade')}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-bar-chart-2"
                                        >
                                            <line x1="18" y1="20" x2="18" y2="10" />
                                            <line x1="12" y1="20" x2="12" y2="4" />
                                            <line x1="6" y1="20" x2="6" y2="14" />
                                        </svg>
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
                                    data-active={openMenu === 'depo'}
                                    aria-expanded={openMenu === 'depo'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-dollar-sign"
                                        >
                                            <line x1="12" y1="1" x2="12" y2="23" />
                                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                        </svg>
                                        <span>Deposit</span>
                                    </div>
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-chevron-right"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'depo' ? 'show' : ''
                                    }`}
                                >
                                    <li
                                        className={
                                            currentUrl === '/user/deposit' ? 'active' : ''
                                        }
                                    >
                                        <Link href="/user/deposit">Deposit</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/deposit/history')
                                                ? 'active'
                                                : ''
                                        }
                                    >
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
                                    data-active={openMenu === 'wd'}
                                    aria-expanded={openMenu === 'wd'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-credit-card"
                                        >
                                            <rect
                                                x="1"
                                                y="4"
                                                width="22"
                                                height="16"
                                                rx="2"
                                                ry="2"
                                            />
                                            <line x1="1" y1="10" x2="23" y2="10" />
                                        </svg>
                                        <span>Withdraw</span>
                                    </div>
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-chevron-right"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'wd' ? 'show' : ''
                                    }`}
                                >
                                    <li
                                        className={
                                            currentUrl === '/user/withdraw' ? 'active' : ''
                                        }
                                    >
                                        <Link href="/user/withdraw">Withdraw</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/withdraw/history')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/withdraw/history">Withdraw History</Link>
                                    </li>
                                </ul>
                            </li>

                            <li className="menu">
                                <Link
                                    href="/user/transactions/deposit-wallet"
                                    aria-expanded={currentUrl.startsWith('/user/transactions')}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-book-open"
                                        >
                                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                                        </svg>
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
                                    data-active={openMenu === 'referral'}
                                    aria-expanded={openMenu === 'referral'}
                                    className="dropdown-toggle"
                                >
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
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
                                        <span>Referrals</span>
                                    </div>
                                    <div>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#fff"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="feather feather-chevron-right"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </a>
                                <ul
                                    className={`collapse submenu list-unstyled ${
                                        openMenu === 'referral' ? 'show' : ''
                                    }`}
                                >
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/referral/users')
                                                ? 'active'
                                                : ''
                                        }
                                    >
                                        <Link href="/user/referral/users">Referred Users</Link>
                                    </li>
                                    <li
                                        className={
                                            currentUrl.startsWith('/user/referral/commissions')
                                                ? 'active'
                                                : ''
                                        }
                                    >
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
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="#FFF"
                                                    stroke="#fff"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="feather feather-log-out text-white"
                                                >
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line x1="21" y1="12" x2="9" y2="12" />
                                                </svg>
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
                            <div className="alert alert-success mt-2 mb-2">{status}</div>
                        )}
                        {children}

                        <div className="footer-wrapper">
                            <div className="footer-section f-section-1">
                                <p>
                                    &copy; {new Date().getFullYear()}{' '}
                                    <Link href="/">{sitename}</Link>. All rights reserved
                                </p>
                            </div>
                            <div className="footer-section f-section-2">
                                <p>
                                    Coded with{' '}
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
                                        className="feather feather-heart"
                                    >
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                    </svg>{' '}
                                    IDKhalid
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
