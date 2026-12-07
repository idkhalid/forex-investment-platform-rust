import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import type { SharedProps } from '../../types';

const authStyles = [
    'https://fonts.googleapis.com/css?family=Nunito:400,600,700',
    '/assets/templates/cork/bootstrap/css/bootstrap.min.css',
    '/assets/templates/cork/css/plugins.css',
    '/assets/templates/cork/css/authentication/form-2.css',
];

const authInlineCss = `
body {
    width: 100%;
    height: 100%;
    display: block;
    margin: auto;
    background: url(/assets/images/frontend/login/5fce3a1188a8616073508055.jpg) no-repeat fixed center !important;
    background-size: cover !important;
    color: #fff;
    font-family: 'Nunito', sans-serif;
}
.form-form .form-form-wrap {
    height: auto !important;
    min-height: 70vh !important;
    padding: 40px 0;
}
.form-form .form-container .form-content {
    display: block;
    width: 90% !important;
    max-width: 480px;
    margin: auto;
    text-align: center;
    border: 4px solid #fff !important;
    padding: 25px;
    background: rgba(0, 0, 0, 0.7) !important;
    border-radius: 15px;
}
.btn-primary {
    background: #df660b !important;
    box-shadow: 0 0 0 transparent !important;
    border: none !important;
    font-size: 16px;
    color: #fff !important;
    padding: 13px !important;
}
input.form-control {
    border: 1px solid #7c7b80 !important;
    background: rgba(0, 0, 0, 0.5) !important;
    color: #fff !important;
    height: 60px;
    padding-left: 15px !important;
    font-size: 16px;
}
`;

export default function ForgotPassword() {
    useThemeStyles(authStyles, 'form', authInlineCss);
    const { status } = usePage<SharedProps>().props;

    return (
        <>
            <Head title="Reset Password" />
            <div className="form-container outer">
                <div className="form-form">
                    <div className="form-form-wrap">
                        <div className="form-container">
                            <div className="form-content">
                                <Link href="/">
                                    <img
                                        src="/assets/images/logoIcon/logo.png"
                                        className="navbar-logo"
                                        alt="logo"
                                        style={{ width: '200px' }}
                                    />
                                </Link>
                                <Link
                                    href="/login"
                                    className="btn btn-primary w-100 mt-4 d-block mx-auto"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="btn btn-primary w-100 my-2 d-block mx-auto"
                                >
                                    Register
                                </Link>

                                <h5 className="d-block mx-auto mt-4 mb-3 text-white">
                                    Reset Password
                                </h5>

                                {typeof status === 'string' && status.length > 0 && (
                                    <div className="alert alert-success text-left">{status}</div>
                                )}

                                <Form action="/password/email" method="post" className="text-left">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            {errors.email && (
                                                <div className="alert alert-danger">
                                                    {errors.email}
                                                </div>
                                            )}
                                            <div className="form-group">
                                                <label className="text-white">Email Address</label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    className="form-control"
                                                    placeholder="Email Address"
                                                    required
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary w-100 mt-3"
                                            >
                                                {processing
                                                    ? 'Sending...'
                                                    : 'Send Password Reset Code'}
                                            </button>
                                        </div>
                                    )}
                                </Form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
