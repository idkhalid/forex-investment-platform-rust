import { Head } from '@inertiajs/react';
import { useState } from 'react';
import UserLayout from '../../layouts/UserLayout';

interface PromotionToolItem {
    id: number;
    name: string;
    banner: string;
}

export default function Promotions({
    tools,
    referralCode,
}: {
    tools: PromotionToolItem[];
    referralCode: string;
}) {
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    const copySnippet = (id: number, snippet: string) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(snippet);
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        }
    };

    return (
        <UserLayout>
            <Head title="Promotional Tool" />
            <div className="row layout-top-spacing">
                {tools.map((tool) => {
                    const snippet = `<a href="${origin}/register/${referralCode}" target="_blank"><img src="${origin}${tool.banner}" alt="${tool.name}"/></a>`;
                    return (
                        <div
                            key={tool.id}
                            className="col-xl-4 col-lg-4 col-md-6 col-sm-12 col-12 layout-spacing"
                        >
                            <div className="widget-content widget-content-area br-6 cork-card p-3">
                                <div className="card bg-transparent border-0">
                                    <h6 className="text-white mb-3">{tool.name}</h6>
                                    <img
                                        className="w-100 d-block mx-auto mb-3 rounded"
                                        src={tool.banner}
                                        alt={tool.name}
                                    />
                                    <textarea
                                        className="form-control mb-2"
                                        style={{ fontSize: '13px' }}
                                        rows={4}
                                        value={snippet}
                                        readOnly
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copySnippet(tool.id, snippet)}
                                        className="btn btn-primary btn-block text-white"
                                    >
                                        <i className="fa fa-copy mr-1" />
                                        {copiedId === tool.id ? 'Copied!' : 'Copy'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </UserLayout>
    );
}
