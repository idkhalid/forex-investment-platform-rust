import { Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminStats {
    totalUsers: number;
    totalPlans: number;
    activeInvests: number;
    totalTrades: number;
}

export default function AdminDashboard({ stats }: { stats: AdminStats }) {
    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />
            <div className="row layout-top-spacing">
                <div className="col-md-3 col-sm-6 mb-4">
                    <div className="cork-card p-4">
                        <div className="small text-muted text-uppercase">Total Users</div>
                        <h2 className="text-white mt-2 mb-0">{stats.totalUsers}</h2>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6 mb-4">
                    <div className="cork-card p-4">
                        <div className="small text-muted text-uppercase">Investment Plans</div>
                        <h2 className="text-warning mt-2 mb-0">{stats.totalPlans}</h2>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6 mb-4">
                    <div className="cork-card p-4">
                        <div className="small text-muted text-uppercase">Active Invests</div>
                        <h2 className="text-success mt-2 mb-0">{stats.activeInvests}</h2>
                    </div>
                </div>
                <div className="col-md-3 col-sm-6 mb-4">
                    <div className="cork-card p-4">
                        <div className="small text-muted text-uppercase">Total Trades</div>
                        <h2 className="text-info mt-2 mb-0">{stats.totalTrades}</h2>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
