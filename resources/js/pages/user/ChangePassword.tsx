import { Form, Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

export default function ChangePassword() {
    return (
        <UserLayout>
            <Head title="Change Password" />
            <div className="row justify-content-center mt-2">
                <div className="col-lg-6">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-4">Change Password</h5>
                        <Form action="/user/change-password" method="post">
                            {({ errors, processing }) => (
                                <>
                                    <div className="form-group">
                                        <label className="text-light">Current Password</label>
                                        <input
                                            name="current_password"
                                            type="password"
                                            className="form-control"
                                            required
                                        />
                                        {errors.current_password && (
                                            <p className="text-danger small mt-1">
                                                {errors.current_password}
                                            </p>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">New Password</label>
                                        <input
                                            name="password"
                                            type="password"
                                            className="form-control"
                                            required
                                        />
                                        {errors.password && (
                                            <p className="text-danger small mt-1">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">Confirm New Password</label>
                                        <input
                                            name="password_confirmation"
                                            type="password"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning btn-block font-weight-bold"
                                    >
                                        {processing ? 'Updating...' : 'Change Password'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
