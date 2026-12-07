import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useThemeStyles } from '../../hooks/useThemeStyles';
import type { SharedProps } from '../../types';

const authStyles = [
    'https://fonts.googleapis.com/css?family=Nunito:400,600,700',
    '/assets/templates/cork/bootstrap/css/bootstrap.min.css',
    '/assets/templates/cork/css/plugins.css',
    '/assets/templates/cork/css/authentication/form-2.css',
    '/assets/templates/cork/css/forms/theme-checkbox-radio.css',
    '/assets/templates/cork/css/forms/switches.css',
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
input.form-control::placeholder {
    font-size: 16px !important;
    opacity: 0.5;
}
input.form-control {
    border: 1px solid #7c7b80 !important;
    background: rgba(0, 0, 0, 0.5) !important;
    color: #fff !important;
    height: 60px;
    padding-left: 15px !important;
    font-size: 16px;
}
input[type=checkbox] {
    transform: scale(1.5);
    padding: 5px;
    background: none !important;
}
.alert {
    text-align: left !important;
    margin: auto 0 15px 0 !important;
}
`;

export default function Login() {
    useThemeStyles(authStyles, 'form', authInlineCss);
    const { status } = usePage<SharedProps>().props;
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Sign In" />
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
                                <Link
                                    href="/password/reset"
                                    className="btn btn-primary w-100 d-block mx-auto"
                                >
                                    Forgot Password
                                </Link>

                                <h5 className="d-block mx-auto mt-5 mb-3 text-white">
                                    Login into your account
                                </h5>

                                {typeof status === 'string' && status.length > 0 && (
                                    <div className="alert alert-success">{status}</div>
                                )}

                                <Form action="/login" method="post" className="text-left">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            {(errors.username || errors.email) && (
                                                <div className="alert alert-danger">
                                                    {errors.username || errors.email}
                                                </div>
                                            )}

                                            <div id="username-field" className="field-wrapper input mb-3">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="username"
                                                    placeholder="Username"
                                                    autoComplete="off"
                                                    required
                                                />
                                            </div>

                                            <div
                                                id="password-field"
                                                className="field-wrapper input position-relative mb-3"
                                            >
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    className="form-control"
                                                    placeholder="Password"
                                                    required
                                                />
                                                <svg
                                                    onClick={() => setShowPassword((v) => !v)}
                                                    style={{
                                                        position: 'absolute',
                                                        right: '15px',
                                                        top: '18px',
                                                        cursor: 'pointer',
                                                    }}
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="#ffffff"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    id="toggle-password"
                                                    className="feather feather-eye"
                                                >
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                    <circle cx="12" cy="12" r="3" />
                                                </svg>
                                                {errors.password && (
                                                    <small className="text-danger">
                                                        {errors.password}
                                                    </small>
                                                )}
                                            </div>

                                            <div className="form-check mb-3 ml-1">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    name="remember"
                                                    id="flexCheckDefault"
                                                />
                                                <label
                                                    className="form-check-label text-white ml-2"
                                                    htmlFor="flexCheckDefault"
                                                >
                                                    Keep me Login
                                                </label>
                                            </div>

                                            <div className="d-sm-flex justify-content-between mt-3">
                                                <div className="field-wrapper w-100">
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="btn btn-primary w-50"
                                                    >
                                                        {processing ? 'Signing In...' : 'Log In'}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="mt-3">
                                                <Link
                                                    href="/admin/login"
                                                    className="text-muted small"
                                                >
                                                    Admin Login
                                                </Link>
                                            </div>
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
