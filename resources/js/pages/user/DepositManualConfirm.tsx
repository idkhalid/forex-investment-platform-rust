import { Form, Head, usePage } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface DynamicFieldSpec {
    field_name: string;
    field_level: string;
    type: string;
    validation: string;
}

interface DepositManualConfirmProps {
    deposit: {
        id: number;
        amount: string;
        final_amo: string;
        method_currency: string;
    };
    gatewayName: string;
    gatewayImage: string | null;
    description: string | null;
    fields: Record<string, DynamicFieldSpec>;
}

export default function DepositManualConfirm({
    deposit,
    gatewayName,
    gatewayImage,
    description,
    fields,
}: DepositManualConfirmProps) {
    const { general } = usePage<SharedProps>().props;
    const curText = general?.cur_text ?? 'IDR';
    const [previews, setPreviews] = useState<Record<string, string>>({});

    const imgUrl =
        gatewayImage && gatewayImage.trim().length > 0
            ? `/assets/images/gateway/${gatewayImage}`
            : '/assets/images/default.png';

    const handleFilePreview = (key: string, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPreviews((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
        }
    };

    return (
        <UserLayout>
            <Head title="Deposit Confirm" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Deposit Confirm" />

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 d-block mx-auto layout-spacing">
                    <div
                        className="widget widget-account-invoice-three"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="widget-heading">
                            <div className="wallet-usr-info">
                                <img
                                    src={imgUrl}
                                    alt={gatewayName}
                                    className="rounded-circle"
                                    style={{ width: '30%', display: 'block', margin: 'auto' }}
                                />
                            </div>
                            <div className="wallet-balance">
                                <p className="d-block mx-auto text-center">{gatewayName}</p>
                            </div>
                        </div>

                        <div className="widget-amount">
                            <div className="w-a-info funds-received d-block mx-auto mt-4">
                                <span className="d-block mx-auto text-center">Deposit Confirm</span>
                            </div>
                        </div>

                        <div className="widget-content">
                            <div className="invoice-list">
                                <Form
                                    action="/user/deposit/manual"
                                    method="post"
                                    encType="multipart/form-data"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="inv-detail">
                                                {Object.keys(errors).length > 0 && (
                                                    <div className="alert alert-danger">
                                                        {Object.values(errors)[0]}
                                                    </div>
                                                )}

                                                <div className="info-detail-1">
                                                    <div className="text-center d-block mx-auto text-white">
                                                        You have requested {Number(deposit.amount)}{' '}
                                                        {curText} , Please pay{' '}
                                                        {Number(deposit.final_amo)}{' '}
                                                        {deposit.method_currency}
                                                        <br />
                                                        <br />
                                                        <b>Please follow the instruction bellow</b>
                                                        <br />
                                                        <br />
                                                        {description && (
                                                            <div
                                                                dangerouslySetInnerHTML={{
                                                                    __html: description,
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                </div>

                                                {Object.entries(fields).map(([key, spec]) => {
                                                    const req = spec.validation === 'required';
                                                    if (spec.type === 'textarea') {
                                                        return (
                                                            <div key={key} className="form-group mt-3">
                                                                <label style={{ fontSize: '12px' }}>
                                                                    {spec.field_level}{' '}
                                                                    {req && (
                                                                        <span className="text-danger">
                                                                            *
                                                                        </span>
                                                                    )}
                                                                </label>
                                                                <textarea
                                                                    name={`fields[${key}]`}
                                                                    className="form-control"
                                                                    placeholder={spec.field_level}
                                                                    rows={3}
                                                                    required={req}
                                                                />
                                                            </div>
                                                        );
                                                    }
                                                    if (spec.type === 'file') {
                                                        return (
                                                            <div key={key} className="form-group mt-3">
                                                                <label style={{ fontSize: '12px' }}>
                                                                    {spec.field_level}{' '}
                                                                    {req && (
                                                                        <span className="text-danger">
                                                                            *
                                                                        </span>
                                                                    )}
                                                                </label>
                                                                {previews[key] && (
                                                                    <img
                                                                        src={previews[key]}
                                                                        alt="Proof preview"
                                                                        className="d-block mx-auto mb-2 rounded"
                                                                        style={{
                                                                            maxWidth: '100%',
                                                                            maxHeight: '220px',
                                                                        }}
                                                                    />
                                                                )}
                                                                <input
                                                                    type="file"
                                                                    name={`files[${key}]`}
                                                                    className="form-control"
                                                                    accept="image/*"
                                                                    required={req}
                                                                    onChange={(e) =>
                                                                        handleFilePreview(key, e)
                                                                    }
                                                                />
                                                            </div>
                                                        );
                                                    }
                                                    return (
                                                        <div key={key} className="form-group mt-3">
                                                            <label style={{ fontSize: '12px' }}>
                                                                {spec.field_level}{' '}
                                                                {req && (
                                                                    <span className="text-danger">
                                                                        *
                                                                    </span>
                                                                )}
                                                            </label>
                                                            <input
                                                                type="text"
                                                                name={`fields[${key}]`}
                                                                className="form-control"
                                                                placeholder={spec.field_level}
                                                                autoComplete="off"
                                                                required={req}
                                                            />
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="inv-action text-center">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn-primary"
                                                    style={{
                                                        width: '150px',
                                                        padding: '10px',
                                                        marginTop: '10px',
                                                    }}
                                                >
                                                    {processing ? 'Submitting...' : 'Pay Now'}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
