import { Form, Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../../hooks/useThemeStyles';

interface RegisterProps {
    referral: string | null;
}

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

export default function Register({ referral }: RegisterProps) {
    useThemeStyles(authStyles, 'form', authInlineCss);

    return (
        <>
            <Head title="Sign Up" />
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
                                    Register your account
                                </h5>

                                {referral && (
                                    <div className="alert alert-info">
                                        Referred by: <strong>{referral}</strong>
                                    </div>
                                )}

                                <Form action="/register" method="post" className="text-left mt-4">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            {referral && (
                                                <input
                                                    type="hidden"
                                                    name="referral"
                                                    value={referral}
                                                />
                                            )}

                                            {Object.keys(errors).length > 0 && (
                                                <div className="alert alert-danger">
                                                    {Object.values(errors)[0]}
                                                </div>
                                            )}

                                            <div className="form-group">
                                                <div className="input-group">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="fullname"
                                                        placeholder="Enter your name"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <div className="input-group">
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control"
                                                        placeholder="Enter your email address"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <div className="input-group">
                                                    <input
                                                        type="text"
                                                        name="username"
                                                        className="form-control"
                                                        placeholder="Enter your username"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <div className="input-group">
                                                    <input
                                                        type="password"
                                                        name="password"
                                                        className="form-control"
                                                        placeholder="Enter your password"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <div className="input-group">
                                                    <input
                                                        type="password"
                                                        name="password_confirmation"
                                                        className="form-control"
                                                        placeholder="Confirm Password"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="field-wrapper terms_condition mb-3">
                                                <div className="form-check ml-1">
                                                    <input
                                                        type="checkbox"
                                                        name="terms"
                                                        id="termsCheck"
                                                        className="form-check-input"
                                                        required
                                                    />
                                                    <label
                                                        htmlFor="termsCheck"
                                                        className="form-check-label text-white ml-2"
                                                    >
                                                        I agree to the{' '}
                                                        <Link href="/" className="text-warning">
                                                            terms and conditions
                                                        </Link>
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="d-sm-flex justify-content-between">
                                                <div className="field-wrapper">
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="btn btn-primary"
                                                    >
                                                        {processing ? 'Registering...' : 'Register'}
                                                    </button>
                                                </div>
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
