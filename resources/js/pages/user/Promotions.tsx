import { Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface PromotionToolItem {
    id: number;
    name: string;
    banner: string;
}

interface PromotionsProps {
    tools: PromotionToolItem[];
    referralCode: string;
}

export default function Promotions({ tools, referralCode }: PromotionsProps) {
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    const resolveBannerUrl = (banner: string) => {
        if (banner.startsWith('/') || banner.startsWith('http')) return banner;
        return `/assets/images/promotions/${banner}`;
    };

    const handleCopy = (id: number, snippet: string) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(snippet);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        }
    };

    return (
        <UserLayout>
            <Head title="Promotional tools" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Promotional tools" />

                {tools.length === 0 ? (
                    <div className="col-12 layout-spacing">
                        <div
                            className="widget-content widget-content-area br-6 p-4 text-center text-muted"
                            style={{ background: '#1f1f1f' }}
                        >
                            No Tools Yet
                        </div>
                    </div>
                ) : (
                    tools.map((tool) => {
                        const bannerUrl = resolveBannerUrl(tool.banner);
                        const fullBannerUrl = bannerUrl.startsWith('http')
                            ? bannerUrl
                            : `${origin}${bannerUrl}`;
                        const snippet = `<a href="${origin}/?reference=${referralCode}" target="_blank"> <img src="${fullBannerUrl}" alt="image"/></a>`;

                        return (
                            <div
                                key={tool.id}
                                className="col-xl-4 col-lg-4 col-md-6 col-sm-12 col-12 layout-spacing"
                            >
                                <div
                                    className="widget-content widget-content-area br-6 p-3"
                                    style={{
                                        background: '#1f1f1f',
                                        borderRadius: '5px',
                                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                    }}
                                >
                                    <div
                                        className="card"
                                        style={{ background: '#262626', border: 'none' }}
                                    >
                                        <div className="thumb__350px p-2">
                                            <img
                                                className="w-100 d-block mx-auto rounded"
                                                src={bannerUrl}
                                                alt={tool.name}
                                            />
                                        </div>
                                        <div className="referral-form p-2">
                                            <textarea
                                                id={`reflink${tool.id}`}
                                                className="form-control mb-2"
                                                style={{ fontSize: '13px', height: 'auto' }}
                                                rows={4}
                                                value={snippet}
                                                readOnly
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(tool.id, snippet)}
                                                className="btn btn-primary w-100 justify-content-center text-white btn-block"
                                            >
                                                <i className="fa fa-copy" /> &nbsp;{' '}
                                                {copiedId === tool.id ? 'Copied!' : 'Copy'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </UserLayout>
    );
}
