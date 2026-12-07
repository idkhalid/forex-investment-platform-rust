import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface GeneralSettingProps {
    settings: {
        sitename: string | null;
        cur_text: string | null;
        cur_sym: string | null;
        base_color: string | null;
        secondary_color: string | null;
        f_charge: string;
        p_charge: string;
        signup_bonus_amount: string;
        signup_bonus_control: boolean;
        balance_demo: string;
        registration: boolean;
        b_transfer: boolean;
        ev: boolean;
        en: boolean;
        sv: boolean;
        sn: boolean;
        deposit_commission: boolean;
        invest_commission: boolean;
        invest_return_commission: boolean;
    } | null;
}

export default function AdminSetting({ settings }: GeneralSettingProps) {
    return (
        <AdminLayout title="General Setting">
            <Head title="General Settings" />

            <div className="row mb-none-30">
                <div className="col-lg-12 col-md-12 mb-30">
                    <div className="card">
                        <div className="card-body">
                            {settings && (
                                <Form action="/admin/setting" method="post">
                                    {({ processing }) => (
                                        <>
                                            <div className="row">
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Site Title
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="sitename"
                                                        defaultValue={
                                                            settings.sitename ?? 'Auto Trading'
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Currency
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="cur_text"
                                                        defaultValue={settings.cur_text ?? 'IDR'}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Currency Symbol
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="cur_sym"
                                                        defaultValue={settings.cur_sym ?? 'Rp'}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Default Demo Balance
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="balance_demo"
                                                        defaultValue={
                                                            settings.balance_demo ?? '1000'
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Site Base Color
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="base_color"
                                                        defaultValue={
                                                            settings.base_color ?? 'cca354'
                                                        }
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Site Secondary Color
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="secondary_color"
                                                        defaultValue={
                                                            settings.secondary_color ?? '000000'
                                                        }
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Balance Transfer Fixed Charge
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="f_charge"
                                                        defaultValue={settings.f_charge}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Balance Transfer Percent Charge (%)
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="p_charge"
                                                        defaultValue={settings.p_charge}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-4 form-group">
                                                    <label className="form-control-label font-weight-bold">
                                                        Sign Up Bonus Amount
                                                    </label>
                                                    <input
                                                        className="form-control form-control-lg"
                                                        type="text"
                                                        name="signup_bonus_amount"
                                                        defaultValue={
                                                            settings.signup_bonus_amount ?? '0'
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="row my-3">
                                                {[
                                                    {
                                                        name: 'registration',
                                                        label: 'User Registration',
                                                        val: settings.registration,
                                                    },
                                                    {
                                                        name: 'b_transfer',
                                                        label: 'Balance Transfer',
                                                        val: settings.b_transfer,
                                                    },
                                                    {
                                                        name: 'signup_bonus_control',
                                                        label: 'Sign Up Bonus Control',
                                                        val: settings.signup_bonus_control,
                                                    },
                                                    {
                                                        name: 'ev',
                                                        label: 'Email Verification',
                                                        val: settings.ev,
                                                    },
                                                    {
                                                        name: 'en',
                                                        label: 'Email Notification',
                                                        val: settings.en,
                                                    },
                                                    {
                                                        name: 'sv',
                                                        label: 'SMS Verification',
                                                        val: settings.sv,
                                                    },
                                                    {
                                                        name: 'sn',
                                                        label: 'SMS Notification',
                                                        val: settings.sn,
                                                    },
                                                    {
                                                        name: 'deposit_commission',
                                                        label: 'Deposit Commission',
                                                        val: settings.deposit_commission,
                                                    },
                                                    {
                                                        name: 'invest_commission',
                                                        label: 'Invest Commission',
                                                        val: settings.invest_commission,
                                                    },
                                                    {
                                                        name: 'invest_return_commission',
                                                        label: 'Interest Return Commission',
                                                        val: settings.invest_return_commission,
                                                    },
                                                ].map((item) => (
                                                    <div
                                                        key={item.name}
                                                        className="form-group col-md-3 col-sm-6"
                                                    >
                                                        <label className="form-control-label font-weight-bold d-flex align-items-center">
                                                            <input
                                                                type="checkbox"
                                                                name={item.name}
                                                                value="true"
                                                                defaultChecked={item.val}
                                                                className="mr-2"
                                                            />
                                                            {item.label}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="form-group">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn--primary btn-block btn-lg"
                                                >
                                                    {processing ? 'Updating...' : 'Update'}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-12 col-md-12 mb-30">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Logo &amp; Favicon Setting</h5>
                        </div>
                        <div className="card-body">
                            <Form
                                action="/admin/setting/logo-icon"
                                method="post"
                                encType="multipart/form-data"
                            >
                                {({ processing }) => (
                                    <div className="row align-items-center">
                                        <div className="col-md-5 form-group">
                                            <div className="p-3 bg-dark rounded text-center mb-2">
                                                <img
                                                    src="/assets/images/logoIcon/logo.png"
                                                    alt="Logo"
                                                    style={{ maxHeight: '70px' }}
                                                />
                                            </div>
                                            <label className="font-weight-bold">
                                                Select Logo (.png, .jpg)
                                            </label>
                                            <input
                                                type="file"
                                                name="logo"
                                                accept=".png,.jpg,.jpeg"
                                                className="form-control"
                                            />
                                        </div>
                                        <div className="col-md-5 form-group">
                                            <div className="p-3 bg-dark rounded text-center mb-2">
                                                <img
                                                    src="/assets/images/logoIcon/favicon.png"
                                                    alt="Favicon"
                                                    style={{ maxHeight: '70px' }}
                                                />
                                            </div>
                                            <label className="font-weight-bold">
                                                Select Favicon (.png)
                                            </label>
                                            <input
                                                type="file"
                                                name="favicon"
                                                accept=".png,.jpg,.jpeg"
                                                className="form-control"
                                            />
                                        </div>
                                        <div className="col-md-2 form-group">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--primary btn-block btn-lg mt-4"
                                            >
                                                Upload
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
