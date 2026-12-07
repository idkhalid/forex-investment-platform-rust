import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface GeneralSettingProps {
    settings: {
        sitename: string | null;
        cur_text: string | null;
        cur_sym: string | null;
        f_charge: string;
        p_charge: string;
        registration: boolean;
        b_transfer: boolean;
        deposit_commission: boolean;
        invest_commission: boolean;
        invest_return_commission: boolean;
    } | null;
}

export default function AdminSetting({ settings }: GeneralSettingProps) {
    return (
        <AdminLayout>
            <Head title="General Settings" />
            <div className="cork-card p-4">
                <h5 className="text-white mb-4">General Settings</h5>
                {settings && (
                    <Form action="/admin/setting" method="post">
                        {({ processing }) => (
                            <>
                                <div className="row">
                                    <div className="col-md-4 form-group">
                                        <label className="text-light">Site Name</label>
                                        <input
                                            name="sitename"
                                            defaultValue={settings.sitename ?? 'AutoTrading'}
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="col-md-4 form-group">
                                        <label className="text-light">Currency Text</label>
                                        <input
                                            name="cur_text"
                                            defaultValue={settings.cur_text ?? 'IDR'}
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="col-md-4 form-group">
                                        <label className="text-light">Currency Symbol</label>
                                        <input
                                            name="cur_sym"
                                            defaultValue={settings.cur_sym ?? 'Rp'}
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="row">
                                    <div className="col-md-6 form-group">
                                        <label className="text-light">Transfer Fixed Charge</label>
                                        <input
                                            name="f_charge"
                                            defaultValue={settings.f_charge}
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6 form-group">
                                        <label className="text-light">
                                            Transfer Percent Charge
                                        </label>
                                        <input
                                            name="p_charge"
                                            defaultValue={settings.p_charge}
                                            className="form-control"
                                            required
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
                                        <div key={item.name} className="col-md-4 mb-2">
                                            <label className="text-light d-flex align-items-center">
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
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="btn btn-warning font-weight-bold"
                                >
                                    {processing ? 'Saving...' : 'Save Settings'}
                                </button>
                            </>
                        )}
                    </Form>
                )}
            </div>
        </AdminLayout>
    );
}
