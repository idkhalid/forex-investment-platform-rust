import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface LoginLogItem {
    id: number;
    user_id: number;
    username: string;
    user_ip: string | null;
    browser: string | null;
    os: string | null;
    country: string | null;
    city: string | null;
    created_at: string;
}

export default function AdminLoginHistory({ logs }: { logs: LoginLogItem[] }) {
    return (
        <AdminLayout title="User Login History">
            <Head title="User Login History" />
            <div className="row">
                <div className="col-lg-12">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>User</th>
                                            <th>IP</th>
                                            <th>Location</th>
                                            <th>Browser | OS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={5}>
                                                    No login logs found
                                                </td>
                                            </tr>
                                        ) : (
                                            logs.map((l) => (
                                                <tr key={l.id}>
                                                    <td data-label="Date">{l.created_at}</td>
                                                    <td data-label="User">
                                                        <Link
                                                            href={`/admin/user/detail/${l.user_id}`}
                                                        >
                                                            @{l.username}
                                                        </Link>
                                                    </td>
                                                    <td data-label="IP">{l.user_ip ?? '-'}</td>
                                                    <td data-label="Location">
                                                        {[l.city, l.country]
                                                            .filter(Boolean)
                                                            .join(', ') || '-'}
                                                    </td>
                                                    <td data-label="Browser | OS">
                                                        {l.browser ?? '-'} | {l.os ?? '-'}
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
