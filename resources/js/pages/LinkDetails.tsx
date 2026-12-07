import { Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface LinkDetailsProps {
    title: string;
    content: string;
}

const publicStyles = [
    '/assets/templates/cork/landing2/css/bootstrap.min.css',
    '/assets/templates/cork/landing2/css/style.css',
];

export default function LinkDetails({ title, content }: LinkDetailsProps) {
    useThemeStyles(publicStyles, '', 'body { background: #14192d; color: #fff; }');

    return (
        <>
            <Head title={title} />
            <header className="header-section py-3" style={{ background: '#0e1222' }}>
                <div className="container d-flex justify-content-between align-items-center">
                    <Link href="/">
                        <img
                            src="/assets/images/logoIcon/logo.png"
                            alt="logo"
                            style={{ width: '180px' }}
                        />
                    </Link>
                    <Link href="/" className="text-white">
                        Back to Home
                    </Link>
                </div>
            </header>

            <section className="py-5">
                <div className="container">
                    <div className="p-4 rounded" style={{ background: '#1c233f' }}>
                        <h2 className="text-warning mb-4">{title}</h2>
                        <div
                            className="text-light"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    </div>
                </div>
            </section>
        </>
    );
}
