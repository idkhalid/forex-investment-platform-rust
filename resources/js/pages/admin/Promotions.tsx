import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface ToolItem {
    id: number;
    name: string;
    banner: string;
}

function resolveBannerUrl(banner: string): string {
    if (banner.startsWith('http://') || banner.startsWith('https://') || banner.startsWith('/')) {
        return banner;
    }
    return `/assets/images/promotions/${banner}`;
}

export default function AdminPromotions({ tools }: { tools: ToolItem[] }) {
    return (
        <AdminLayout title="Promotional Tools">
            <Head title="Promotional Tools" />
            <div className="row">
                <div className="col-lg-4 mb-4">
                    <div className="card b-radius--10">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Add Promotional Banner</h5>
                        </div>
                        <div className="card-body">
                            <Form
                                action="/admin/promotional-tool"
                                method="post"
                                encType="multipart/form-data"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="form-group">
                                            <label className="font-weight-bold">
                                                Banner Name <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                name="name"
                                                className="form-control"
                                                placeholder="e.g. 300x250 Referral Banner"
                                                required
                                            />
                                            {errors.name && (
                                                <small className="text-danger">{errors.name}</small>
                                            )}
                                        </div>
                                        <div className="form-group">
                                            <label className="font-weight-bold">
                                                Upload Banner Image
                                            </label>
                                            <input
                                                type="file"
                                                name="banner_file"
                                                accept=".png,.jpg,.jpeg,.gif"
                                                className="form-control"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="font-weight-bold">
                                                Or Image Path / URL
                                            </label>
                                            <input
                                                name="banner"
                                                placeholder="Optional if uploading file above"
                                                className="form-control"
                                            />
                                            {errors.banner && (
                                                <small className="text-danger">
                                                    {errors.banner}
                                                </small>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn--primary btn-block"
                                        >
                                            {processing ? 'Uploading...' : 'Add Banner'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card b-radius--10">
                        <div className="card-body p-0">
                            <div className="table-responsive--md table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Preview</th>
                                            <th>Name</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tools.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={3}>
                                                    No promotional banners found
                                                </td>
                                            </tr>
                                        ) : (
                                            tools.map((t) => (
                                                <tr key={t.id}>
                                                    <td data-label="Preview">
                                                        <img
                                                            src={resolveBannerUrl(t.banner)}
                                                            alt={t.name}
                                                            style={{
                                                                maxHeight: '60px',
                                                                borderRadius: '4px',
                                                            }}
                                                        />
                                                    </td>
                                                    <td
                                                        data-label="Name"
                                                        className="font-weight-bold"
                                                    >
                                                        {t.name}
                                                    </td>
                                                    <td data-label="Action">
                                                        <Form
                                                            action={`/admin/promotional-tool/${t.id}/remove`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="icon-btn btn--danger"
                                                                    title="Delete"
                                                                >
                                                                    <i className="las la-trash" />
                                                                </button>
                                                            )}
                                                        </Form>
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
