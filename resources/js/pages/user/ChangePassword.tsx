import { Form, Head } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

export default function ChangePassword() {
    return (
        <UserLayout>
            <Head title="Change Password" />
            <div className="row layout-top-spacing px-3" id="cancel-row">
                <UserBreadcrumb title="Change Password" />

                <div
                    className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 mt-3 p-0 layout-spacing"
                    style={{
                        background: '#1f1f1f',
                        borderRadius: '5px',
                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                    }}
                >
                    <div className="head pt-4 px-3">
                        <h5>Change Password</h5>
                    </div>
                    <hr style={{ border: 'none', borderBottom: '1px solid #4e4e4e' }} />

                    <Form
                        action="/user/change-password"
                        method="post"
                        className="section px-3 pb-3"
                    >
                        {({ errors, processing }) => (
                            <div className="info">
                                {Object.keys(errors).length > 0 && (
                                    <div className="alert alert-danger">
                                        {Object.values(errors)[0]}
                                    </div>
                                )}
                                <div className="row">
                                    <div className="col-12">
                                        <div className="form-group">
                                            <label>Enter Old Password</label>
                                            <input
                                                type="password"
                                                name="current_password"
                                                className="form-control"
                                                placeholder="Old Password"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="col-sm-6 col-12">
                                        <div className="form-group">
                                            <label>Enter New Password</label>
                                            <input
                                                type="password"
                                                name="password"
                                                className="form-control"
                                                placeholder="Enter New Password"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="col-sm-6 col-12">
                                        <div className="form-group">
                                            <label>Re-type Password</label>
                                            <input
                                                type="password"
                                                name="password_confirmation"
                                                className="form-control"
                                                placeholder="Re-type Password"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group mt-3">
                                    <button
                                        className="btn btn-primary w-100 d-block mx-auto"
                                        type="submit"
                                        disabled={processing}
                                    >
                                        {processing ? 'Updating...' : 'Update'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </Form>
                </div>
            </div>
        </UserLayout>
    );
}
