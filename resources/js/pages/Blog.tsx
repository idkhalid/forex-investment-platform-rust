import { Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface BlogItem {
    id: number;
    slug: string;
    title: string;
    description: string;
    image: string;
}

interface BlogProps {
    blogs: BlogItem[];
}

const publicStyles = [
    '/assets/templates/cork/landing2/css/bootstrap.min.css',
    '/assets/templates/cork/landing2/css/style.css',
];

function stripHtml(html: string): string {
    return html.replace(/<[^>]+>/g, '').slice(0, 180);
}

export default function Blog({ blogs }: BlogProps) {
    useThemeStyles(publicStyles, '', 'body { background: #14192d; color: #fff; }');

    return (
        <>
            <Head title="Blog" />
            <header className="header-section py-3" style={{ background: '#0e1222' }}>
                <div className="container d-flex justify-content-between align-items-center">
                    <Link href="/">
                        <img
                            src="/assets/images/logoIcon/logo.png"
                            alt="logo"
                            style={{ width: '180px' }}
                        />
                    </Link>
                    <div>
                        <Link href="/" className="text-white mr-4">
                            Home
                        </Link>
                        <Link href="/plan" className="text-white mr-4">
                            Plan
                        </Link>
                        <Link href="/contact" className="text-white mr-4">
                            Contact
                        </Link>
                        <Link href="/login" className="btn btn-warning btn-sm text-white">
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            <section className="py-5">
                <div className="container">
                    <h2 className="text-center text-white font-weight-bold mb-5">
                        Our Latest News
                    </h2>
                    <div className="row">
                        {blogs.map((data) => (
                            <div key={data.id} className="col-lg-4 col-md-6 mb-4">
                                <div
                                    className="rounded overflow-hidden h-100 d-flex flex-column"
                                    style={{
                                        background: '#1c233f',
                                        boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
                                    }}
                                >
                                    <img
                                        src={`/assets/images/frontend/blog/thumb_${data.image}`}
                                        alt={data.title}
                                        className="w-100"
                                        style={{ height: '200px', objectFit: 'cover' }}
                                    />
                                    <div className="p-4 d-flex flex-column flex-grow-1">
                                        <h5 className="mb-2">
                                            <Link
                                                href={`/blog/details/${data.slug}/${data.id}`}
                                                className="text-white"
                                            >
                                                {data.title}
                                            </Link>
                                        </h5>
                                        <p className="text-light small flex-grow-1">
                                            {stripHtml(data.description)}...
                                        </p>
                                        <Link
                                            href={`/blog/details/${data.slug}/${data.id}`}
                                            className="btn btn-warning btn-sm text-white align-self-start mt-3"
                                        >
                                            Read More
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
