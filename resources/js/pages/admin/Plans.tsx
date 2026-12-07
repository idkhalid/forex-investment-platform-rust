import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface AdminPlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    interest: string;
    times: number;
    status: boolean;
}

export default function AdminPlans({ plans }: { plans: AdminPlanItem[] }) {
    return (
        <AdminLayout>
            <Head title="Manage Plans" />
            <div className="row">
                <div className="col-lg-4 mb-3">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Create Plan</h5>
                        <Form action="/admin/plans" method="post">
                            {({ processing }) => (
                                <>
                                    <div className="form-group">
                                        <input
                                            name="name"
                                            placeholder="Plan Name"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="row">
                                        <div className="col-6 form-group">
                                            <input
                                                name="minimum"
                                                placeholder="Minimum"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="col-6 form-group">
                                            <input
                                                name="maximum"
                                                placeholder="Maximum"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-4 form-group">
                                            <input
                                                name="interest"
                                                placeholder="Rate %"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="col-4 form-group">
                                            <input
                                                name="times"
                                                type="number"
                                                defaultValue={24}
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="col-4 form-group">
                                            <input
                                                name="repeat_time"
                                                type="number"
                                                defaultValue={10}
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning btn-block font-weight-bold"
                                    >
                                        Create Plan
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Investment Plans</h5>
                        <div className="table-responsive">
                            <table className="table table-dark table-striped mb-0">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Range</th>
                                        <th>Interest</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {plans.map((p) => (
                                        <tr key={p.id}>
                                            <td>{p.name}</td>
                                            <td>
                                                {p.minimum} - {p.maximum}
                                            </td>
                                            <td className="text-warning">
                                                {p.interest}% / {p.times}h
                                            </td>
                                            <td>{p.status ? 'Active' : 'Inactive'}</td>
                                            <td>
                                                <Form
                                                    action={`/admin/plans/${p.id}/toggle-status`}
                                                    method="post"
                                                >
                                                    {({ processing }) => (
                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="btn btn-sm btn-outline-warning"
                                                        >
                                                            Toggle
                                                        </button>
                                                    )}
                                                </Form>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
