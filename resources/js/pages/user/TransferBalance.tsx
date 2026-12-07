import { Form, Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface TransferBalanceProps {
    enabled: boolean;
    fixedCharge: string;
    percentCharge: string;
}

export default function TransferBalance({
    enabled,
    fixedCharge,
    percentCharge,
}: TransferBalanceProps) {
    return (
        <UserLayout>
            <Head title="Transfer Balance" />
            <div className="row justify-content-center mt-3">
                <div className="col-lg-6">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-2">Transfer Balance</h5>
                        <p className="text-muted small mb-4">
                            Fee: {fixedCharge} + {percentCharge}%
                        </p>
                        {!enabled ? (
                            <div className="alert alert-warning">
                                Balance transfer is currently disabled.
                            </div>
                        ) : (
                            <Form action="/user/transfer-balance" method="post">
                                {({ errors, processing }) => (
                                    <>
                                        <div className="form-group">
                                            <label className="text-light">Recipient Username</label>
                                            <input
                                                name="username"
                                                type="text"
                                                className="form-control"
                                                required
                                            />
                                            {errors.username && (
                                                <p className="text-danger small mt-1">
                                                    {errors.username}
                                                </p>
                                            )}
                                        </div>
                                        <div className="form-group">
                                            <label className="text-light">Amount</label>
                                            <input
                                                name="amount"
                                                type="text"
                                                className="form-control"
                                                required
                                            />
                                            {errors.amount && (
                                                <p className="text-danger small mt-1">
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-warning btn-block font-weight-bold"
                                        >
                                            {processing ? 'Transferring...' : 'Transfer Balance'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
