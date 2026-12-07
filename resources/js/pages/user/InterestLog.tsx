import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface InvestItem {
    id: number;
    amount: string;
    interest: string;
    period: number;
    hours: number;
    time_name: string;
    return_rec_time: number;
    next_time: string;
    last_time: string | null;
    status: boolean;
    capital_status: boolean;
    trx: string | null;
    created_at: string;
    plan?: {
        id: number;
        name: string;
    } | null;
}

interface InterestLogProps {
    invests: InvestItem[];
}

function formatCountdown(nextIso: string, nowMs: number): string {
    const distance = new Date(nextIso).getTime() - nowMs;
    if (distance <= 0) return 'COMPLETE';
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    return `${days}d: ${hours}h ${minutes}m ${seconds}s `;
}

function computeProgress(startIso: string, endIso: string, nowMs: number): string {
    const start = new Date(startIso).getTime();
    const end = new Date(endIso).getTime();
    const diff = end - start;
    if (diff <= 0) return '100%';
    const elapsed = nowMs - start;
    const pct = Math.min(100, Math.max(0, (elapsed / diff) * 100));
    return `${pct.toFixed(2)}%`;
}

export default function InterestLog({ invests }: InterestLogProps) {
    const { general } = usePage<SharedProps>().props;
    const curText = general?.cur_text ?? 'IDR';
    const [nowMs, setNowMs] = useState<number>(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    return (
        <UserLayout>
            <Head title="Interest log" />
            <div className="row layout-top-spacing">
                <UserBreadcrumb title="Interest log" />

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    <Link href="/user/plan" className="btn btn-primary">
                        Invesment Plan
                    </Link>
                </div>

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    {invests.length === 0 ? (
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
                        invests.map((data) => {
                            const receivedTotal = (
                                data.return_rec_time * Number(data.interest)
                            ).toFixed(2);
                            const startRef = data.last_time ?? data.created_at;

                            return (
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
                                        <div
                                            className="col-12 text-white"
                                            style={{ fontSize: '16px' }}
                                        >
                                            {data.plan?.name ?? 'Plan'} - {Number(data.amount)}{' '}
                                            {curText}
                                        </div>
                                    </div>

                                    <div id="TrxDetails">
                                        <div className="row mt-4">
                                            <div className="col-4">Received</div>
                                            <div className="col-8 text-right">
                                                {data.return_rec_time}x{Number(data.interest)} ={' '}
                                                {Number(receivedTotal)} {curText}
                                            </div>
                                        </div>
                                        <div className="row mt-2">
                                            <div className="col-5">Initiation time</div>
                                            <div className="col-7 text-right">
                                                {new Date(data.created_at).toLocaleString()}
                                            </div>
                                        </div>
                                        <div className="row mt-2">
                                            <div className="col-3">Return</div>
                                            <div className="col-9 text-right">
                                                {Number(data.interest)} {curText} every{' '}
                                                {data.time_name}
                                                <br />
                                                for{' '}
                                                {data.period === -1
                                                    ? 'Lifetime'
                                                    : `${data.period} ${data.time_name}`}
                                                {data.capital_status ? ' + Capital' : ''}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row mt-2" id="TrxFooter">
                                        <div className="col-12">
                                            {data.status ? (
                                                <>
                                                    <p className="demo countdown timess2 text-warning mb-1">
                                                        {formatCountdown(data.next_time, nowMs)}
                                                    </p>
                                                    <div className="progress">
                                                        <div
                                                            className="progress-bar progress-bar-striped bg-success"
                                                            role="progressbar"
                                                            style={{
                                                                width: computeProgress(
                                                                    startRef,
                                                                    data.next_time,
                                                                    nowMs,
                                                                ),
                                                            }}
                                                        />
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="badge badge-success">
                                                    Completed
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
