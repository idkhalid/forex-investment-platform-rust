import { Form, Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface TicketItem {
    id: number;
    ticket: string;
    subject: string;
    status: number;
    last_reply: string | null;
}

interface TicketsProps {
    tickets: TicketItem[];
}

function ticketStatus(status: number) {
    if (status === 0) return { label: 'Open', cls: 'bg-sky-500/20 text-sky-300' };
    if (status === 1) return { label: 'Answered', cls: 'bg-emerald-500/20 text-emerald-300' };
    if (status === 2) return { label: 'Replied', cls: 'bg-amber-500/20 text-amber-300' };
    return { label: 'Closed', cls: 'bg-slate-700 text-slate-300' };
}

export default function Tickets({ tickets }: TicketsProps) {
    return (
        <UserLayout>
            <Head title="Support Tickets" />
            <h1 className="mb-6 text-2xl font-bold">Support Tickets</h1>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                    <h2 className="mb-4 text-lg font-semibold">Open New Ticket</h2>
                    <Form action="/ticket/create" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="subject"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Subject
                                    </label>
                                    <input
                                        id="subject"
                                        name="subject"
                                        type="text"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                    />
                                    {errors.subject && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.subject}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="message"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Message
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        rows={4}
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                    />
                                    {errors.message && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.message}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {processing ? 'Submitting...' : 'Submit Ticket'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
                    <h2 className="mb-4 text-lg font-semibold">My Tickets</h2>
                    {tickets.length === 0 ? (
                        <p className="text-sm text-slate-400">No support tickets yet.</p>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-2">Ticket</th>
                                    <th className="py-2">Subject</th>
                                    <th className="py-2">Status</th>
                                    <th className="py-2">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60">
                                {tickets.map((t) => {
                                    const badge = ticketStatus(t.status);
                                    return (
                                        <tr key={t.id}>
                                            <td className="py-3 font-mono text-xs text-slate-300">
                                                #{t.ticket}
                                            </td>
                                            <td className="py-3 text-white">{t.subject}</td>
                                            <td className="py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs ${badge.cls}`}
                                                >
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="py-3">
                                                <Link
                                                    href={`/ticket/view/${t.id}`}
                                                    className="text-xs font-medium text-amber-400 hover:underline"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </section>
            </div>
        </UserLayout>
    );
}
