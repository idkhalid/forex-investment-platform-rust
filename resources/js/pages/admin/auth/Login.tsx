import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useThemeStyles } from '../../../hooks/useThemeStyles';
import type { SharedProps } from '../../../types';

const adminLoginStyles = [
    '/assets/admin/css/vendor/bootstrap.min.css',
    '/assets/admin/css/all.min.css',
    '/assets/admin/css/line-awesome.min.css',
    '/assets/admin/css/app.css',
];

export default function AdminLogin() {
    useThemeStyles(adminLoginStyles, '');
    const { general } = usePage<SharedProps>().props;
    const sitename = general?.sitename ?? 'Auto Trading';

    return (
        <>
            <Head title={`${sitename} - Admin Login`} />
            <div className="page-wrapper default-version">
                <div
                    className="form-area bg_img"
                    style={{ backgroundImage: "url('/assets/admin/images/1.jpg')" }}
                >
                    <div className="form-wrapper">
                        <h4 className="logo-text mb-15">
                            Welcome to <strong>{sitename}</strong>
                        </h4>
                        <p>Admin Login to {sitename} dashboard</p>
                        <Form action="/admin/login" method="post" className="cmn-form mt-30">
                            {({ errors, processing }) => (
                                <>
                                    <div className="form-group">
                                        <label htmlFor="username">Username</label>
                                        <input
                                            type="text"
                                            name="username"
                                            className="form-control b-radius--capsule"
                                            id="username"
                                            placeholder="Enter your username"
                                            required
                                            autoFocus
                                        />
                                        <i className="las la-user input-icon" />
                                        {(errors.username || errors.email) && (
                                            <small className="text-danger d-block mt-1">
                                                {errors.username ?? errors.email}
                                            </small>
                                        )}
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="pass">Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            className="form-control b-radius--capsule"
                                            id="pass"
                                            placeholder="Enter your password"
                                            required
                                        />
                                        <i className="las la-lock input-icon" />
                                        {errors.password && (
                                            <small className="text-danger d-block mt-1">
                                                {errors.password}
                                            </small>
                                        )}
                                    </div>

                                    <div className="form-group d-flex justify-content-between align-items-center">
                                        <Link
                                            href="/password/reset"
                                            className="text-muted text--small"
                                        >
                                            <i className="las la-lock mr-1" />
                                            Forgot password?
                                        </Link>
                                    </div>

                                    <div className="form-group">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="submit-btn mt-25 b-radius--capsule"
                                        >
                                            {processing ? 'Signing in...' : 'Login'}{' '}
                                            <i className="las la-sign-in-alt" />
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </>
    );
}
