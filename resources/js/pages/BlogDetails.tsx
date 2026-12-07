import { Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface BlogItem {
    id: number;
    slug: string;
    title: string;
    description: string;
    image: string;
}

interface BlogDetailsProps {
    post: BlogItem;
    recentBlogs: BlogItem[];
}

const publicStyles = [
    '/assets/templates/cork/landing2/css/bootstrap.min.css',
    '/assets/templates/cork/landing2/css/style.css',
];

export default function BlogDetails({ post, recentBlogs }: BlogDetailsProps) {
    useThemeStyles(publicStyles, '', 'body { background: #14192d; color: #fff; }');

    return (
        <>
            <Head title={post.title} />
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
                        <Link href="/blog" className="text-white mr-4">
                            Blog
                        </Link>
                        <Link href="/contact" className="text-white mr-4">
                            Contact
                        </Link>
                    </div>
                </div>
            </header>

            <section className="py-5">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 mb-4">
                            <div className="p-4 rounded" style={{ background: '#1c233f' }}>
                                <img
                                    src={`/assets/images/frontend/blog/${post.image}`}
                                    alt={post.title}
                                    className="w-100 rounded mb-4"
                                />
                                <h2 className="text-white font-weight-bold mb-3">{post.title}</h2>
                                <div
                                    className="text-light"
                                    dangerouslySetInnerHTML={{ __html: post.description }}
                                />
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="p-4 rounded" style={{ background: '#1c233f' }}>
                                <h5 className="text-warning mb-3">Latest Posts</h5>
                                {recentBlogs.map((b) => (
                                    <div
                                        key={b.id}
                                        className="mb-3 pb-3 border-bottom border-secondary"
                                    >
                                        <Link
                                            href={`/blog/details/${b.slug}/${b.id}`}
                                            className="text-white font-weight-bold"
                                        >
                                            {b.title}
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
