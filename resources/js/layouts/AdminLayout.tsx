import { Form, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface AdminLayoutProps {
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
    font-family: 'Nunito', sans-serif;
}
.navbar {
    background: #242a34 !important;
}
.sub-header-container .navbar {
    background: #ff9901 !important;
    border-radius: 0;
    padding: 9px 0;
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

export default function AdminLayout({ children }: AdminLayoutProps) {
    useThemeStyles(corkStyles, '', corkInlineCss);
    const { auth, status } = usePage<SharedProps>().props;
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <>
            <div className="header-container fixed-top">
                <header className="header navbar navbar-expand-sm">
                    <Link href="/admin/dashboard" className="d-block mx-auto">
                        <img
                            src="/assets/images/logoIcon/logo.png"
                            className="navbar-logo"
                            alt="logo"
                            style={{ width: '190px' }}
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
                    <ul className="navbar-item flex-row ml-auto mr-3 mb-0 d-flex align-items-center list-unstyled">
                        <li className="nav-item mr-3 text-dark font-weight-bold">
                            Admin: {auth.user?.username}
                        </li>
                        <li className="nav-item">
                            <Link href="/user/dashboard" className="btn btn-sm btn-dark">
                                User View
                            </Link>
                        </li>
                    </ul>
                </header>
            </div>

            <div
                className={`main-container ${sidebarOpen ? '' : 'sidebar-closed sbar-open'}`}
                id="container"
                style={{ marginTop: '115px' }}
            >
                <div className="sidebar-wrapper sidebar-theme">
                    <nav id="sidebar">
                        <ul className="list-unstyled menu-categories">
                            <li className="menu mt-3">
                                <Link href="/admin/dashboard" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-tachometer-alt mr-2" />
                                        <span>Dashboard</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/users" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-users mr-2" />
                                        <span>Manage Users</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/plans" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-layer-group mr-2" />
                                        <span>Manage Plans</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/deposits" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-arrow-down mr-2" />
                                        <span>Deposits</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/withdrawals" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-arrow-up mr-2" />
                                        <span>Withdrawals</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/tickets" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-headset mr-2" />
                                        <span>Support Tickets</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/setting" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-cog mr-2" />
                                        <span>General Settings</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/holiday-setting" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-calendar-alt mr-2" />
                                        <span>Holidays &amp; Off-Day</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/report/transactions" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-chart-line mr-2" />
                                        <span>Reports</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/promotional-tool" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-bullhorn mr-2" />
                                        <span>Promotional Tools</span>
                                    </div>
                                </Link>
                            </li>
                            <li className="menu">
                                <Link href="/admin/subscribers" className="dropdown-toggle">
                                    <div>
                                        <i className="fas fa-envelope mr-2" />
                                        <span>Subscribers</span>
                                    </div>
                                </Link>
                            </li>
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
                    </div>
                </div>
            </div>
        </>
    );
}
