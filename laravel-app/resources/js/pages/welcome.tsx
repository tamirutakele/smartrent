import { Head, Link } from '@inertiajs/react';

type Props = {
    auth: {
        user: { name: string; role: string } | null;
    };
};

export default function Welcome({ auth }: Props) {
    return (
        <>
            <Head title="Find your next home" />
            <main className="min-h-screen bg-slate-950 text-white">
                <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
                    <Link
                        href="/"
                        className="text-2xl font-bold tracking-tight"
                    >
                        Smart<span className="text-sky-400">Rent</span>
                    </Link>
                    <nav className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={
                                    auth.user.role === 'admin'
                                        ? '/admin'
                                        : '/tenant/dashboard'
                                }
                                className="rounded-lg bg-sky-400 px-5 py-2.5 font-semibold text-slate-950 hover:bg-sky-300"
                            >
                                My account
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-lg px-4 py-2.5 font-medium text-slate-200 hover:text-white"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-sky-400 px-5 py-2.5 font-semibold text-slate-950 hover:bg-sky-300"
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="mx-auto grid min-h-[75vh] max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2">
                    <div>
                        <p className="mb-5 font-semibold tracking-[0.2em] text-sky-400 uppercase">
                            A better way to rent
                        </p>
                        <h1 className="max-w-2xl text-5xl leading-tight font-bold sm:text-6xl">
                            Find a place that feels like home.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                            Explore homes, manage your rental account, and make
                            your next move with confidence.
                        </p>
                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                href="/properties"
                                className="rounded-lg bg-sky-400 px-6 py-3 font-semibold text-slate-950 hover:bg-sky-300"
                            >
                                Browse properties
                            </Link>
                            <Link
                                href={
                                    auth.user
                                        ? auth.user.role === 'admin'
                                            ? '/admin'
                                            : '/tenant/dashboard'
                                        : '/register'
                                }
                                className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-white hover:border-slate-400"
                            >
                                {auth.user ? 'Go to my account' : 'Get started'}
                            </Link>
                            {!auth.user && (
                                <Link
                                    href="/login"
                                    className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-white hover:border-slate-400"
                                >
                                    I already have an account
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-2xl">
                        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-400/10 text-3xl">
                            🏠
                        </div>
                        <h2 className="text-2xl font-bold">
                            Your rental journey starts here
                        </h2>
                        <p className="mt-3 leading-7 text-slate-300">
                            Create a tenant account to get started, or sign in
                            to continue managing your SmartRent account.
                        </p>
                        <div className="mt-8 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-slate-800 p-4">
                                <p className="font-semibold">
                                    Simple account access
                                </p>
                                <p className="mt-1 text-sm text-slate-400">
                                    Secure sign-in for tenants and admins.
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-800 p-4">
                                <p className="font-semibold">
                                    Built for renting
                                </p>
                                <p className="mt-1 text-sm text-slate-400">
                                    A single place for your rental experience.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
