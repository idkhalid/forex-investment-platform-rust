import { Head, usePage } from '@inertiajs/react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TransactionItem {
    id: number;
    trx: string;
    trx_type: string;
    amount: string;
    charge: string;
    post_balance: string;
    wallet_type: string;
    details: string | null;
    created_at: string;
}

interface TransactionsProps {
    walletType: string;
    pageTitle?: string;
    transactions: TransactionItem[];
}

export default function Transactions({
    pageTitle = 'Transaction History',
    transactions,
}: TransactionsProps) {
    const { general } = usePage<SharedProps>().props;
    const curSym = general?.cur_sym ?? 'Rp';

    return (
        <UserLayout>
            <Head title={pageTitle} />
            <div className="row layout-top-spacing" id="cancel-row">
                <UserBreadcrumb title={pageTitle} />

                <div className="col-xl-12 col-lg-12 col-sm-12 layout-spacing">
                    {transactions.length === 0 ? (
                        <div
                            className="widget-content widget-content-area br-6 p-4 text-center text-muted"
                            style={{
                                background: '#1f1f1f',
                                borderRadius: '5px',
                                boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                            }}
                        >
                            No result found
                        </div>
                    ) : (
                        transactions.map((data) => (
                            <div
                                key={data.id}
                                className="widget-content widget-content-area br-6 p-3 mb-3"
                                style={{
                                    background: '#1f1f1f',
                                    borderRadius: '5px',
                                    boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                }}
                            >
                                <div className="row">
                                    <div className="col-8 text-white" style={{ fontSize: '16px' }}>
                                        <b>#{data.trx}</b>
                                    </div>
                                    <div className="col-4 text-right" style={{ fontSize: '16px' }}>
                                        <strong
                                            className={
                                                data.trx_type === '+'
                                                    ? 'text-success'
                                                    : 'text-danger'
                                            }
                                        >
                                            {data.trx_type === '+' ? '+' : '-'}{' '}
                                            {Number(data.amount)} {curSym}
                                        </strong>
                                    </div>
                                </div>

                                <div className="row mt-2" id="TrxFooter">
                                    <div className="col-12">{data.details}</div>
                                    <div className="col-12 mt-2 text-muted">
                                        {new Date(data.created_at).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
