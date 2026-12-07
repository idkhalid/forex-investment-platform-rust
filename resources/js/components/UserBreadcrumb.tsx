import { Link } from '@inertiajs/react';

interface UserBreadcrumbProps {
    title: string;
}

export default function UserBreadcrumb({ title }: UserBreadcrumbProps) {
    return (
        <div
            className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 my-3 px-4 layout-spacing cork-user-breadcrumb"
            style={{
                background: '#1f1f1f',
                borderRadius: '5px',
                boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
            }}
        >
            <h5 className="d-block mx-auto mt-4">{title}</h5>
            <div
                className="d-block mx-auto mt-3 mb-0"
                style={{ background: '#333333', borderRadius: '5px' }}
            >
                <ol
                    className="breadcrumb"
                    style={{ background: 'transparent', marginBottom: '3px' }}
                >
                    <li className="breadcrumb-item">
                        <Link href="/user/dashboard">Home</Link>
                    </li>
                    <li className="breadcrumb-item active" aria-current="page">
                        <span>{title}</span>
                    </li>
                </ol>
            </div>
        </div>
    );
}
