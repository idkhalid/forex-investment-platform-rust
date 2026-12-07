import { Head } from '@inertiajs/react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';

interface WithdrawalLog {
    id: number;
    trx: string;
    amount: string;
    charge: string;
    rate: string;
    final_amount: string;
    after_charge: string;
    currency: string;
    method_name: string;
    withdraw_information: string | null;
    status: number;
    admin_feedback: string | null;
    created_at: string;
}

interface WithdrawHistoryProps {
    withdrawals: WithdrawalLog[];
    curSym: string;
    curText: string;
}

function statusBadge(status: number) {
    if (status === 2) return <span className="text-warning">Pending</span>;
    if (status === 1) return <span className="text-success">Completed</span>;
    if (status === 3) return <span className="text-danger">Rejected</span>;
    return <span className="text-muted">Draft</span>;
}

export default function WithdrawHistory({ withdrawals, curSym, curText }: WithdrawHistoryProps) {
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const toggleExpand = (id: number) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    return (
        <UserLayout>
            <Head title="Withdraw Log" />
            <div className="row layout-top-spacing px-3">
                <UserBreadcrumb title="Withdraw Log" />

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    {withdrawals.length === 0 ? (
                        <div
                            className="widget-content widget-content-area p-4 text-center text-muted"
                            style={{
                                background: '#1f1f1f',
                                borderRadius: '5px',
                                boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                            }}
                        >
                            No Data Found!
                        </div>
                    ) : (
                        withdrawals.map((data) => {
                            const isOpen = expandedId === data.id;
                            const amt = Number(data.amount);
                            const rate = Number(data.rate);
                            const chg = Number(data.charge);

                            return (
                                <div
                                    key={data.id}
                                    className="widget-content widget-content-area p-3 mb-3"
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
                                            {curSym} {amt}
                                        </div>
                                    </div>

                                    {isOpen ? (
                                        <div id="TrxDetails">
                                            <div className="row mt-3">
                                                <div className="col-6">Rate</div>
                                                <div className="col-6 text-right">
                                                    1 {curText} = {rate} {data.currency} ({amt}{' '}
                                                    {curText} = {(amt * rate).toFixed(2)}{' '}
                                                    {data.currency})
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-6">Charge</div>
                                                <div className="col-6 text-right">
                                                    {chg} {curText} or {(chg * rate).toFixed(2)}{' '}
                                                    {data.currency}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-6">Receiveable</div>
                                                <div className="col-6 text-right">
                                                    {Number(data.final_amount)} {data.currency}
                                                </div>
                                            </div>
                                            <div className="row mt-2">
                                                <div className="col-5">Initiation time</div>
                                                <div className="col-7 text-right">
                                                    {new Date(data.created_at).toLocaleString()}
                                                </div>
                                            </div>
                                            {data.status === 3 && data.admin_feedback && (
                                                <div className="row mt-2">
                                                    <div className="col-5">Message</div>
                                                    <div className="col-7 text-right text-danger">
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
