import { Form, Head, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import UserLayout from '../../layouts/UserLayout';
import type { SharedProps } from '../../types';

interface TradeOrderItem {
    id: number;
    amount: string;
    coin: string;
    ratestake: string;
    endrate: string | null;
    status: number;
    gotime: string;
    market: number;
    winlose: number;
    dateend: string;
}

interface TradeProps {
    trades: TradeOrderItem[];
    currentPrice: string | null;
}

const durations = [
    { value: '30s', label: '30 Second' },
    { value: '1m', label: '1 Minutes' },
    { value: '2m', label: '2 Minutes' },
    { value: '3m', label: '3 Minutes' },
    { value: '5m', label: '5 Minutes' },
    { value: '10m', label: '10 Minutes' },
    { value: '1h', label: '1 Hour' },
    { value: '1d', label: '1 Days' },
    { value: '1w', label: '1 Week' },
    { value: '1M', label: '1 Month' },
];

export default function Trade({ trades, currentPrice }: TradeProps) {
    const { auth } = usePage<SharedProps>().props;
    const [symbol, setSymbol] = useState('BTCUSD');
    const [market, setMarket] = useState<number>(0);
    const widgetContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initWidget = () => {
            const tv = (window as unknown as { TradingView?: { widget: new (opts: object) => void } })
                .TradingView;
            if (!tv || !widgetContainerRef.current) return;
            widgetContainerRef.current.innerHTML = '';
            new tv.widget({
                autosize: true,
                symbol: `COINBASE:${symbol}`,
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
        };

        if ((window as unknown as { TradingView?: unknown }).TradingView) {
            initWidget();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = initWidget;
        document.body.appendChild(script);
    }, [symbol]);

    return (
        <UserLayout>
            <Head title="Trade" />

            <div className="row layout-top-spacing">
                <div className="col-12 mb-3">
                    <div className="cork-card p-3">
                        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                            <h5 className="text-white mb-0">
                                Trading Terminal (Demo Balance: {auth.user?.balance_demo ?? '0.00'})
                            </h5>
                            <span className="badge badge-warning p-2">
                                BTC/USD: {currentPrice ? `$${currentPrice}` : 'Live feed'}
                            </span>
                        </div>

                        <div className="form-group">
                            <select
                                className="form-control"
                                value={symbol}
                                onChange={(e) => setSymbol(e.target.value)}
                            >
                                <option value="BTCUSD">BTC/USD</option>
                                <option value="ETHUSD">ETH/USD</option>
                                <option value="EURUSD">EUR/USD</option>
                                <option value="GBPUSD">GBP/USD</option>
                            </select>
                        </div>

                        <div className="tradingview-widget-container mb-3">
                            <div
                                id="tradingview_be7e9"
                                ref={widgetContainerRef}
                                style={{ height: '480px' }}
                            />
                        </div>

                        <Form action="/user/trade" method="post">
                            {({ errors, processing }) => (
                                <div className="row mt-3">
                                    <input type="hidden" name="coin" value="BTCUSD" />
                                    <input type="hidden" name="market" value={market} />

                                    <div className="col-md-6 col-12 mb-3">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Enter Amount"
                                            name="amount"
                                            defaultValue="100"
                                            required
                                        />
                                        {errors.amount && (
                                            <p className="text-danger small mt-1">{errors.amount}</p>
                                        )}
                                    </div>

                                    <div className="col-md-6 col-12 mb-3">
                                        <select
                                            name="gotime"
                                            className="form-control"
                                            defaultValue="1m"
                                        >
                                            {durations.map((d) => (
                                                <option key={d.value} value={d.value}>
                                                    {d.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-6 col-lg-3">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            onClick={() => setMarket(0)}
                                            className="btn btn-success btn-block"
                                        >
                                            <i className="fas fa-chevron-up mr-1" /> Buy 180%
                                        </button>
                                    </div>
                                    <div className="col-6 col-lg-3">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            onClick={() => setMarket(1)}
                                            className="btn btn-danger btn-block"
                                        >
                                            <i className="fas fa-chevron-down mr-1" /> Sell 180%
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Form>
                    </div>
                </div>

                <div className="col-12">
                    <div className="cork-card p-3">
                        <h5 className="text-white mb-3">Recent Trade Orders</h5>
                        {trades.length === 0 ? (
                            <p className="text-muted mb-0">No trade orders yet.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-dark table-striped mb-0">
                                    <thead>
                                        <tr>
                                            <th>Coin</th>
                                            <th>Direction</th>
                                            <th>Amount</th>
                                            <th>Entry Rate</th>
                                            <th>End Rate</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {trades.map((t) => (
                                            <tr key={t.id}>
                                                <td>{t.coin}</td>
                                                <td
                                                    className={
                                                        t.market === 0
                                                            ? 'text-success'
                                                            : 'text-danger'
                                                    }
                                                >
                                                    {t.market === 0 ? 'Buy' : 'Sell'} ({t.gotime})
                                                </td>
                                                <td>{t.amount}</td>
                                                <td>{t.ratestake}</td>
                                                <td>{t.endrate ?? '-'}</td>
                                                <td>
                                                    {t.status === 0 ? (
                                                        <span className="badge badge-warning">
                                                            Pending
                                                        </span>
                                                    ) : t.winlose === 1 ? (
                                                        <span className="badge badge-success">
                                                            Win
                                                        </span>
                                                    ) : (
                                                        <span className="badge badge-danger">
                                                            Lose
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
