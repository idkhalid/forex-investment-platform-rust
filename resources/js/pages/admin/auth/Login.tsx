import { Form, Head } from '@inertiajs/react';
import { useThemeStyles } from '../../../hooks/useThemeStyles';

const authStyles = [
    '/assets/templates/cork/bootstrap/css/bootstrap.min.css',
    '/assets/templates/cork/css/plugins.css',
    '/assets/templates/cork/css/authentication/form-2.css',
];

const authInlineCss = `
body {
    background: #1b1e24 !important;
}
.form-form .form-container .form-content {
    background: #232529 !important;
    border: 1px solid #3b3f5c !important;
    border-radius: 12px;
}
.btn-primary {
    background: #ff9901 !important;
    border: none !important;
    color: #000 !important;
    font-weight: 700;
}
`;

export default function AdminLogin() {
    useThemeStyles(authStyles, 'form', authInlineCss);

    return (
        <>
            <Head title="Admin Sign In" />
            <div className="form-container outer">
                <div className="form-form">
                    <div className="form-form-wrap">
                        <div className="form-container">
                            <div className="form-content">
                                <img
                                    src="/assets/images/logoIcon/logo.png"
                                    alt="logo"
                                    style={{ width: '180px' }}
                                    className="mb-3"
                                />
                                <h4 className="text-white">Admin Panel</h4>
                                <p className="text-muted mb-4">Authorized administrators only</p>

                                <Form action="/admin/login" method="post" className="text-left">
                                    {({ errors, processing }) => (
                                        <div className="form">
                                            <div className="field-wrapper input">
                                                <label htmlFor="email">ADMIN EMAIL</label>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    className="form-control"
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
                                                <label htmlFor="password">PASSWORD</label>
                                                <input
                                                    id="password"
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

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary w-100"
                                            >
                                                {processing ? 'Signing In...' : 'Sign In to Admin'}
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
