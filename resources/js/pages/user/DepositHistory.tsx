import { Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface DepositLog {
    id: number;
    trx: string;
    amount: string;
    charge: string;
    rate: string;
    final_amo: string;
    method_currency: string;
    gateway_name: string;
    status: number;
    detail: string | null;
    admin_feedback: string | null;
    created_at: string;
}

interface DepositHistoryProps {
    deposits: DepositLog[];
    curSym: string;
    curText: string;
}

function statusBadge(status: number) {
    if (status === 1) return <span className="text-success">Complete</span>;
    if (status === 2) return <span className="text-warning">Pending</span>;
    if (status === 3) return <span className="text-danger">Cancel</span>;
    return <span className="text-muted">Initiated</span>;
}

export default function DepositHistory({ deposits, curSym, curText }: DepositHistoryProps) {
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const toggleExpand = (id: number) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    return (
        <UserLayout>
            <Head title="Deposit History" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Deposit History" />

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    {deposits.length === 0 ? (
                        <div
                            className="widget-content widget-content-area br-6 p-4 text-center text-muted"
                            style={{
                                background: '#1f1f1f',
                                borderRadius: '5px',
                                boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                            }}
                        >
                            No history found.
                        </div>
                    ) : (
                        deposits.map((data) => {
                            const isOpen = expandedId === data.id;
                            return (
                                <div
                                    key={data.id}
                                    className="widget-content widget-content-area br-6 p-3 mb-3"
                                    style={{
                                        background: '#1f1f1f',
                                        borderRadius: '5px',
                                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => toggleExpand(data.id)}
                                >
                                    <div className="row">
                                        <div
                                            className="col-8 text-white"
                                            style={{ fontSize: '16px' }}
                                        >
                                            <b>#{data.trx}</b>
                                        </div>
                                        <div
                                            className="col-4 text-success text-right"
                                            style={{ fontSize: '16px' }}
                                        >
                                            {curSym}
                                            {Number(data.amount)}
                                        </div>
                                    </div>

                                    {isOpen ? (
                                        <div id="TrxDetails">
                                            <div className="row mt-3">
                                                <div className="col-6">Deposit Status</div>
                                                <div className="col-6 text-right">
                                                    {statusBadge(data.status)}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-6">Deposit Amount</div>
                                                <div className="col-6 text-right">
                                                    {Number(data.amount)} {curText}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-6">Charge</div>
                                                <div className="col-6 text-right">
                                                    {Number(data.charge)} {curText}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-6">Gateway</div>
                                                <div className="col-6 text-right">
                                                    {data.gateway_name}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-5">Initiation time</div>
                                                <div className="col-7 text-right">
                                                    {new Date(data.created_at).toLocaleString()}
                                                </div>
                                            </div>
                                            {data.admin_feedback && (
                                                <div className="row mt-2">
                                                    <div className="col-5">Admin Feedback</div>
                                                    <div className="col-7 text-right text-warning">
                                                        {data.admin_feedback}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="row mt-2" id="TrxFooter">
                                            <div className="col-8 text-muted">
                                                {new Date(data.created_at).toLocaleString()}
                                            </div>
                                            <div className="col-4 text-right">
                                                {statusBadge(data.status)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
