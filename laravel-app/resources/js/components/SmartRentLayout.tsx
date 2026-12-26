import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

type Props = {
    title: string;
    children: ReactNode;
};

type SharedProps = {
    auth: {
        user: { name: string; role: string } | null;
    };
};

export default function SmartRentLayout({ title, children }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const { post, processing } = useForm({});

    function logout(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/logout');
    }

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-slate-100 text-slate-900">
                <header className="bg-slate-950 text-white">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
                        <Link href="/" className="text-xl font-bold">
                            Smart<span className="text-sky-400">Rent</span>
                        </Link>
                        <nav className="flex flex-wrap items-center gap-4 text-sm">
                            <Link
                                href="/properties"
                                className="text-slate-200 hover:text-white"
                            >
                                Properties
                            </Link>
                            {auth.user ? (
                                <>
                                    <Link
                                        href={
                                            auth.user.role === 'admin'
                                                ? '/admin'
                                                : '/tenant/dashboard'
                                        }
                                        className="text-slate-200 hover:text-white"
                                    >
                                        Dashboard
                                    </Link>
                                    <form onSubmit={logout}>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-lg border border-slate-600 px-3 py-2 font-semibold hover:bg-slate-800"
                                        >
                                            Sign out
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="text-slate-200 hover:text-white"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-sky-400 px-4 py-2 font-semibold text-slate-950 hover:bg-sky-300"
                                    >
                                        Sign up
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>
                {children}
            </div>
        </>
    );
}
