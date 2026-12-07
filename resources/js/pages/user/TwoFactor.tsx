import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface TwoFactorProps {
    enabled: boolean;
    secret: string;
    qrCodeUrl: string;
}

export default function TwoFactor({ enabled, secret, qrCodeUrl }: TwoFactorProps) {
    const [copied, setCopied] = useState(false);
    const [showEnableModal, setShowEnableModal] = useState(false);
    const [showDisableModal, setShowDisableModal] = useState(false);

    const copySecret = () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(secret);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <UserLayout>
            <Head title="Two Factor" />
            <div className="row layout-top-spacing">
                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing">
                    <div className="widget-content widget-content-area br-6 cork-card p-3">
                        <div className="card bg-transparent border-0">
                            <h5 className="card-header text-white border-secondary">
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
                                                onClick={copySecret}
                                                className="input-group-text btn btn-primary"
                                            >
                                                <i className="fa fa-copy mr-1" />
                                                {copied ? 'Copied' : 'Copy'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-group mx-auto text-center">
                                    <img className="mx-auto" src={qrCodeUrl} alt="2FA QR Code" />
                                </div>

                                <div className="form-group mx-auto text-center">
                                    {enabled ? (
                                        <button
                                            type="button"
                                            onClick={() => setShowDisableModal(true)}
                                            className="btn btn-block btn-lg btn-danger"
                                        >
                                            Disable Two Factor Authenticator
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setShowEnableModal(true)}
                                            className="btn btn-lg btn-warning mt-3 mb-1 font-weight-bold"
                                        >
                                            Enable Two Factor Authenticator
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12 col-12 layout-spacing">
                    <div className="cork-card p-3">
                        <div className="card bg-transparent border-0">
                            <h5 className="card-header text-white border-secondary">
                                Google Authenticator
                            </h5>
                            <div className="card-body">
                                <h6 className="text-uppercase text-white">
                                    Use Google Authenticator to Scan the QR code or use the code
                                </h6>
                                <hr className="border-secondary" />
                                <p className="text-light">
                                    Google Authenticator is a multifactor app for mobile devices. It
                                    generates timed codes used during the 2-step verification
                                    process.
                                </p>
                                <a
                                    className="btn btn-md btn-warning mt-3 font-weight-bold"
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

            {showEnableModal && (
                <div
                    className="modal d-block"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                    role="dialog"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content cork-card">
                            <div className="modal-header border-secondary">
                                <h5 className="modal-title text-white">Verify your OTP</h5>
                                <button
                                    type="button"
                                    className="close text-white"
                                    onClick={() => setShowEnableModal(false)}
                                >
                                    &times;
                                </button>
                            </div>
                            <Form
                                action="/user/twofactor/enable"
                                method="post"
                                onSuccess={() => setShowEnableModal(false)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <input type="hidden" name="key" value={secret} />
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="code"
                                                    placeholder="Enter Google Authenticator Code"
                                                    required
                                                />
                                                {errors.code && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.code}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="modal-footer border-secondary">
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => setShowEnableModal(false)}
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

            {showDisableModal && (
                <div
                    className="modal d-block"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                    role="dialog"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content cork-card">
                            <div className="modal-header border-secondary">
                                <h5 className="modal-title text-white">Verify your OTP to Disable</h5>
                                <button
                                    type="button"
                                    className="close text-white"
                                    onClick={() => setShowDisableModal(false)}
                                >
                                    &times;
                                </button>
                            </div>
                            <Form
                                action="/user/twofactor/disable"
                                method="post"
                                onSuccess={() => setShowDisableModal(false)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="code"
                                                    placeholder="Enter Google Authenticator Code"
                                                    required
                                                />
                                                {errors.code && (
                                                    <p className="text-danger small mt-1">
                                                        {errors.code}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="modal-footer border-secondary">
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                onClick={() => setShowDisableModal(false)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-danger"
                                            >
                                                {processing ? 'Disabling...' : 'Disable 2FA'}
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
