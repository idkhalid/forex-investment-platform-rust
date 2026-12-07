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
        <AdminLayout>
            <Head title="Holiday & Off-Day Settings" />
            <div className="row">
                <div className="col-lg-6 mb-4">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Weekly Off-Days (Skip Cron Interest)</h5>
                        <Form action="/admin/offday-setting" method="post">
                            {({ processing }) => (
                                <>
                                    <div className="row mb-3">
                                        {weekDays.map((d) => (
                                            <div key={d.key} className="col-6 mb-2">
                                                <label className="text-light d-flex align-items-center">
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
                                        className="btn btn-warning font-weight-bold"
                                    >
                                        Save Off-Days
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>

                <div className="col-lg-6 mb-4">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-3">Specific Holiday Dates</h5>
                        <Form action="/admin/holiday-setting" method="post" className="mb-4">
                            {({ errors, processing }) => (
                                <div className="d-flex">
                                    <input
                                        type="date"
                                        name="date"
                                        className="form-control mr-2"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning font-weight-bold"
                                    >
                                        Add
                                    </button>
                                    {errors.date && (
                                        <p className="text-danger small ml-2">{errors.date}</p>
                                    )}
                                </div>
                            )}
                        </Form>

                        <table className="table table-dark table-striped mb-0">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {holidays.map((h) => (
                                    <tr key={h.id}>
                                        <td>{h.date}</td>
                                        <td>
                                            <Form
                                                action={`/admin/holiday-remove/${h.id}`}
                                                method="post"
                                            >
                                                {({ processing }) => (
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="btn btn-sm btn-danger"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </Form>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
