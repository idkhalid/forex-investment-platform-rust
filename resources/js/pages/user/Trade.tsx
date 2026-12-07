import { Form, Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TradeItem {
    id: number;
    coin: string;
    amount: string;
    ratestake: string;
    endrate: string | null;
    status: number;
    stakestart: string;
    dateend: string;
    gotime: string;
    market: number;
    winlose: number;
    created_at: string;
}

interface TradeProps {
    selectedCoin: string;
    trades: TradeItem[];
    currentPrice: string | null;
}

const PAIRS = [
    { value: 'btcusd', label: 'BTC/USD', tv: 'COINBASE:BTCUSD' },
    { value: 'btceth', label: 'BTC/ETH', tv: 'BINANCE:ETHBTC' },
    { value: 'btcltc', label: 'BTC/LTC', tv: 'BINANCE:LTCBTC' },
    { value: 'dogeusd', label: 'DOGE/USD', tv: 'COINBASE:DOGEUSD' },
    { value: 'bcdusd', label: 'BCD/USD', tv: 'BINANCE:BTCUSDT' },
    { value: 'bchusd', label: 'BCH/USD', tv: 'COINBASE:BCHUSD' },
    { value: 'btgusd', label: 'BTG/USD', tv: 'BINANCE:BTCUSDT' },
    { value: 'dashusd', label: 'DASH/USD', tv: 'COINBASE:DASHUSD' },
    { value: 'xlmusd', label: 'XLM/USD', tv: 'COINBASE:XLMUSD' },
    { value: 'xrpusd', label: 'XRP/USD', tv: 'COINBASE:XRPUSD' },
    { value: 'bnbusd', label: 'BNB/USD', tv: 'BINANCE:BNBUSDT' },
    { value: 'eurusd', label: 'EUR/USD', tv: 'FX:EURUSD' },
    { value: 'eurgbp', label: 'EUR/GBP', tv: 'FX:EURGBP' },
    { value: 'eurjpy', label: 'EUR/JPY', tv: 'FX:EURJPY' },
    { value: 'usdjpy', label: 'USD/JPY', tv: 'FX:USDJPY' },
    { value: 'usdcad', label: 'USD/CAD', tv: 'FX:USDCAD' },
    { value: 'gbpusd', label: 'GBP/USD', tv: 'FX:GBPUSD' },
    { value: 'gbpjpy', label: 'GBP/JPY', tv: 'FX:GBPJPY' },
    { value: 'audusd', label: 'AUD/USD', tv: 'FX:AUDUSD' },
];

const DURATIONS = [
    { value: '30s', label: '30 Second' },
    { value: '1m', label: '1 Minutes' },
    { value: '2m', label: '2 Minutes' },
    { value: '3m', label: '3 Minutes' },
    { value: '5m', label: '5 Minutes' },
    { value: '10m', label: '10 Minutes' },
    { value: '1h', label: '1 Hour' },
    { value: '1d', label: '1 Days' },
    { value: '1w', label: '1 Week' },
    { value: '1mo', label: '1 Month' },
];

function durationLabel(gotime: string): string {
    return DURATIONS.find((d) => d.value === gotime)?.label ?? gotime;
}

export default function Trade({ selectedCoin, trades: initialTrades }: TradeProps) {
    const { general } = usePage<SharedProps>().props;
    const curSym = general?.cur_sym ?? 'Rp';

    const [trades, setTrades] = useState<TradeItem[]>(initialTrades);
    const [marketDir, setMarketDir] = useState<number>(0);
    const [activeTrade, setActiveTrade] = useState<TradeItem | null>(null);
    const [nowMs, setNowMs] = useState<number>(() => Date.now());

    useEffect(() => {
        setTrades(initialTrades);
    }, [initialTrades]);

    useEffect(() => {
        const ticker = window.setInterval(() => setNowMs(Date.now()), 1000);
        return () => window.clearInterval(ticker);
    }, []);

    useEffect(() => {
        const poller = window.setInterval(async () => {
            try {
                const res = await fetch('/user/tradelist', {
                    headers: { Accept: 'application/json' },
                });
                if (res.ok) {
                    const data = (await res.json()) as TradeItem[];
                    setTrades(data);
                    setActiveTrade((prev) =>
                        prev ? (data.find((t) => t.id === prev.id) ?? prev) : null,
                    );
                }
            } catch {
                // ignore transient network errors
            }
        }, 2000);
        return () => window.clearInterval(poller);
    }, []);

    const activePair =
        PAIRS.find((p) => p.value === selectedCoin.toLowerCase()) ?? PAIRS[0];

    useEffect(() => {
        const container = document.getElementById('tradingview_be7e9');
        if (!container) return;
        container.innerHTML = '';

        const initWidget = () => {
            const win = window as unknown as {
                TradingView?: {
                    widget: new (opts: Record<string, unknown>) => unknown;
                };
            };
            if (win.TradingView) {
                new win.TradingView.widget({
                    autosize: true,
                    symbol: activePair.tv,
                    interval: '1',
                    timezone: 'Etc/UTC',
                    theme: 'dark',
                    style: '1',
                    locale: 'en',
                    toolbar_bg: '#f1f3f6',
                    enable_publishing: false,
                    allow_symbol_change: true,
                    studies: ['BB@tv-basicstudies', 'PSAR@tv-basicstudies'],
                    container_id: 'tradingview_be7e9',
                });
            }
        };

        const existingScript = document.querySelector('script[data-tv-chart="true"]');
        if (existingScript) {
            initWidget();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.dataset.tvChart = 'true';
        script.onload = initWidget;
        document.body.appendChild(script);
    }, [activePair.tv]);

    const remainingSecs = activeTrade
        ? Math.max(0, Math.floor((new Date(activeTrade.dateend).getTime() - nowMs) / 1000))
        : 0;
    const dCount = Math.floor(remainingSecs / 86400);
    const hCount = Math.floor((remainingSecs % 86400) / 3600);
    const mCount = Math.floor((remainingSecs % 3600) / 60);
    const sCount = Math.floor(remainingSecs % 60);

    return (
        <UserLayout>
            <Head title="Trade" />
            <div className="row layout-top-spacing px-3">
                <UserBreadcrumb title="Trade" />

                <div
                    className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 my-3 p-3 layout-spacing"
                    style={{
                        background: '#1f1f1f',
                        borderRadius: '5px',
                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                    }}
                >
                    <div className="form-group">
                        <select
                            className="form-control"
                            value={selectedCoin.toLowerCase()}
                            onChange={(e) => {
                                router.get(
                                    '/user/trade',
                                    { cr: e.target.value },
                                    { preserveScroll: true },
                                );
                            }}
                        >
                            {PAIRS.map((p) => (
                                <option key={p.value} value={p.value}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="tradingview-widget-container">
                        <div id="tradingview_be7e9" style={{ height: '500px' }} />
                    </div>

                    <Form action="/user/trade" method="post" id="form-B">
                        {({ errors, processing }) => (
                            <div className="row mt-3">
                                {Object.keys(errors).length > 0 && (
                                    <div className="col-12">
                                        <div className="alert alert-danger">
                                            {Object.values(errors)[0]}
                                        </div>
                                    </div>
                                )}

                                <input type="hidden" name="coin" value={selectedCoin} />
                                <input type="hidden" name="market" value={marketDir} />

                                <div className="col-md-5 col-12">
                                    <div className="input-group mb-4">
                                        <div className="input-group-prepend">
                                            <span
                                                className="input-group-text"
                                                style={{ background: 'none' }}
                                            >
                                                {curSym}
                                            </span>
                                        </div>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="amount"
                                            placeholder="Enter Amount"
                                            name="amount"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-5 col-12">
                                    <div className="input-group mb-4">
                                        <div className="input-group-prepend">
                                            <span
                                                className="input-group-text"
                                                style={{ background: 'none' }}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="feather feather-clock"
                                                >
                                                    <circle cx="12" cy="12" r="10" />
                                                    <polyline points="12 6 12 12 16 14" />
                                                </svg>
                                            </span>
                                        </div>
                                        <select
                                            id="gotime"
                                            name="gotime"
                                            className="form-control"
                                            defaultValue="30s"
                                            required
                                        >
                                            {DURATIONS.map((d) => (
                                                <option key={d.value} value={d.value}>
                                                    {d.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="col-md-12 col-12">
                                    <div className="form-group row">
                                        <div className="col-6 col-lg-2 col-md-6">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                onClick={() => setMarketDir(0)}
                                                className="btn btn-success d-block mx-auto w-100"
                                                style={{ boxShadow: '0 0 0 transparent' }}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="feather feather-chevron-up"
                                                >
                                                    <polyline points="18 15 12 9 6 15" />
                                                </svg>{' '}
                                                Buy 180%
                                            </button>
                                        </div>
                                        <div className="col-6 col-lg-2 col-md-6">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                onClick={() => setMarketDir(1)}
                                                className="btn btn-danger d-block mx-auto w-100"
                                                style={{ boxShadow: '0 0 0 transparent' }}
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="feather feather-chevron-down"
                                                >
                                                    <polyline points="6 9 12 15 18 9" />
                                                </svg>{' '}
                                                Sell 180%
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Form>
                </div>

                <div className="col-xl-12 col-lg-12 col-md-12 col-sm-12 col-12 layout-spacing">
                    <h5 className="d-block mx-auto mb-3">History</h5>
                    <div id="result">
                        {trades.map((item) => {
                            const timz = durationLabel(item.gotime);
                            const isBuy = item.market === 0;
                            const isWin = item.winlose === 1;

                            return (
                                <div
                                    key={item.id}
                                    onClick={() => setActiveTrade(item)}
                                    className="widget-content widget-content-area br-6 p-3 mb-3"
                                    style={{
                                        background: '#1f1f1f',
                                        borderRadius: '5px',
                                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <div className="row">
                                        <div
                                            className="col-6 text-white"
                                            style={{ fontSize: '16px' }}
                                        >
                                            <b>{item.coin}</b>
                                        </div>
                                        <div
                                            className="col-6 text-right"
                                            style={{ fontSize: '16px' }}
                                        >
                                            <span
                                                className={
                                                    isBuy ? 'text-success' : 'text-danger'
                                                }
                                            >
                                                {isBuy ? 'Buy' : 'Sell'}
                                            </span>{' '}
                                            <span className="text-white">{timz}</span>
                                        </div>
                                    </div>

                                    <div className="row mt-2" id="TrxFooter">
                                        <div className="col-7 text-muted">
                                            {new Date(item.created_at).toLocaleString()}
                                        </div>
                                        <div className="col-5 text-right">
                                            {item.status === 1 ? (
                                                <span
                                                    className={
                                                        isWin ? 'text-success' : 'text-danger'
                                                    }
                                                >
                                                    <i className="fas fa-chart-area mr-1" />
                                                    {curSym} {Number(item.amount)}
                                                </span>
                                            ) : (
                                                <span className="text-warning">
                                                    <i className="fas fa-circle-notch fa-spin text-warning mr-1" />{' '}
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {activeTrade && (
                <div
                    className="modal fade show d-block"
                    tabIndex={-1}
                    role="dialog"
                    style={{ background: 'rgba(0,0,0,0.75)' }}
                >
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Stake Details</h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setActiveTrade(null)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                {activeTrade.status === 0 && (
                                    <div className="d-block mx-auto text-center mb-3">
                                        <div
                                            id="cd-circle"
                                            className="d-flex justify-content-around text-center"
                                        >
                                            <div className="countdown">
                                                <div className="clock-count-container">
                                                    <h3 className="clock-val text-warning">
                                                        {dCount}
                                                    </h3>
                                                </div>
                                                <h6 className="clock-text">Days</h6>
                                            </div>
                                            <div className="countdown">
                                                <div className="clock-count-container">
                                                    <h3 className="clock-val text-warning">
                                                        {hCount}
                                                    </h3>
                                                </div>
                                                <h6 className="clock-text">Hours</h6>
                                            </div>
                                            <div className="countdown">
                                                <div className="clock-count-container">
                                                    <h3 className="clock-val text-warning">
                                                        {mCount}
                                                    </h3>
                                                </div>
                                                <h6 className="clock-text">Mins</h6>
                                            </div>
                                            <div className="countdown">
                                                <div className="clock-count-container">
                                                    <h3 className="clock-val text-warning">
                                                        {sCount}
                                                    </h3>
                                                </div>
                                                <h6 className="clock-text">Sec</h6>
                                            </div>
                                        </div>
                                        <hr style={{ borderColor: '#333333' }} />
                                    </div>
                                )}

                                {[
                                    {
                                        label: 'Stake Date',
                                        val: new Date(activeTrade.created_at).toLocaleString(),
                                    },
                                    { label: 'Market', val: activeTrade.coin },
                                    {
                                        label: 'Amount Stake',
                                        val: `${curSym} ${Number(activeTrade.amount)}`,
                                    },
                                    {
                                        label: 'Type',
                                        val: `${activeTrade.market === 0 ? 'Buy' : 'Sell'} ${durationLabel(activeTrade.gotime)}`,
                                    },
                                    {
                                        label: 'Date End',
                                        val: new Date(activeTrade.dateend).toLocaleString(),
                                    },
                                    { label: 'Rate Stake', val: activeTrade.ratestake },
                                    {
                                        label: 'Rate End',
                                        val: activeTrade.endrate ?? activeTrade.ratestake,
                                    },
                                ].map((r) => (
                                    <div
                                        key={r.label}
                                        className="row py-1 border-bottom border-secondary"
                                    >
                                        <div className="col-6 text-white font-weight-bold">
                                            {r.label}
                                        </div>
                                        <div className="col-6 text-white text-right">{r.val}</div>
                                    </div>
                                ))}

                                <div className="row py-1 border-bottom border-secondary">
                                    <div className="col-6 text-white font-weight-bold">Status</div>
                                    <div className="col-6 text-right">
                                        {activeTrade.status === 1 ? (
                                            activeTrade.winlose === 1 ? (
                                                <span className="badge badge-success">Win</span>
                                            ) : (
                                                <span className="badge badge-danger">Lost</span>
                                            )
                                        ) : (
                                            <span className="text-warning">
                                                <i className="fas fa-circle-notch fa-spin mr-1" />
                                                Pending
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="row py-1">
                                    <div className="col-6 text-white font-weight-bold">
                                        Win/Lost
                                    </div>
                                    <div className="col-6 text-white text-right">
                                        {curSym} {Number(activeTrade.amount)} (100%)
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setActiveTrade(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </UserLayout>
    );
}
