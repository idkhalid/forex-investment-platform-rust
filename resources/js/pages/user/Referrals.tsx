import { Head } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface ReferredUser {
    id: number;
    firstname: string | null;
    lastname: string | null;
    username: string;
    created_at: string;
}

interface ReferralsProps {
    referralCode: string;
    referredUsers: ReferredUser[];
}

export default function Referrals({ referredUsers }: ReferralsProps) {
    return (
        <UserLayout>
            <Head title="My referred Users" />
            <div className="row layout-top-spacing" id="cancel-row">
                <UserBreadcrumb title="My referred Users" />

                <div className="col-xl-12 col-lg-12 col-sm-12 layout-spacing">
                    <div
                        className="widget-content widget-content-area br-6"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="table-responsive">
                            <table
                                id="zero-config"
                                className="table dt-table-hover text-white"
                                style={{ width: '100%' }}
                            >
                                <thead>
                                    <tr>
                                        <th>SL</th>
                                        <th>Fullname</th>
                                        <th>Joined At</th>
                                    </tr>
                                </thead>
                                <tbody className="list">
                                    {referredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="text-center text-muted">
                                                No result found
                                            </td>
                                        </tr>
                                    ) : (
                                        referredUsers.map((u, idx) => {
                                            const full = [u.firstname, u.lastname]
                                                .filter(Boolean)
                                                .join(' ')
                                                .trim();
                                            return (
                                                <tr key={u.id}>
                                                    <td>{idx + 1}</td>
                                                    <td>{full || u.username}</td>
                                                    <td>
                                                        {new Date(
                                                            u.created_at,
                                                        ).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
