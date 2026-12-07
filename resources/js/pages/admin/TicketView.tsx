import { Form, Head, Link } from '@inertiajs/react';

interface MessageItem {
    id: number;
    admin_id: number;
    message: string;
}

interface AdminTicketViewProps {
    ticket: {
        id: number;
        ticket: string;
        subject: string;
        status: number;
    };
    messages: MessageItem[];
}

export default function AdminTicketView({ ticket, messages }: AdminTicketViewProps) {
    return (
        <>
            <Head title={`Admin Ticket #${ticket.ticket}`} />
            <div className="min-h-screen bg-slate-950 text-slate-100">
                <header className="border-b border-slate-800 bg-slate-900/80">
                    <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
                        <Link href="/admin/tickets" className="text-sm text-amber-400 hover:underline">
                            Back to Tickets
                        </Link>
                        {ticket.status !== 3 && (
                            <Form action={`/admin/tickets/${ticket.id}/close`} method="post">
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                                    >
                                        Close Ticket
                                    </button>
                                )}
                            </Form>
                        )}
                    </div>
                </header>

                <main className="mx-auto max-w-4xl px-6 py-8">
                    <h1 className="mb-6 text-2xl font-bold">
                        #{ticket.ticket} - {ticket.subject}
                    </h1>

                    <div className="space-y-4">
                        {messages.map((m) => (
                            <div
                                key={m.id}
                                className={`rounded-xl border p-4 ${
                                    m.admin_id > 0
                                        ? 'border-amber-500/40 bg-amber-500/5'
                                        : 'border-slate-800 bg-slate-900'
                                }`}
                            >
                                <p className="mb-1 text-xs font-semibold uppercase text-slate-400">
                                    {m.admin_id > 0 ? 'Admin' : 'User'}
                                </p>
                                <p className="text-sm text-slate-200">{m.message}</p>
                            </div>
                        ))}
                    </div>

                    {ticket.status !== 3 && (
                        <Form
                            action={`/admin/tickets/${ticket.id}/reply`}
                            method="post"
                            className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6"
                        >
                            {({ processing }) => (
                                <>
                                    <textarea
                                        name="message"
                                        rows={3}
                                        required
                                        placeholder="Reply to user..."
                                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                                    >
                                        {processing ? 'Sending...' : 'Send Reply'}
                                    </button>
                                </>
                            )}
                        </Form>
                    )}
                </main>
            </div>
        </>
    );
}
