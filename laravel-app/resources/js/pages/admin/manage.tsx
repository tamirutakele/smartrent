import { Link, router, useForm, usePage } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import SmartRentLayout from '@/components/SmartRentLayout';

type Row = Record<string, string | number | null>;
type Props = {
    section:
        | 'properties'
        | 'images'
        | 'users'
        | 'bookings'
        | 'payments'
        | 'reports';
    rows?: Row[];
    properties?: { id: number; name: string; location: string }[];
    stats?: Record<string, string | number>;
    status?: string;
};

const titles: Record<Props['section'], string> = {
    properties: 'Manage properties',
    images: 'Property photos',
    users: 'Manage users',
    bookings: 'Manage bookings',
    payments: 'Manage payments',
    reports: 'Reports',
};

const adminLinks = [
    ['/admin', 'Dashboard'],
    ['/admin/properties', 'Properties'],
    ['/admin/property-images', 'Photos'],
    ['/admin/users', 'Users'],
    ['/admin/bookings', 'Bookings'],
    ['/admin/payments', 'Payments'],
    ['/admin/reports', 'Reports'],
];

function Table({
    columns,
    rows,
    action,
}: {
    columns: [string, string][];
    rows: Row[];
    action?: (row: Row) => ReactNode;
}) {
    return (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                    <tr>
                        {columns.map(([key, title]) => (
                            <th key={key} className="px-4 py-3">
                                {title}
                            </th>
                        ))}
                        {action && <th className="px-4 py-3">Actions</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {rows.map((row, index) => (
                        <tr key={String(row.id ?? index)}>
                            {columns.map(([key]) => (
                                <td key={key} className="px-4 py-3 align-top">
                                    {String(row[key] ?? '—')}
                                </td>
                            ))}
                            {action && (
                                <td className="px-4 py-3">{action(row)}</td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            {!rows.length && (
                <p className="p-5 text-slate-600">No records found.</p>
            )}
        </div>
    );
}

function PropertyForm() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        location: '',
        rooms: '',
        price: '',
        type: 'Apartment',
        description: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/admin/properties');
    }

    return (
        <form
            onSubmit={submit}
            className="mb-7 grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
        >
            <h2 className="text-xl font-bold sm:col-span-2 lg:col-span-3">
                Add a property
            </h2>
            <input
                required
                placeholder="Property name"
                value={data.name}
                onChange={(event) => setData('name', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
                required
                placeholder="Location"
                value={data.location}
                onChange={(event) => setData('location', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
                required
                type="number"
                min="1"
                placeholder="Bedrooms"
                value={data.rooms}
                onChange={(event) => setData('rooms', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
                required
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Monthly price (ETB)"
                value={data.price}
                onChange={(event) => setData('price', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <select
                value={data.type}
                onChange={(event) => setData('type', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            >
                {['Apartment', 'House', 'Villa', 'Penthouse', 'Studio'].map(
                    (type) => (
                        <option key={type}>{type}</option>
                    ),
                )}
            </select>
            <textarea
                placeholder="Description"
                value={data.description}
                onChange={(event) => setData('description', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 sm:col-span-2 lg:col-span-3"
            />
            {Object.entries(errors).map(([field, error]) => (
                <p
                    key={field}
                    className="text-sm text-red-700 sm:col-span-2 lg:col-span-3"
                >
                    {error}
                </p>
            ))}
            <button
                disabled={processing}
                className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
                Add property
            </button>
        </form>
    );
}

function ImageForm({ properties }: { properties: Props['properties'] }) {
    const { data, setData, post, processing, errors } = useForm<{
        property_id: string;
        images: File[];
    }>({ property_id: '', images: [] });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/admin/property-images', { forceFormData: true });
    }

    return (
        <form
            onSubmit={submit}
            className="mb-7 grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2"
        >
            <h2 className="text-xl font-bold sm:col-span-2">
                Upload property photos
            </h2>
            <select
                required
                value={data.property_id}
                onChange={(event) => setData('property_id', event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
            >
                <option value="">Select a property</option>
                {(properties ?? []).map((property) => (
                    <option key={property.id} value={property.id}>
                        {property.name} · {property.location}
                    </option>
                ))}
            </select>
            <input
                required
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) =>
                    setData('images', Array.from(event.target.files ?? []))
                }
                className="rounded-lg border border-slate-300 px-3 py-2"
            />
            {Object.entries(errors).map(([field, error]) => (
                <p key={field} className="text-sm text-red-700 sm:col-span-2">
                    {error}
                </p>
            ))}
            <button
                disabled={processing}
                className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
                Upload photos
            </button>
        </form>
    );
}

function DeleteAction({ url, label }: { url: string; label: string }) {
    const { delete: destroy, processing } = useForm({});

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (window.confirm(`Delete ${label}?`)) {
            destroy(url);
        }
    }

    return (
        <form onSubmit={submit}>
            <button
                disabled={processing}
                className="font-semibold text-red-700 hover:underline"
            >
                Delete
            </button>
        </form>
    );
}

function UserEditor({ row }: { row: Row }) {
    const { data, setData, put, processing, errors } = useForm({
        name: String(row.name ?? ''),
        email: String(row.email ?? ''),
        phone: String(row.phone ?? ''),
        role: String(row.role ?? 'tenant'),
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put(`/admin/users/${row.id}`);
    }

    return (
        <form onSubmit={submit} className="grid min-w-64 gap-2">
            <input
                aria-label="Name"
                value={data.name}
                onChange={(event) => setData('name', event.target.value)}
                className="rounded border px-2 py-1"
            />
            <input
                aria-label="Email"
                type="email"
                value={data.email}
                onChange={(event) => setData('email', event.target.value)}
                className="rounded border px-2 py-1"
            />
            <input
                aria-label="Phone"
                value={data.phone}
                onChange={(event) => setData('phone', event.target.value)}
                className="rounded border px-2 py-1"
            />
            <select
                aria-label="Role"
                value={data.role}
                onChange={(event) => setData('role', event.target.value)}
                className="rounded border px-2 py-1"
            >
                <option value="tenant">Tenant</option>
                <option value="admin">Admin</option>
            </select>
            {Object.values(errors).map((error) => (
                <p key={error} className="text-xs text-red-700">
                    {error}
                </p>
            ))}
            <button
                disabled={processing}
                className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
            >
                Save user
            </button>
        </form>
    );
}

function BookingActions({ row }: { row: Row }) {
    return (
        <div className="flex gap-2">
            {['Approved', 'Rejected'].map((status) => (
                <button
                    key={status}
                    disabled={row.status === status}
                    onClick={() =>
                        router.patch(
                            `/admin/bookings/${row.id}`,
                            { status },
                            { preserveScroll: true },
                        )
                    }
                    className="rounded bg-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-300 disabled:opacity-50"
                >
                    {status}
                </button>
            ))}
        </div>
    );
}

function PaymentActions({ row }: { row: Row }) {
    const { data, setData, processing } = useForm({
        admin_note: String(row.admin_note ?? ''),
    });
    return (
        <div className="min-w-52 space-y-2">
            <textarea
                aria-label="Admin note"
                value={data.admin_note}
                onChange={(event) => setData('admin_note', event.target.value)}
                placeholder="Admin note"
                className="w-full rounded border px-2 py-1"
            />
            <div className="flex gap-2">
                {['Approved', 'Rejected'].map((status) => (
                    <button
                        key={status}
                        disabled={processing || row.status !== 'Pending'}
                        onClick={() =>
                            router.patch(
                                `/admin/payments/${row.id}`,
                                { status, admin_note: data.admin_note },
                                { preserveScroll: true },
                            )
                        }
                        className="rounded bg-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-300 disabled:opacity-50"
                    >
                        {status}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default function AdminManage({
    section,
    rows = [],
    properties = [],
    stats,
    status,
}: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const columns: Record<Props['section'], [string, string][]> = {
        properties: [
            ['id', 'ID'],
            ['name', 'Property'],
            ['location', 'Location'],
            ['rooms', 'Bedrooms'],
            ['price', 'Monthly price'],
            ['type', 'Type'],
        ],
        images: [
            ['property_name', 'Property'],
            ['image_name', 'Image file'],
        ],
        users: [
            ['id', 'ID'],
            ['name', 'Name'],
            ['email', 'Email'],
            ['phone', 'Phone'],
            ['role', 'Role'],
        ],
        bookings: [
            ['id', 'ID'],
            ['tenant_name', 'Tenant'],
            ['tenant_email', 'Email'],
            ['property_name', 'Property'],
            ['location', 'Location'],
            ['move_in_date', 'Move-in'],
            ['status', 'Status'],
        ],
        payments: [
            ['id', 'ID'],
            ['tenant_name', 'Tenant'],
            ['property_name', 'Property'],
            ['amount', 'Amount'],
            ['payment_method', 'Method'],
            ['transaction_reference', 'Reference'],
            ['status', 'Status'],
            ['admin_note', 'Admin note'],
        ],
        reports: [
            ['id', 'ID'],
            ['tenant_name', 'Tenant'],
            ['property_name', 'Property'],
            ['amount', 'Amount'],
            ['status', 'Status'],
            ['created_at', 'Date'],
        ],
    };
    const action =
        section === 'properties'
            ? (row: Row) => (
                  <DeleteAction
                      url={`/admin/properties/${row.id}`}
                      label={String(row.name)}
                  />
              )
            : section === 'images'
              ? (row: Row) => (
                    <>
                        <img
                            src={`/uploads/properties/${encodeURIComponent(String(row.image_name))}`}
                            alt={String(row.property_name)}
                            className="mb-2 h-16 w-24 rounded object-cover"
                        />
                        <DeleteAction
                            url={`/admin/property-images/${row.id}`}
                            label="this photo"
                        />
                    </>
                )
              : section === 'users'
                ? (row: Row) => (
                      <div className="space-y-3">
                          <UserEditor row={row} />
                          <DeleteAction
                              url={`/admin/users/${row.id}`}
                              label={String(row.name)}
                          />
                      </div>
                  )
                : section === 'bookings'
                  ? (row: Row) => <BookingActions row={row} />
                  : section === 'payments'
                    ? (row: Row) => <PaymentActions row={row} />
                    : undefined;

    return (
        <SmartRentLayout title={titles[section]}>
            <main className="mx-auto max-w-7xl px-6 py-8">
                <nav className="mb-6 flex flex-wrap gap-2">
                    {adminLinks.map(([href, label]) => (
                        <Link
                            key={href}
                            href={href}
                            className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                <h1 className="mb-6 text-3xl font-bold">{titles[section]}</h1>
                {status && (
                    <p className="mb-5 rounded-lg bg-green-50 p-3 text-green-800">
                        {status}
                    </p>
                )}
                {Object.entries(errors).map(([field, error]) => (
                    <p
                        key={field}
                        role="alert"
                        className="mb-3 rounded-lg bg-red-50 p-3 text-red-800"
                    >
                        {error}
                    </p>
                ))}
                {section === 'properties' && <PropertyForm />}
                {section === 'images' && <ImageForm properties={properties} />}
                {section === 'reports' && (
                    <section className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(stats ?? {}).map(([label, value]) => (
                            <article
                                key={label}
                                className="rounded-xl bg-white p-5 shadow-sm"
                            >
                                <p className="text-sm text-slate-500">
                                    {label.replace(
                                        /[A-Z]/g,
                                        (letter) => ` ${letter.toLowerCase()}`,
                                    )}
                                </p>
                                <p className="mt-2 text-2xl font-bold">
                                    {Number(value).toLocaleString()}
                                </p>
                            </article>
                        ))}
                    </section>
                )}
                {section === 'reports' && (
                    <h2 className="mb-4 text-xl font-bold">Recent payments</h2>
                )}
                <Table columns={columns[section]} rows={rows} action={action} />
            </main>
        </SmartRentLayout>
    );
}
