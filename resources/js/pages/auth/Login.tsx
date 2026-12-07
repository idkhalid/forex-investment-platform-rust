import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <>
            <Head title="Sign In" />
            <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
                <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold tracking-tight text-amber-400">
                            AutoTrading Platform
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Sign in to your trading &amp; investment account
                        </p>
                    </div>

                    <Form action="/login" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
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
                                        autoFocus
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

                                <label className="flex items-center gap-2 text-sm text-slate-400">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="true"
                                        className="rounded border-slate-700 bg-slate-950 text-amber-400"
                                    />
                                    Remember me
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {processing ? 'Signing in...' : 'Sign In'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-6 text-center text-sm text-slate-400">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="font-medium text-amber-400 hover:underline">
                            Create Account
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}
