import { Link } from '@inertiajs/react';
import SmartRentLayout from '@/components/SmartRentLayout';

type Property = {
    id: number;
    name: string;
    location: string;
    rooms: number;
    price: number;
    type: string;
    description: string | null;
    image: string | null;
};

type Props = {
    properties: {
        data: Property[];
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
    filters: {
        search?: string;
        location?: string;
        type?: string;
        min_price?: string;
        max_price?: string;
        rooms?: string;
    };
    types: string[];
};

export default function Properties({ properties, filters, types }: Props) {
    return (
        <SmartRentLayout title="Available properties">
            <section className="bg-gradient-to-r from-slate-950 to-blue-900 px-6 py-12 text-white">
                <div className="mx-auto max-w-7xl">
                    <h1 className="text-4xl font-bold">Find your next home</h1>
                    <p className="mt-3 text-slate-200">
                        Search available rentals across SmartRent.
                    </p>
                </div>
            </section>
            <main className="mx-auto max-w-7xl px-6 py-8">
                <form
                    method="get"
                    action="/properties"
                    className="mb-8 grid gap-3 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
                >
                    <input
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Keyword"
                        className="rounded-lg border border-slate-300 px-3 py-2"
                    />
                    <input
                        name="location"
                        defaultValue={filters.location}
                        placeholder="Location"
                        className="rounded-lg border border-slate-300 px-3 py-2"
                    />
                    <select
                        name="type"
                        defaultValue={filters.type ?? ''}
                        className="rounded-lg border border-slate-300 px-3 py-2"
                    >
                        <option value="">All types</option>
                        {types.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                    <input
                        name="min_price"
                        type="number"
                        min="0"
                        defaultValue={filters.min_price}
                        placeholder="Min price"
                        className="rounded-lg border border-slate-300 px-3 py-2"
                    />
                    <input
                        name="max_price"
                        type="number"
                        min="0"
                        defaultValue={filters.max_price}
                        placeholder="Max price"
                        className="rounded-lg border border-slate-300 px-3 py-2"
                    />
                    <div className="flex gap-2">
                        <select
                            name="rooms"
                            defaultValue={filters.rooms ?? ''}
                            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
                        >
                            <option value="">Bedrooms</option>
                            {Array.from(
                                { length: 10 },
                                (_, index) => index + 1,
                            ).map((count) => (
                                <option key={count} value={count}>
                                    {count}
                                </option>
                            ))}
                        </select>
                        <button className="rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700">
                            Search
                        </button>
                    </div>
                </form>

                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Available homes</h2>
                    <p className="text-sm text-slate-600">
                        {properties.total} found
                    </p>
                </div>
                {properties.data.length ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {properties.data.map((property) => (
                            <article
                                key={property.id}
                                className="overflow-hidden rounded-2xl bg-white shadow-sm"
                            >
                                {property.image ? (
                                    <img
                                        src={`/uploads/properties/${encodeURIComponent(property.image)}`}
                                        alt={property.name}
                                        className="h-52 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-52 items-center justify-center bg-sky-100 text-6xl">
                                        🏠
                                    </div>
                                )}
                                <div className="p-5">
                                    <p className="text-sm font-semibold text-blue-700">
                                        {property.type}
                                    </p>
                                    <h3 className="mt-1 text-xl font-bold">
                                        {property.name}
                                    </h3>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {property.location} · {property.rooms}{' '}
                                        bedrooms
                                    </p>
                                    <p className="mt-4 text-xl font-bold text-blue-700">
                                        {Number(
                                            property.price,
                                        ).toLocaleString()}{' '}
                                        ETB{' '}
                                        <span className="text-sm font-normal text-slate-500">
                                            / month
                                        </span>
                                    </p>
                                    <Link
                                        href={`/properties/${property.id}`}
                                        className="mt-4 block rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
                                    >
                                        View details
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white p-10 text-center text-slate-600">
                        No properties match those filters.
                    </div>
                )}
                <nav className="mt-8 flex flex-wrap justify-center gap-2">
                    {properties.links.map((link, index) => {
                        const label = link.label
                            .replace(/&laquo;|&raquo;/g, '')
                            .trim();

                        return link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={`rounded-md px-3 py-2 text-sm ${link.active ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'}`}
                            >
                                {label}
                            </Link>
                        ) : (
                            <span
                                key={index}
                                className="rounded-md bg-slate-200 px-3 py-2 text-sm text-slate-400"
                            >
                                {label}
                            </span>
                        );
                    })}
                </nav>
            </main>
        </SmartRentLayout>
    );
}
