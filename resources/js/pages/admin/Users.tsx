import { Form, Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminUserItem {
    id: number;
    firstname: string | null;
    lastname: string | null;
    username: string;
    email: string;
    mobile: string | null;
    balance_demo: string;
    deposit_wallet: string;
    interest_wallet: string;
    freelive: number;
    status: boolean;
    created_at: string;
}

export default function AdminUsers({
    users,
    scope,
}: {
    users: AdminUserItem[];
    scope?: string | null;
}) {
    const [search, setSearch] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params: Record<string, string> = {};
        if (scope) params.scope = scope;
        if (search.trim()) params.search = search.trim();
        router.get('/admin/users', params);
    };

    const titleMap: Record<string, string> = {
        active: 'Manage Active Users',
        banned: 'Banned Users',
        email_unverified: 'Email Unverified Users',
        sms_unverified: 'SMS Unverified Users',
    };

    return (
        <AdminLayout
            title={scope ? (titleMap[scope] ?? 'Manage Users') : 'Manage Users'}
            actions={
                <form
                    onSubmit={handleSearch}
                    className="form-inline float-sm-right bg--white"
                >
                    <div className="input-group has_append">
                        <input
                            type="text"
                            name="search"
                            className="form-control"
                            placeholder="Username or email"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <div className="input-group-append">
                            <button className="btn btn--primary" type="submit">
                                <i className="fa fa-search" />
                            </button>
                        </div>
                    </div>
                </form>
            }
        >
            <Head title="Manage Users" />

            <div className="mb-3">
                {[
                    { key: '', label: 'All Users' },
                    { key: 'active', label: 'Active' },
                    { key: 'banned', label: 'Banned' },
                    { key: 'email_unverified', label: 'Email Unverified' },
                    { key: 'sms_unverified', label: 'SMS Unverified' },
                ].map((tab) => {
                    const active = (scope ?? '') === tab.key;
                    return (
                        <Link
                            key={tab.label}
                            href={tab.key ? `/admin/users?scope=${tab.key}` : '/admin/users'}
                            className={`btn btn-sm mr-2 mb-2 ${active ? 'btn--primary' : 'btn--dark'}`}
                        >
                            {tab.label}
                        </Link>
                    );
                })}
            </div>

            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Email-Phone</th>
                                            <th>Demo / Mode</th>
                                            <th>Deposit Wallet</th>
                                            <th>Interest Wallet</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={7}>
                                                    No users found
                                                </td>
                                            </tr>
                                        ) : (
                                            users.map((u) => (
                                                <tr key={u.id}>
                                                    <td data-label="User">
                                                        <span className="font-weight-bold">
                                                            {[u.firstname, u.lastname]
                                                                .filter(Boolean)
                                                                .join(' ') || u.username}
                                                        </span>
                                                        <br />
                                                        <span className="small">
                                                            <Link
                                                                href={`/admin/user/detail/${u.id}`}
                                                            >
                                                                <span>@</span>
                                                                {u.username}
                                                            </Link>
                                                        </span>
                                                    </td>
                                                    <td data-label="Email-Phone">
                                                        {u.email}
                                                        <br />
                                                        {u.mobile ?? '-'}
                                                    </td>
                                                    <td data-label="Demo / Mode">
                                                        <span className="font-weight-bold">
                                                            {u.balance_demo}
                                                        </span>{' '}
                                                        <span
                                                            className={`badge ${u.freelive === 1 ? 'bg--success' : 'bg--warning'}`}
                                                        >
                                                            {u.freelive === 1 ? 'LIVE' : 'FREE'}
                                                        </span>
                                                    </td>
                                                    <td data-label="Deposit Wallet">
                                                        <span className="font-weight-bold">
                                                            {u.deposit_wallet}
                                                        </span>
                                                    </td>
                                                    <td data-label="Interest Wallet">
                                                        <span className="font-weight-bold">
                                                            {u.interest_wallet}
                                                        </span>
                                                    </td>
                                                    <td data-label="Status">
                                                        <span
                                                            className={`badge badge-pill ${
                                                                u.status
                                                                    ? 'bg--success'
                                                                    : 'bg--danger'
                                                            }`}
                                                        >
                                                            {u.status ? 'Active' : 'Banned'}
                                                        </span>
                                                    </td>
                                                    <td data-label="Action">
                                                        <div className="d-inline-flex align-items-center">
                                                            <Link
                                                                href={`/admin/user/detail/${u.id}`}
                                                                className="icon-btn mr-1"
                                                                title="Details"
                                                            >
                                                                <i className="las la-desktop text--shadow" />
                                                            </Link>
                                                            <Form
                                                                action={`/admin/users/${u.id}/toggle-status`}
                                                                method="post"
                                                            >
                                                                {({ processing }) => (
                                                                    <button
                                                                        type="submit"
                                                                        disabled={processing}
                                                                        className={`btn btn-sm ${u.status ? 'btn--danger' : 'btn--success'}`}
                                                                    >
                                                                        {u.status ? 'Ban' : 'Unban'}
                                                                    </button>
                                                                )}
                                                            </Form>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
