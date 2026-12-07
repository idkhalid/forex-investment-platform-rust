import { Head, Link } from '@inertiajs/react';

interface AdminTicketItem {
    id: number;
    ticket: string;
    subject: string;
    name: string | null;
    status: number;
}

interface AdminTicketsProps {
    tickets: AdminTicketItem[];
}

export default function AdminTickets({ tickets }: AdminTicketsProps) {
    return (
        <>
            <Head title="Support Tickets" />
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
                    <h1 className="mb-6 text-2xl font-bold">Support Tickets</h1>
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-6">
                        {tickets.length === 0 ? (
                            <p className="text-sm text-slate-400">No support tickets.</p>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <tr>
                                        <th className="py-2">Ticket</th>
                                        <th className="py-2">User</th>
                                        <th className="py-2">Subject</th>
                                        <th className="py-2">Status</th>
                                        <th className="py-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/60">
                                    {tickets.map((t) => (
                                        <tr key={t.id}>
                                            <td className="py-3 font-mono text-xs">#{t.ticket}</td>
                                            <td className="py-3 text-slate-300">{t.name ?? '-'}</td>
                                            <td className="py-3 text-white">{t.subject}</td>
                                            <td className="py-3">
                                                {t.status === 3
                                                    ? 'Closed'
                                                    : t.status === 1
                                                      ? 'Answered'
                                                      : 'Open'}
                                            </td>
                                            <td className="py-3">
                                                <Link
                                                    href={`/admin/tickets/${t.id}`}
                                                    className="text-xs font-medium text-amber-400 hover:underline"
                                                >
                                                    View / Reply
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}
