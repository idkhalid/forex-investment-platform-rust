import { Form, Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../../hooks/useThemeStyles';

interface RegisterProps {
    referral: string | null;
}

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
    background: url(/assets/images/frontend/register/5fce3a4f5d06e1607350863.jpg) no-repeat fixed center !important;
    background-size: cover !important;
}
.form-form .form-container .form-content {
    display: block;
    width: 90% !important;
    margin: 25px auto;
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
    height: 50px;
    padding-left: 15px !important;
    font-size: 15px;
}
`;

export default function Register({ referral }: RegisterProps) {
    useThemeStyles(authStyles, 'form', authInlineCss);

    return (
        <>
            <Head title="Create Account" />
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

                                <div className="mt-4 d-flex gap-2">
                                    <Link href="/login" className="btn btn-primary w-100 mr-2">
                                        Login
                                    </Link>
                                    <Link href="/register" className="btn btn-primary w-100">
                                        Register
                                    </Link>
                                </div>

                                <h5 className="d-block mx-auto mt-4 mb-3 text-white">
                                    Create your account
                                </h5>

                                <Form action="/register" method="post" className="text-left">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            {referral && (
                                                <div className="field-wrapper input">
                                                    <input
                                                        name="referral"
                                                        type="text"
                                                        defaultValue={referral}
                                                        readOnly
                                                        className="form-control"
                                                    />
                                                </div>
                                            )}

                                            <div className="row">
                                                <div className="col-md-6 field-wrapper input">
                                                    <input
                                                        name="firstname"
                                                        type="text"
                                                        placeholder="First Name"
                                                        className="form-control"
                                                        required
                                                    />
                                                    {errors.firstname && (
                                                        <p className="text-danger small mt-1">
                                                            {errors.firstname}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-md-6 field-wrapper input">
                                                    <input
                                                        name="lastname"
                                                        type="text"
                                                        placeholder="Last Name"
                                                        className="form-control"
                                                        required
                                                    />
                                                    {errors.lastname && (
                                                        <p className="text-danger small mt-1">
                                                            {errors.lastname}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="field-wrapper input">
                                                <input
                                                    name="username"
                                                    type="text"
                                                    placeholder="Username"
                                                    className="form-control"
                                                    required
                                                />
                                                {errors.username && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.username}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="field-wrapper input">
                                                <input
                                                    name="email"
                                                    type="email"
                                                    placeholder="Email Address"
                                                    className="form-control"
                                                    required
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
                                                    placeholder="Password"
                                                    className="form-control"
                                                    required
                                                />
                                                {errors.password && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.password}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="field-wrapper input">
                                                <input
                                                    name="password_confirmation"
                                                    type="password"
                                                    placeholder="Confirm Password"
                                                    className="form-control"
                                                    required
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary w-100"
                                            >
                                                {processing
                                                    ? 'Creating Account...'
                                                    : 'Create Account'}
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
