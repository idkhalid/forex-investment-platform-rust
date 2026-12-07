import { Form, Head, Link } from '@inertiajs/react';

interface AdminPlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    interest: string;
    times: number;
    repeat_time: number;
    status: boolean;
}

interface AdminPlansProps {
    plans: AdminPlanItem[];
}

export default function AdminPlans({ plans }: AdminPlansProps) {
    return (
        <>
            <Head title="Manage Plans" />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800 bg-slate-900/80">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link href="/admin/dashboard" className="text-lg font-bold text-amber-400">
                            AutoTrading Admin
                        </Link>
                        <Link href="/admin/dashboard" className="text-sm text-slate-400 hover:text-white">
                            Back to Dashboard
                        </Link>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-8">
                    <h1 className="mb-6 text-2xl font-bold">Manage Investment Plans</h1>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                            <h2 className="mb-4 text-lg font-semibold">Create Plan</h2>
                            <Form action="/admin/plans" method="post" className="space-y-3">
                                {({ processing }) => (
                                    <>
                                        <input
                                            name="name"
                                            placeholder="Plan Name"
                                            required
                                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                name="minimum"
                                                placeholder="Min (e.g. 100)"
                                                required
                                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                            />
                                            <input
                                                name="maximum"
                                                placeholder="Max (e.g. 5000)"
                                                required
                                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                            />
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            <input
                                                name="interest"
                                                placeholder="Rate %"
                                                required
                                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                            />
                                            <input
                                                name="times"
                                                type="number"
                                                defaultValue={24}
                                                required
                                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                            />
                                            <input
                                                name="repeat_time"
                                                type="number"
                                                defaultValue={10}
                                                required
                                                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full rounded-lg bg-amber-500 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                                        >
                                            Create Plan
                                        </button>
                                    </>
                                )}
                            </Form>
                        </section>

                        <section className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <tr>
                                        <th className="py-2">Name</th>
                                        <th className="py-2">Range</th>
                                        <th className="py-2">Interest</th>
                                        <th className="py-2">Status</th>
                                        <th className="py-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60">
                                    {plans.map((p) => (
                                        <tr key={p.id}>
                                            <td className="py-3 font-medium text-white">{p.name}</td>
                                            <td className="py-3 text-slate-300">
                                                {p.minimum} - {p.maximum}
                                            </td>
                                            <td className="py-3 text-amber-400">
                                                {p.interest}% / {p.times}h
                                            </td>
                                            <td className="py-3">
                                                {p.status ? 'Active' : 'Inactive'}
                                            </td>
                                            <td className="py-3">
                                                <Form
                                                    action={`/admin/plans/${p.id}/toggle-status`}
                                                    method="post"
                                                >
                                                    {({ processing }) => (
                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-amber-400"
                                                        >
                                                            Toggle
                                                        </button>
                                                    )}
                                                </Form>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
