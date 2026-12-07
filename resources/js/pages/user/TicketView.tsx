import { Form, Head, Link } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface MessageItem {
    id: number;
    admin_id: number;
    message: string;
    created_at: string;
}

interface TicketViewProps {
    ticket: {
        id: number;
        ticket: string;
        subject: string;
        status: number;
    };
    messages: MessageItem[];
}

export default function TicketView({ ticket, messages }: TicketViewProps) {
    return (
        <UserLayout>
            <Head title={`Ticket #${ticket.ticket}`} />
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        #{ticket.ticket} - {ticket.subject}
                    </h1>
                </div>
                <Link href="/ticket" className="text-sm text-amber-400 hover:underline">
                    Back to Tickets
                </Link>
            </div>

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
                            {m.admin_id > 0 ? 'Support Staff' : 'You'}
                        </p>
                        <p className="text-sm text-slate-200">{m.message}</p>
                    </div>
                ))}
            </div>

            {ticket.status !== 3 && (
                <Form
                    action={`/ticket/reply/${ticket.id}`}
                    method="post"
                    className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                    {({ processing }) => (
                        <>
                            <textarea
                                name="message"
                                rows={3}
                                required
                                placeholder="Write a reply..."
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
        </UserLayout>
    );
}
