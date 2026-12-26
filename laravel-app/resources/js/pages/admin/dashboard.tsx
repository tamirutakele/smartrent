import { Link } from '@inertiajs/react';
import SmartRentLayout from '@/components/SmartRentLayout';

type Props = {
    stats: {
        properties: number;
        bookings: number;
        tenants: number;
        approvedIncome: number;
        pendingPayments: number;
    };
};

const links = [
    ['/admin/properties', 'Properties', 'Add or remove rental properties.'],
    [
        '/admin/property-images',
        'Property photos',
        'Upload and manage property images.',
    ],
    ['/admin/users', 'Users', 'Manage tenant and admin accounts.'],
    ['/admin/bookings', 'Bookings', 'Review and update booking requests.'],
    ['/admin/payments', 'Payments', 'Approve or reject submitted payments.'],
    ['/admin/reports', 'Reports', 'Review rental and payment totals.'],
];

export default function AdminDashboard({ stats }: Props) {
    return (
        <SmartRentLayout title="Admin dashboard">
            <main className="mx-auto max-w-7xl px-6 py-10">
                <h1 className="text-3xl font-bold">Admin dashboard</h1>
                <p className="mt-2 text-slate-600">
                    Manage SmartRent from one place.
                </p>
                <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                        ['Properties', stats.properties],
                        ['Bookings', stats.bookings],
                        ['Tenants', stats.tenants],
                        [
                            'Approved income',
                            `${Number(stats.approvedIncome).toLocaleString()} ETB`,
                        ],
                        ['Pending payments', stats.pendingPayments],
                    ].map(([label, value]) => (
                        <article
                            key={label}
                            className="rounded-xl bg-white p-5 shadow-sm"
                        >
                            <p className="text-sm text-slate-500">{label}</p>
                            <p className="mt-2 text-2xl font-bold">{value}</p>
                        </article>
                    ))}
                </section>
                <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {links.map(([href, title, description]) => (
                        <Link
                            key={href}
                            href={href}
                            className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <h2 className="text-lg font-bold">{title}</h2>
                            <p className="mt-2 text-sm text-slate-600">
                                {description}
                            </p>
                        </Link>
                    ))}
                </section>
            </main>
        </SmartRentLayout>
    );
}
