import { Form, Head } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

interface HolidayItem {
    id: number;
    date: string | null;
}

const weekDays = [
    { key: 'mon', label: 'Monday' },
    { key: 'tue', label: 'Tuesday' },
    { key: 'wed', label: 'Wednesday' },
    { key: 'thu', label: 'Thursday' },
    { key: 'fri', label: 'Friday' },
    { key: 'sat', label: 'Saturday' },
    { key: 'sun', label: 'Sunday' },
];

export default function AdminHolidays({
    holidays,
    offDays,
}: {
    holidays: HolidayItem[];
    offDays: Record<string, string>;
}) {
    return (
        <AdminLayout title="Holiday & Off-Day Settings">
            <Head title="Holiday & Off-Day Settings" />
            <div className="row">
                <div className="col-lg-6 mb-4">
                    <div className="card b-radius--10">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Weekly Off-Days</h5>
                        </div>
                        <div className="card-body">
                            <Form action="/admin/offday-setting" method="post">
                                {({ processing }) => (
                                    <>
                                        <div className="row mb-3">
                                            {weekDays.map((d) => (
                                                <div key={d.key} className="col-6 mb-2">
                                                    <label className="font-weight-bold d-flex align-items-center">
                                                        <input
                                                            type="checkbox"
                                                            name="days[]"
                                                            value={d.key}
                                                            defaultChecked={Boolean(offDays[d.key])}
                                                            className="mr-2"
                                                        />
                                                        {d.label}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn--primary btn-block"
                                        >
                                            Save Off-Days
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-6 mb-4">
                    <div className="card b-radius--10">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Holiday Dates</h5>
                        </div>
                        <div className="card-body">
                            <Form action="/admin/holiday-setting" method="post" className="mb-4">
                                {({ errors, processing }) => (
                                    <div>
                                        <div className="input-group">
                                            <input
                                                type="date"
                                                name="date"
                                                className="form-control"
                                                required
                                            />
                                            <div className="input-group-append">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn--primary"
                                                >
                                                    Add Holiday
                                                </button>
                                            </div>
                                        </div>
                                        {errors.date && (
                                            <small className="text-danger">{errors.date}</small>
                                        )}
                                    </div>
                                )}
                            </Form>

                            <div className="table-responsive">
                                <table className="table table--light style--two">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {holidays.length === 0 ? (
                                            <tr>
                                                <td className="text-muted text-center" colSpan={2}>
                                                    No holidays configured
                                                </td>
                                            </tr>
                                        ) : (
                                            holidays.map((h) => (
                                                <tr key={h.id}>
                                                    <td data-label="Date">{h.date}</td>
                                                    <td data-label="Action">
                                                        <Form
                                                            action={`/admin/holiday-remove/${h.id}`}
                                                            method="post"
                                                        >
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="icon-btn btn--danger"
                                                                >
                                                                    <i className="las la-trash" />
                                                                </button>
                                                            )}
                                                        </Form>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
