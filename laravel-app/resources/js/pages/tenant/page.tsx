import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import SmartRentLayout from '@/components/SmartRentLayout';

type User = { name: string; email: string; phone: string; role: string };
type Booking = {
    id: number;
    property_name: string;
    location: string;
    price: number;
    status: string;
    move_in_date: string;
};
type Payment = {
    id: number;
    property_name: string | null;
    location: string | null;
    amount: number;
    payment_method: string;
    transaction_reference: string;
    status: string;
    admin_note: string | null;
    created_at: string;
};
type PaymentOption = {
    id: number;
    property_name: string;
    location: string;
    price: number;
    status: string;
};
type Props = {
    section:
        | 'dashboard'
        | 'profile'
        | 'bookings'
        | 'payments'
        | 'payment-history';
    title?: string;
    user?: User;
    bookings?: Booking[];
    paymentBookings?: PaymentOption[];
    payments?: Payment[];
    bookingCount?: number;
    paymentCount?: number;
    status?: string;
};

function PaymentForm({ bookings }: { bookings: PaymentOption[] }) {
    const { data, setData, post, processing, errors } = useForm({
        booking_id: '',
        payment_method: 'Telebirr',
        transaction_reference: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/tenant/payments');
    }

    return (
        <form
            onSubmit={submit}
            className="max-w-xl space-y-4 rounded-xl bg-white p-6 shadow-sm"
        >
            <div>
                <label
                    htmlFor="booking_id"
                    className="mb-1 block text-sm font-semibold"
                >
                    Booking
                </label>
                <select
                    id="booking_id"
                    required
                    value={data.booking_id}
                    onChange={(event) =>
                        setData('booking_id', event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                    <option value="">Select a booking</option>
                    {bookings.map((booking) => (
                        <option key={booking.id} value={booking.id}>
                            #{booking.id} · {booking.property_name} ·{' '}
                            {Number(booking.price).toLocaleString()} ETB
                        </option>
                    ))}
                </select>
                {errors.booking_id && (
                    <p className="mt-1 text-sm text-red-700">
                        {errors.booking_id}
                    </p>
                )}
            </div>
            <div>
                <label
                    htmlFor="payment_method"
                    className="mb-1 block text-sm font-semibold"
                >
                    Payment method
                </label>
                <select
                    id="payment_method"
                    value={data.payment_method}
                    onChange={(event) =>
                        setData('payment_method', event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                    <option>Telebirr</option>
                    <option>Chapa</option>
                    <option>Bank</option>
                </select>
            </div>
            <div>
                <label
                    htmlFor="transaction_reference"
                    className="mb-1 block text-sm font-semibold"
                >
                    Transaction reference
                </label>
                <input
                    id="transaction_reference"
                    value={data.transaction_reference}
                    onChange={(event) =>
                        setData('transaction_reference', event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                {errors.transaction_reference && (
                    <p className="mt-1 text-sm text-red-700">
                        {errors.transaction_reference}
                    </p>
                )}
            </div>
            <button
                disabled={processing || bookings.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
                Submit payment for review
            </button>
        </form>
    );
}

function DataTable({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-left text-sm">
                {children}
            </table>
        </div>
    );
}

function BackLink({ href, label }: { href: string; label: string }) {
    return (
        <Link
            href={href}
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
            <span aria-hidden="true">←</span>
            {label}
        </Link>
    );
}

export default function TenantPage(props: Props) {
    const { section, status } = props;

    if (section === 'dashboard') {
        const bookingCount = props.bookingCount ?? 0;
        const paymentCount = props.paymentCount ?? 0;
        const shortcuts = [
            {
                href: '/properties',
                title: 'Browse properties',
                description: 'Find your next rental home.',
                image: '/uploads/properties/15290fe72d30c4804ae3a8e087f9f002.jpg',
                imageAlt: 'Sample rental home',
                accent: 'border-t-sky-500 from-sky-50 to-white',
                icon: '⌂',
                iconStyle: 'bg-sky-100 text-sky-700',
                linkStyle: 'text-sky-700',
            },
            {
                href: '/tenant/bookings',
                title: 'My bookings',
                description: `${bookingCount} ${bookingCount === 1 ? 'booking request' : 'booking requests'}`,
                accent: 'border-t-indigo-500 from-indigo-50 to-white',
                icon: '✓',
                iconStyle: 'bg-indigo-100 text-indigo-700',
                linkStyle: 'text-indigo-700',
            },
            {
                href: '/tenant/payments',
                title: 'Make a payment',
                description: 'Submit a payment for review.',
                image: '/images/birr-payment.svg',
                imageAlt: 'Ethiopian birr payment illustration',
                accent: 'border-t-emerald-500 from-emerald-50 to-white',
                icon: 'ETB',
                iconStyle: 'bg-emerald-100 text-emerald-800',
                linkStyle: 'text-emerald-700',
            },
            {
                href: '/tenant/payment-history',
                title: 'Payment history',
                description: `${paymentCount} ${paymentCount === 1 ? 'payment record' : 'payment records'}`,
                accent: 'border-t-amber-500 from-amber-50 to-white',
                icon: '↻',
                iconStyle: 'bg-amber-100 text-amber-800',
                linkStyle: 'text-amber-800',
            },
            {
                href: '/tenant/profile',
                title: 'My profile',
                description: 'View your account details.',
                accent: 'border-t-rose-500 from-rose-50 to-white',
                icon: 'i',
                iconStyle: 'bg-rose-100 text-rose-700',
                linkStyle: 'text-rose-700',
            },
        ];

        return (
            <SmartRentLayout title="Tenant dashboard">
                <main className="mx-auto max-w-6xl px-6 py-10">
                    <BackLink href="/" label="Back to home" />
                    <h1 className="text-3xl font-bold">
                        Welcome, {props.user?.name}
                    </h1>
                    <p className="mt-2 text-slate-600">
                        Manage your SmartRent account and rental activity.
                    </p>
                    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {shortcuts.map((shortcut) => (
                            <Link
                                key={shortcut.href}
                                href={shortcut.href}
                                className={`group rounded-xl border border-t-4 border-slate-200 bg-gradient-to-br p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:p-6 ${shortcut.accent}`}
                            >
                                <div className="flex min-h-24 items-center gap-4">
                                    {shortcut.image && (
                                        <img
                                            src={shortcut.image}
                                            alt={shortcut.imageAlt}
                                            className="h-24 w-28 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-black/5"
                                        />
                                    )}
                                    {!shortcut.image && (
                                        <span
                                            aria-hidden="true"
                                            className={`flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-bold ${shortcut.iconStyle}`}
                                        >
                                            {shortcut.icon}
                                        </span>
                                    )}
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            {shortcut.title}
                                        </h2>
                                        <p className="mt-2 text-sm text-slate-600">
                                            {shortcut.description}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`mt-4 inline-flex items-center gap-1 text-sm font-semibold group-hover:underline ${shortcut.linkStyle}`}
                                >
                                    Open <span aria-hidden="true">→</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </main>
            </SmartRentLayout>
        );
    }

    if (section === 'profile') {
        return (
            <SmartRentLayout title="My profile">
                <main className="mx-auto max-w-2xl px-6 py-10">
                    <BackLink
                        href="/tenant/dashboard"
                        label="Back to dashboard"
                    />
                    <section className="rounded-xl bg-white p-8 shadow-sm">
                        <h1 className="text-3xl font-bold">My profile</h1>
                        <dl className="mt-6 space-y-4">
                            {[
                                ['Full name', props.user?.name],
                                ['Email', props.user?.email],
                                ['Phone', props.user?.phone],
                                ['Account role', props.user?.role],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-sm font-semibold text-slate-500">
                                        {label}
                                    </dt>
                                    <dd className="mt-1 rounded-lg bg-slate-50 p-3">
                                        {value || '—'}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                </main>
            </SmartRentLayout>
        );
    }

    if (section === 'bookings') {
        return (
            <SmartRentLayout title="My bookings">
                <main className="mx-auto max-w-6xl px-6 py-10">
                    <BackLink
                        href="/tenant/dashboard"
                        label="Back to dashboard"
                    />
                    <h1 className="mb-6 text-3xl font-bold">My bookings</h1>
                    {status && (
                        <p className="mb-4 rounded-lg bg-green-50 p-3 text-green-800">
                            {status}
                        </p>
                    )}
                    <DataTable>
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    'Property',
                                    'Location',
                                    'Move-in',
                                    'Monthly price',
                                    'Status',
                                ].map((title) => (
                                    <th key={title} className="px-4 py-3">
                                        {title}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {(props.bookings ?? []).map((booking) => (
                                <tr key={booking.id}>
                                    <td className="px-4 py-3 font-semibold">
                                        {booking.property_name}
                                    </td>
                                    <td className="px-4 py-3">
                                        {booking.location}
                                    </td>
                                    <td className="px-4 py-3">
                                        {booking.move_in_date}
                                    </td>
                                    <td className="px-4 py-3">
                                        {Number(booking.price).toLocaleString()}{' '}
                                        ETB
                                    </td>
                                    <td className="px-4 py-3">
                                        {booking.status}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </DataTable>
                    {!props.bookings?.length && (
                        <p className="mt-4 text-slate-600">
                            You do not have any bookings yet.
                        </p>
                    )}
                </main>
            </SmartRentLayout>
        );
    }

    if (section === 'payments') {
        return (
            <SmartRentLayout title="Payments">
                <main className="mx-auto max-w-6xl px-6 py-10">
                    <BackLink
                        href="/tenant/dashboard"
                        label="Back to dashboard"
                    />
                    <h1 className="text-3xl font-bold">Submit a payment</h1>
                    {status && (
                        <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-800">
                            {status}
                        </p>
                    )}
                    <p className="my-5 text-slate-600">
                        Payment amount is taken from your booking record.
                    </p>
                    <PaymentForm bookings={props.paymentBookings ?? []} />
                    <Link
                        href="/tenant/payment-history"
                        className="mt-6 inline-block font-semibold text-blue-700 hover:underline"
                    >
                        View payment history →
                    </Link>
                </main>
            </SmartRentLayout>
        );
    }

    return (
        <SmartRentLayout title="Payment history">
            <main className="mx-auto max-w-6xl px-6 py-10">
                <BackLink href="/tenant/dashboard" label="Back to dashboard" />
                <h1 className="mb-6 text-3xl font-bold">Payment history</h1>
                <DataTable>
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            {[
                                'Property',
                                'Amount',
                                'Method',
                                'Reference',
                                'Status',
                                'Admin note',
                                'Date',
                            ].map((title) => (
                                <th key={title} className="px-4 py-3">
                                    {title}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {(props.payments ?? []).map((payment) => (
                            <tr key={payment.id}>
                                <td className="px-4 py-3">
                                    {payment.property_name ?? '—'}
                                </td>
                                <td className="px-4 py-3">
                                    {Number(payment.amount).toLocaleString()}{' '}
                                    ETB
                                </td>
                                <td className="px-4 py-3">
                                    {payment.payment_method}
                                </td>
                                <td className="px-4 py-3">
                                    {payment.transaction_reference}
                                </td>
                                <td className="px-4 py-3">{payment.status}</td>
                                <td className="px-4 py-3">
                                    {payment.admin_note ?? '—'}
                                </td>
                                <td className="px-4 py-3">
                                    {payment.created_at}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </DataTable>
                {!props.payments?.length && (
                    <p className="mt-4 text-slate-600">
                        No payment records yet.
                    </p>
                )}
            </main>
        </SmartRentLayout>
    );
}
