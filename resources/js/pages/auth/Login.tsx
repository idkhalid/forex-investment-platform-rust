import { Form, Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../../hooks/useThemeStyles';

const authStyles = [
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
}
.form-form .form-container .form-content {
    display: block;
    width: 90% !important;
    margin: auto;
    text-align: center;
    border: 4px solid #fff !important;
    padding: 25px;
    background: rgba(0, 0, 0, 0.75) !important;
    border-radius: 15px;
}
.btn-primary {
    background: #df660b !important;
    box-shadow: 0 0 0 transparent !important;
    border: none !important;
    font-size: 16px;
    color: #fff;
    padding: 13px !important;
}
input.form-control {
    border: 1px solid #7c7b80 !important;
    background: rgba(0, 0, 0, 0.5) !important;
    color: #fff !important;
    height: 55px;
    padding-left: 15px !important;
    font-size: 16px;
}
`;

export default function Login() {
    useThemeStyles(authStyles, 'form', authInlineCss);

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

                                <h5 className="d-block mx-auto mt-4 mb-3 text-white">
                                    Login into your account
                                </h5>

                                <Form action="/login" method="post" className="text-left">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            <div className="field-wrapper input">
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    name="email"
                                                    placeholder="Email Address"
                                                    required
                                                    autoFocus
                                                />
                                                {errors.email && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.email}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="field-wrapper input">
                                                <input
                                                    name="password"
                                                    type="password"
                                                    className="form-control"
                                                    placeholder="Password"
                                                    required
                                                />
                                                {errors.password && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.password}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="form-check mb-3">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    name="remember"
                                                    value="true"
                                                    id="rememberMe"
                                                />
                                                <label
                                                    className="form-check-label text-white ml-2"
                                                    htmlFor="rememberMe"
                                                >
                                                    Keep me Login
                                                </label>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary w-100"
                                            >
                                                {processing ? 'Signing In...' : 'Log In'}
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
