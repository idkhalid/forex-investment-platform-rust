import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface TwoFactorProps {
    enabled: boolean;
    secret: string;
    qrCodeUrl: string;
}

export default function TwoFactor({ enabled, secret, qrCodeUrl }: TwoFactorProps) {
    const [copied, setCopied] = useState(false);
    const [modalOpen, setModalOpen] = useState<'enable' | 'disable' | null>(null);

    const handleCopy = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(secret);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const cardStyle = {
        background: '#1f1f1f',
        borderRadius: '5px',
        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
        border: '1px solid #333333',
    };

    return (
        <UserLayout>
            <Head title="Two Factor" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Two Factor" />

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    <div className="row">
                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing">
                            <div className="card text-white" style={cardStyle}>
                                <h5
                                    className="card-header"
                                    style={{ background: '#262626', borderColor: '#333333' }}
                                >
                                    Two Factor Authenticator
                                </h5>
                                <div className="card-body">
                                    <div className="form-group">
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                value={secret}
                                                className="form-control form-control-lg"
                                                readOnly
                                            />
                                            <div className="input-group-append">
                                                <button
                                                    type="button"
                                                    onClick={handleCopy}
                                                    className="input-group-text copytext"
                                                    style={{ background: '#333333' }}
                                                >
                                                    <i className="fa fa-copy mr-1" />
                                                    {copied ? 'Copied' : ''}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="form-group mx-auto text-center">
                                        <img
                                            className="mx-auto bg-white p-2 rounded"
                                            src={qrCodeUrl}
                                            alt="2FA QR Code"
                                        />
                                    </div>

                                    <div className="form-group mx-auto text-center">
                                        {enabled ? (
                                            <button
                                                type="button"
                                                onClick={() => setModalOpen('disable')}
                                                className="btn btn-block btn-lg btn-danger"
                                            >
                                                Disable Two Factor Authenticator
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setModalOpen('enable')}
                                                className="btn btn-primary btn-lg mt-3 mb-1"
                                            >
                                                Enable Two Factor Authenticator
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing">
                            <div className="card text-white" style={cardStyle}>
                                <h5
                                    className="card-header"
                                    style={{ background: '#262626', borderColor: '#333333' }}
                                >
                                    Google Authenticator
                                </h5>
                                <div className="card-body">
                                    <h5 className="text-uppercase">
                                        Use Google Authenticator to Scan the QR code or use the code
                                    </h5>
                                    <hr style={{ borderColor: '#333333' }} />
                                    <p className="text-muted">
                                        Google Authenticator is a multifactor app for mobile
                                        devices. It generates timed codes used during the 2-step
                                        verification process. To use Google Authenticator, install
                                        the Google Authenticator application on your mobile device.
                                    </p>
                                    <a
                                        className="btn btn-primary btn-md mt-3"
                                        href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2&hl=en"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        DOWNLOAD APP
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {modalOpen === 'enable' && (
                <div
                    className="modal fade show d-block"
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h4 className="modal-title">Verify your OTP</h4>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setModalOpen(null)}
                                >
                                    &times;
                                </button>
                            </div>
                            <Form
                                action="/user/twofactor/enable"
                                method="post"
                                onSuccess={() => setModalOpen(null)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            {errors.code && (
                                                <div className="alert alert-danger">
                                                    {errors.code}
                                                </div>
                                            )}
                                            <div className="form-group">
                                                <input type="hidden" name="key" value={secret} />
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="code"
                                                    placeholder="Enter Google Authenticator Code"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => setModalOpen(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                {processing ? 'Verifying...' : 'Verify'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}

            {modalOpen === 'disable' && (
                <div
                    className="modal fade show d-block"
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h4 className="modal-title">Verify your OTP disable</h4>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setModalOpen(null)}
                                >
                                    &times;
                                </button>
                            </div>
                            <Form
                                action="/user/twofactor/disable"
                                method="post"
                                onSuccess={() => setModalOpen(null)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            {errors.code && (
                                                <div className="alert alert-danger">
                                                    {errors.code}
                                                </div>
                                            )}
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="code"
                                                    placeholder="Enter Google Authenticator Code"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => setModalOpen(null)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary"
                                            >
                                                {processing ? 'Verifying...' : 'Verify'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}
        </UserLayout>
    );
}
