import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    status?: string;
};

export default function Login() {
    const { status } = usePage<Props>().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/login');
    }

    return (
        <>
            <Head title="Log in" />
            <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
                <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl sm:p-10">
                    <Link href="/" className="text-xl font-bold text-slate-900">
                        Smart<span className="text-blue-600">Rent</span>
                    </Link>
                    <h1 className="mt-8 text-3xl font-bold text-slate-900">
                        Welcome back
                    </h1>
                    <p className="mt-2 text-slate-600">
                        Sign in to your SmartRent account.
                    </p>

                    {status && (
                        <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                            {status}
                        </p>
                    )}
                    {errors.email && (
                        <p
                            role="alert"
                            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                        >
                            {errors.email}
                        </p>
                    )}

                    <form onSubmit={submit} className="mt-7 space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={data.password}
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>

                    <p className="mt-7 text-center text-sm text-slate-600">
                        New to SmartRent?{' '}
                        <Link
                            href="/register"
                            className="font-semibold text-blue-600 hover:underline"
                        >
                            Create an account
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
