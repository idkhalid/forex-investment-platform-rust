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

interface WithdrawPreviewProps {
    withdraw: {
        id: number;
        amount: string;
        charge: string;
        rate: string;
        final_amount: string;
        currency: string;
    };
    method: {
        name: string;
        description: string | null;
    } | null;
    fields: Record<string, DynamicFieldSpec>;
    currentBalance: string;
    balanceAfter: string;
}

export default function WithdrawPreview({
    withdraw,
    method,
    fields,
    currentBalance,
    balanceAfter,
}: WithdrawPreviewProps) {
    const { general } = usePage<SharedProps>().props;
    const curText = general?.cur_text ?? 'IDR';
    const [previews, setPreviews] = useState<Record<string, string>>({});

    const handleFilePreview = (key: string, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPreviews((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
        }
    };

    const summaryRows = [
        { label: 'Current Balance', value: `${Number(currentBalance)} ${curText}` },
        { label: 'Request Balance', value: `${Number(withdraw.amount)} ${curText}` },
        { label: 'Withdrawal Charge', value: `${Number(withdraw.charge)} ${curText}` },
        {
            label: 'Conversion Rate',
            value: `1 ${curText} = ${Number(withdraw.rate)} ${withdraw.currency}`,
        },
        {
            label: 'You Will Get',
            value: `${Number(withdraw.final_amount)} ${withdraw.currency}`,
        },
        { label: 'Balance Will be', value: `${Number(balanceAfter)} ${curText}` },
    ];

    return (
        <UserLayout>
            <Head title="Withdraw Preview" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Withdraw Preview" />

                <div className="col-xl-4 col-lg-4 col-md-5 col-sm-12 col-12 layout-spacing">
                    <div
                        className="widget widget-three p-3"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="widget-heading">
                            <h5>Withdraw Preview</h5>
                        </div>
                        <div className="widget-content">
                            <div className="order-summary">
                                {summaryRows.map((row) => (
                                    <div key={row.label} className="summary-list summary-profit mb-2">
                                        <div className="summery-info d-flex align-items-center justify-content-between py-2 border-bottom border-secondary">
                                            <span className="text-muted">{row.label}</span>
                                            <strong className="text-white">{row.value}</strong>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-8 col-lg-8 col-md-7 col-sm-12 col-12 layout-spacing">
                    <div
                        className="widget widget-three p-3"
                        style={{
                            background: '#1f1f1f',
                            borderRadius: '5px',
                            boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                        }}
                    >
                        <div className="widget-heading">
                            <h5 className="d-block">Withdraw Info ({method?.name})</h5>
                        </div>
                        {method?.description && (
                            <div
                                className="d-block text-white mb-2"
                                dangerouslySetInnerHTML={{ __html: method.description }}
                            />
                        )}
                        <div className="widget-content">
                            <div className="order-summary d-block mt-3">
                                <Form
                                    action="/user/withdraw/preview"
                                    method="post"
                                    encType="multipart/form-data"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            {Object.keys(errors).length > 0 && (
                                                <div className="alert alert-danger">
                                                    {Object.values(errors)[0]}
                                                </div>
                                            )}

                                            {Object.entries(fields).map(([key, spec]) => {
                                                const req = spec.validation === 'required';
                                                if (spec.type === 'textarea') {
                                                    return (
                                                        <div key={key} className="form-group">
                                                            <label>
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
                                                        <div key={key} className="form-group">
                                                            <label>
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
                                                                    alt="Preview"
                                                                    className="d-block mb-2 rounded"
                                                                    style={{ maxHeight: '180px' }}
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
                                                    <div key={key} className="form-group">
                                                        <label>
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
                                                            required={req}
                                                        />
                                                    </div>
                                                );
                                            })}

                                            <div className="form-group">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn-block btn-primary btn-lg mt-4 text-center"
                                                >
                                                    {processing ? 'Submitting...' : 'Confirm'}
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
