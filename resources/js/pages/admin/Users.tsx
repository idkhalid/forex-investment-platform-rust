import { Form, Head, Link } from '@inertiajs/react';

interface AdminUserItem {
    id: number;
    username: string;
    email: string;
    deposit_wallet: string;
    interest_wallet: string;
    status: boolean;
    is_admin: boolean;
}

interface AdminUsersProps {
    users: AdminUserItem[];
}

export default function AdminUsers({ users }: AdminUsersProps) {
    return (
        <>
            <Head title="Manage Users" />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800 bg-slate-900/80">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link href="/admin/dashboard" className="text-lg font-bold text-amber-400">
                            AutoTrading Admin
                        </Link>
                        <Link href="/admin/dashboard" className="text-sm text-slate-400 hover:text-white">
                            Back to Dashboard
                        </Link>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-8">
                    <h1 className="mb-6 text-2xl font-bold">Manage Users</h1>
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-2">User</th>
                                    <th className="py-2">Deposit Wallet</th>
                                    <th className="py-2">Interest Wallet</th>
                                    <th className="py-2">Status</th>
                                    <th className="py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60">
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td className="py-3">
                                            <p className="font-medium text-white">@{u.username}</p>
                                            <p className="text-xs text-slate-400">{u.email}</p>
                                        </td>
                                        <td className="py-3 text-emerald-400">{u.deposit_wallet}</td>
                                        <td className="py-3 text-amber-400">{u.interest_wallet}</td>
                                        <td className="py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs ${
                                                    u.status
                                                        ? 'bg-emerald-500/20 text-emerald-300'
                                                        : 'bg-rose-500/20 text-rose-300'
                                                }`}
                                            >
                                                {u.status ? 'Active' : 'Banned'}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            <Form
                                                action={`/admin/users/${u.id}/toggle-status`}
                                                method="post"
                                            >
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-amber-400"
                                                    >
                                                        {u.status ? 'Ban' : 'Unban'}
                                                    </button>
                                                )}
                                            </Form>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </main>
            </div>
        </>
    );
}
