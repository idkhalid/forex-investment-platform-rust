import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface ToolItem {
    id: number;
    name: string;
    banner: string;
}

export default function AdminPromotions({ tools }: { tools: ToolItem[] }) {
    return (
        <AdminLayout>
            <Head title="Promotional Tools" />
            <div className="row">
                <div className="col-lg-4 mb-3">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Add Promotional Banner</h5>
                        <Form action="/admin/promotional-tool" method="post">
                            {({ processing }) => (
                                <>
                                    <div className="form-group">
                                        <label className="text-light">Banner Name</label>
                                        <input
                                            name="name"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">Banner Image URL / Path</label>
                                        <input
                                            name="banner"
                                            defaultValue="/assets/images/frontend/banner/5fce371bad7db1607350043.jpg"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning btn-block font-weight-bold"
                                    >
                                        Add Banner
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Active Banners</h5>
                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Banner Path</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tools.map((t) => (
                                    <tr key={t.id}>
                                        <td>{t.name}</td>
                                        <td className="small">{t.banner}</td>
                                        <td>
                                            <Form
                                                action={`/admin/promotional-tool/${t.id}/remove`}
                                                method="post"
                                            >
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="btn btn-sm btn-danger"
                                                    >
                                                        Remove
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
        </AdminLayout>
    );
}
