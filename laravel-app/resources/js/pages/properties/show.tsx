import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import SmartRentLayout from '@/components/SmartRentLayout';

type Property = {
    id: number;
    name: string;
    location: string;
    rooms: number;
    price: number;
    type: string;
    description: string | null;
    images: string[];
    booked: boolean;
};

type Props = {
    property: Property;
    auth: { user: { role: string } | null };
};

export default function PropertyDetails({ property, auth }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        move_in_date: '',
    });
    const { errors: pageErrors } = usePage<{ errors: Record<string, string> }>()
        .props;

    function book(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(`/tenant/properties/${property.id}/book`);
    }

    return (
        <SmartRentLayout title={property.name}>
            <main className="mx-auto max-w-5xl px-6 py-10">
                <Link
                    href="/properties"
                    className="text-sm font-semibold text-blue-700 hover:underline"
                >
                    ← Back to properties
                </Link>
                <section className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm">
                    <div className="grid gap-3 bg-slate-200 p-3 sm:grid-cols-2">
                        {property.images.length ? (
                            property.images.map((image) => (
                                <img
                                    key={image}
                                    src={`/uploads/properties/${encodeURIComponent(image)}`}
                                    alt={property.name}
                                    className="h-64 w-full rounded-xl object-cover"
                                />
                            ))
                        ) : (
                            <div className="flex h-64 items-center justify-center text-6xl">
                                🏠
                            </div>
                        )}
                    </div>
                    <div className="grid gap-8 p-6 sm:p-9 md:grid-cols-[1fr_280px]">
                        <div>
                            <p className="font-semibold text-blue-700">
                                {property.type}
                            </p>
                            <h1 className="mt-2 text-3xl font-bold">
                                {property.name}
                            </h1>
                            <p className="mt-3 text-slate-600">
                                {property.location} · {property.rooms} bedrooms
                            </p>
                            <p className="mt-6 leading-7 text-slate-700">
                                {property.description ||
                                    'No description available.'}
                            </p>
                        </div>
                        <aside className="rounded-xl bg-slate-50 p-5">
                            <p className="text-2xl font-bold text-blue-700">
                                {Number(property.price).toLocaleString()} ETB
                            </p>
                            <p className="text-sm text-slate-500">per month</p>
                            {property.booked ? (
                                <p className="mt-5 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">
                                    This property has an approved booking.
                                </p>
                            ) : auth.user?.role === 'tenant' ? (
                                <form
                                    onSubmit={book}
                                    className="mt-5 space-y-3"
                                >
                                    <label
                                        htmlFor="move_in_date"
                                        className="block text-sm font-semibold"
                                    >
                                        Preferred move-in date
                                    </label>
                                    <input
                                        id="move_in_date"
                                        type="date"
                                        min={new Date()
                                            .toISOString()
                                            .slice(0, 10)}
                                        required
                                        value={data.move_in_date}
                                        onChange={(event) =>
                                            setData(
                                                'move_in_date',
                                                event.target.value,
                                            )
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2"
                                    />
                                    {errors.move_in_date && (
                                        <p className="text-sm text-red-700">
                                            {errors.move_in_date}
                                        </p>
                                    )}
                                    {pageErrors.property && (
                                        <p className="text-sm text-red-700">
                                            {pageErrors.property}
                                        </p>
                                    )}
                                    <button
                                        disabled={processing}
                                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
                                    >
                                        Request booking
                                    </button>
                                </form>
                            ) : (
                                <Link
                                    href="/login"
                                    className="mt-5 block rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white"
                                >
                                    Sign in to book
                                </Link>
                            )}
                        </aside>
                    </div>
                </section>
            </main>
        </SmartRentLayout>
    );
}
