import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/register');
    }

    return (
        <>
            <Head title="Create account" />
            <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
                <section className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl sm:p-10">
                    <Link href="/" className="text-xl font-bold text-slate-900">
                        Smart<span className="text-blue-600">Rent</span>
                    </Link>
                    <h1 className="mt-8 text-3xl font-bold text-slate-900">
                        Create your account
                    </h1>
                    <p className="mt-2 text-slate-600">
                        Sign up as a tenant to get started.
                    </p>

                    <form onSubmit={submit} className="mt-7 space-y-5">
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Full name
                            </label>
                            <input
                                id="name"
                                autoComplete="name"
                                required
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            {errors.name && (
                                <p
                                    role="alert"
                                    className="mt-1 text-sm text-red-700"
                                >
                                    {errors.name}
                                </p>
                            )}
                        </div>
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
                            {errors.email && (
                                <p
                                    role="alert"
                                    className="mt-1 text-sm text-red-700"
                                >
                                    {errors.email}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="phone"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Phone number
                            </label>
                            <input
                                id="phone"
                                type="tel"
                                autoComplete="tel"
                                required
                                value={data.phone}
                                onChange={(event) =>
                                    setData('phone', event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            {errors.phone && (
                                <p
                                    role="alert"
                                    className="mt-1 text-sm text-red-700"
                                >
                                    {errors.phone}
                                </p>
                            )}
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
                                autoComplete="new-password"
                                minLength={6}
                                required
                                value={data.password}
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            {errors.password && (
                                <p
                                    role="alert"
                                    className="mt-1 text-sm text-red-700"
                                >
                                    {errors.password}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Confirm password
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                minLength={6}
                                required
                                value={data.password_confirmation}
                                onChange={(event) =>
                                    setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing
                                ? 'Creating account…'
                                : 'Create account'}
                        </button>
                    </form>

                    <p className="mt-7 text-center text-sm text-slate-600">
                        Already registered?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-blue-600 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
