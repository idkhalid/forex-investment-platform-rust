import { Head, Link } from '@inertiajs/react';
import { useThemeStyles } from '../hooks/useThemeStyles';

interface PlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    time_name: string;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface PublicPlansProps {
    plans: PlanItem[];
    curSym: string;
    curText: string;
}

const publicStyles = [
    '/assets/templates/cork/landing2/css/bootstrap.min.css',
    '/assets/templates/cork/landing2/css/style.css',
];

export default function PublicPlans({ plans, curSym, curText }: PublicPlansProps) {
    useThemeStyles(publicStyles, '', 'body { background: #14192d; color: #fff; }');

    return (
        <>
            <Head title="Investment Plan" />
            <header className="header-section py-3" style={{ background: '#0e1222' }}>
                <div className="container d-flex justify-content-between align-items-center">
                    <Link href="/">
                        <img
                            src="/assets/images/logoIcon/logo.png"
                            alt="logo"
                            style={{ width: '180px' }}
                        />
                    </Link>
                    <div>
                        <Link href="/" className="text-white mr-4">
                            Home
                        </Link>
                        <Link href="/blog" className="text-white mr-4">
                            Blog
                        </Link>
                        <Link href="/contact" className="text-white mr-4">
                            Contact
                        </Link>
                        <Link href="/login" className="btn btn-warning btn-sm text-white">
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            <section className="py-5">
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="text-white font-weight-bold">
                            Investment <span className="text-warning">Plans</span>
                        </h2>
                        <p className="text-light">
                            To make a solid investment, you have to know where you are investing.
                            Find a plan which is best for you.
                        </p>
                    </div>

                    <div className="row justify-content-center">
                        {plans.map((data) => {
                            const isFixed = Number(data.fixed_amount) > 0;
                            const total = Number(data.interest) * data.repeat_time;

                            return (
                                <div key={data.id} className="col-lg-4 col-md-6 mb-4">
                                    <div
                                        className="p-4 rounded text-center h-100"
                                        style={{
                                            background: '#1c233f',
                                            border: '1px solid rgba(255,153,1,0.35)',
                                        }}
                                    >
                                        <h4 className="text-warning mb-3">{data.name}</h4>
                                        <ul className="list-unstyled text-light">
                                            <li className="py-2 border-bottom border-secondary">
                                                Return {Number(data.interest)}
                                                {data.interest_status ? '%' : ` ${curText}`}
                                            </li>
                                            <li className="py-2 border-bottom border-secondary">
                                                Every {data.time_name}
                                            </li>
                                            <li className="py-2 border-bottom border-secondary">
                                                For{' '}
                                                {!data.lifetime_status
                                                    ? `${data.repeat_time} ${data.time_name}`
                                                    : 'Lifetime'}
                                            </li>
                                            <li className="py-2">
                                                {!data.lifetime_status ? (
                                                    <>
                                                        Total {total}
                                                        {data.interest_status
                                                            ? '%'
                                                            : ` ${curText}`}{' '}
                                                        {data.capital_back_status && (
                                                            <span className="badge badge-success">
                                                                + Capital
                                                            </span>
                                                        )}
                                                    </>
                                                ) : (
                                                    'Lifetime Earning'
                                                )}
                                            </li>
                                        </ul>
                                        <div className="h5 text-warning mt-4">
                                            {!isFixed
                                                ? `${curSym}${Number(data.minimum)} - ${curSym}${Number(data.maximum)}`
                                                : `${curSym}${Number(data.fixed_amount)}`}
                                        </div>
                                        <Link
                                            href="/login"
                                            className="btn btn-warning text-white font-weight-bold mt-3 px-4"
                                        >
                                            Invest Now
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </>
    );
}
