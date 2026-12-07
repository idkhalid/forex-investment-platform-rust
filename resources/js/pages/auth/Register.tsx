import { Form, Head, Link } from '@inertiajs/react';

interface RegisterProps {
    referral: string | null;
}

export default function Register({ referral }: RegisterProps) {
    return (
        <>
            <Head title="Create Account" />
            <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
                <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold tracking-tight text-amber-400">
                            Create Account
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Start trading &amp; investing on AutoTrading Platform
                        </p>
                    </div>

                    <Form action="/register" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                {referral && (
                                    <div>
                                        <label
                                            htmlFor="referral"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Referred By
                                        </label>
                                        <input
                                            id="referral"
                                            name="referral"
                                            type="text"
                                            defaultValue={referral}
                                            readOnly
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-amber-300"
                                        />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="firstname"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            First Name
                                        </label>
                                        <input
                                            id="firstname"
                                            name="firstname"
                                            type="text"
                                            required
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                        />
                                        {errors.firstname && (
                                            <p className="mt-1 text-xs text-rose-400">
                                                {errors.firstname}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="lastname"
                                            className="block text-sm font-medium text-slate-300"
                                        >
                                            Last Name
                                        </label>
                                        <input
                                            id="lastname"
                                            name="lastname"
                                            type="text"
                                            required
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                        />
                                        {errors.lastname && (
                                            <p className="mt-1 text-xs text-rose-400">
                                                {errors.lastname}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="username"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Username
                                    </label>
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-rose-400">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="block text-sm font-medium text-slate-300"
                                    >
                                        Confirm Password
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        required
                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {processing ? 'Creating Account...' : 'Create Account'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-6 text-center text-sm text-slate-400">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-amber-400 hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}
