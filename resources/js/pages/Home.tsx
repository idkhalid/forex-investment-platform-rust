import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface PlanItem {
    id: number;
    name: string;
    minimum: string;
    maximum: string;
    fixed_amount: string;
    interest: string;
    interest_status: boolean;
    times: number;
    time_name?: string;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface FooterLinkItem {
    id: number;
    slug: string;
    title: string;
}

interface HomeProps {
    sitename: string;
    curSym?: string;
    curText?: string;
    plans: PlanItem[];
    links?: FooterLinkItem[];
}

const landingStyles = [
    '/assets/templates/cork/landing2/css/custom/ctm/icofont.min.css',
    '/assets/templates/cork/landing2/css/custom/ctm/magnific-popup.css',
    '/assets/templates/cork/landing2/css/custom/ctm/app.css',
];

const calculatorTiers = [
    { value: 10, label: 'Bronze (10% Daily)' },
    { value: 15, label: 'Silver (15% Daily)' },
    { value: 20, label: 'Gold (20% Daily)' },
    { value: 30, label: 'Platinum (30% Daily)' },
    { value: 40, label: 'Diamond (40% Daily)' },
    { value: 50, label: 'Titanium (50% Daily)' },
    { value: 70, label: 'Elite (70% Daily)' },
];

export default function Home({
    sitename,
    curSym = 'Rp',
    curText = 'IDR',
    plans,
    links = [],
}: HomeProps) {
    useThemeStyles(landingStyles, '');
    const { auth, status } = usePage<SharedProps>().props;
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    const [investAmount1, setInvestAmount1] = useState<number>(100);
    const [dailyPercent1, setDailyPercent1] = useState<number>(10);

    const [investAmount2, setInvestAmount2] = useState<number>(100);
    const [dailyPercent2, setDailyPercent2] = useState<number>(10);

    const profits1 = useMemo(() => {
        const safe = Number.isFinite(investAmount1) && investAmount1 > 0 ? investAmount1 : 0;
        const daily = (safe * dailyPercent1) / 100;
        return {
            daily: daily.toFixed(1),
            weekly: (daily * 7).toFixed(1),
            monthly: (daily * 30).toFixed(1),
        };
    }, [investAmount1, dailyPercent1]);

    const profits2 = useMemo(() => {
        const safe = Number.isFinite(investAmount2) && investAmount2 > 0 ? investAmount2 : 0;
        const daily = (safe * dailyPercent2) / 100;
        return {
            daily: daily.toFixed(1),
            weekly: (daily * 7).toFixed(1),
            monthly: (daily * 30).toFixed(1),
        };
    }, [investAmount2, dailyPercent2]);

    return (
        <>
            <Head title={`${sitename} - Home`} />

            <header className="header-section" id="header-section">
                <div className="header-top">
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-6 col-md-6 d-flex justify-content-start reunir-content-center">
                                <div className="header-left">
                                    <ul>
                                        <li className="header-left-list">
                                            <p className="header-left-text">
                                                <span className="header-left-icon">
                                                    <i className="icofont-headphone-alt" />
                                                </span>
                                                Support
                                            </p>
                                        </li>
                                        <li className="header-left-list">
                                            <p className="header-left-text">
                                                <span className="header-left-icon">
                                                    <i className="icofont-email" />
                                                </span>
                                                <Link href="/contact">admin@ocfxworld.web.id</Link>
                                            </p>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-lg-6 col-md-6 d-flex justify-content-end reunir-content-center">
                                <div className="header-right" />
                            </div>
                        </div>
                    </div>
                </div>

                <nav id="navbar" className="navbar navbar-expand-lg navbar-light reunir-navbar">
                    <div className="container">
                        <div className="logo-section">
                            <Link className="logo-title navbar-brand" href="/">
                                <img
                                    src="/assets/images/logoIcon/logo.png"
                                    alt="logo"
                                    style={{ height: '125px' }}
                                />
                            </Link>
                        </div>

                        <button
                            className="navbar-toggler"
                            type="button"
                            onClick={() => setMobileNavOpen((v) => !v)}
                            aria-label="Toggle navigation"
                        >
                            <i className="icofont-navigation-menu" />
                        </button>

                        <div
                            className={`collapse navbar-collapse nav-main justify-content-center ${mobileNavOpen ? 'show' : ''}`}
                            id="navbarNav"
                        >
                            <ul className="navbar-nav text-uppercase" id="primary-menu">
                                <li className="nav-item">
                                    <a className="nav-link" href="#about-section">
                                        About
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <a className="nav-link" href="#affiliate-section">
                                        Affiliates
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <a className="nav-link" href="#investment-section">
                                        Investment Plans
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/blog">
                                        Blog
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/contact">
                                        Contact
                                    </Link>
                                </li>
                                <li className="nav-item d-lg-none d-xl-none d-md-none">
                                    <Link
                                        className="nav-link"
                                        href={auth.user ? '/user/dashboard' : '/login'}
                                    >
                                        {auth.user ? 'Dashboard' : 'Login'}
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="right-side-box">
                            <Link
                                className="join-btn text-uppercase font-weight-bold"
                                href={auth.user ? '/user/dashboard' : '/login'}
                            >
                                {auth.user ? 'Dashboard' : 'Login'}
                            </Link>
                        </div>
                    </div>
                </nav>
            </header>

            <section className="banner-section">
                <div
                    className="overlay ripple-container"
                    style={{
                        backgroundImage:
                            'url(/assets/templates/cork/landing2/media/lnd/head.jpg)',
                    }}
                >
                    <div className="container">
                        <div className="total-slide">
                            <div className="row text-left">
                                <div className="col-lg-7">
                                    <div className="banner-text">
                                        <h1 className="font-light">Invest in {sitename}</h1>
                                    </div>
                                    <h3 className="banner-bottom-text">
                                        Get your first profit in a few minutes
                                    </h3>
                                    <div className="get-start text-uppercase font-weight-bold d-flex flex-column flex-lg-row">
                                        <Link href="/register">Open free account</Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="calculate-aria">
                <div className="overlay">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-lg-6 col-md-10">
                                <div className="calculate-left">
                                    <div className="row">
                                        <div className="d-flex align-items-center col-lg-2 col-md-2 col-sm-2">
                                            <div className="icon-box">
                                                <i className="ren-calculator" />
                                            </div>
                                        </div>
                                        <div className="col-lg-10 col-md-10 col-sm-10">
                                            <div className="form-group">
                                                <h2 className="amount">Calculate your profit</h2>
                                                <div className="input-dropdown">
                                                    <input
                                                        type="number"
                                                        value={investAmount1}
                                                        min={1}
                                                        max={50000}
                                                        placeholder="$100"
                                                        onChange={(e) =>
                                                            setInvestAmount1(Number(e.target.value))
                                                        }
                                                        className="main-form calculator-invest"
                                                    />
                                                    <div className="form-dropdown">
                                                        <select
                                                            className="form-btn-dropdown calculator-profit"
                                                            value={dailyPercent1}
                                                            onChange={(e) =>
                                                                setDailyPercent1(
                                                                    Number(e.target.value),
                                                                )
                                                            }
                                                        >
                                                            {calculatorTiers.map((t) => (
                                                                <option
                                                                    key={t.value}
                                                                    value={t.value}
                                                                >
                                                                    {t.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-6 col-md-10 text-center">
                                <div className="calculate-right">
                                    <div className="row justify-content-end">
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-daily">
                                                    {profits1.daily}
                                                </span>
                                                <h4>Daily profit</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-weekly">
                                                    {profits1.weekly}
                                                </span>
                                                <h4>Profit per week</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-monthly">
                                                    {profits1.monthly}
                                                </span>
                                                <h4>Profit per month</h4>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="about-section navigation" id="about-section">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-7">
                            <div className="about-left">
                                <div className="about-text">
                                    <h2 className="about-subtitle">About us</h2>
                                    <p className="about-description">
                                        Cryptocurrency has long been a common means of online
                                        payments for a large number of people around the world, but
                                        there is still a need to exchange conventional fiat money
                                        for digital currency. At {sitename} we solve this problem by
                                        helping to make an exchange between cryptocurrency and fiat
                                        money, and earn on the difference in rates.
                                    </p>
                                    <p className="about-description">
                                        At {sitename} we give our clients the opportunity to earn
                                        with us. By investing in {sitename} you increase the working
                                        capital of the company, subsequently we can make more
                                        exchange transactions and earn more profit and share them
                                        with you.
                                    </p>
                                    <p className="about-description">
                                        {sitename} is a guaranteed cryptocurrency earning
                                        opportunity for everyone: we try to attract new partners and
                                        share our experience with like-minded people all over the
                                        world.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-5">
                            <div className="about-right d-flex justify-content-center">
                                <div className="video-box justify-content-end">
                                    <img
                                        src="/assets/templates/cork/landing2/media/lnd/woman.svg"
                                        alt="About"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="choose-section">
                <div className="overlay">
                    <div className="container text-center">
                        <div className="row">
                            <div className="col-12 col-md-4 col-lg-4">
                                <div className="single-item">
                                    <div className="icon-box">
                                        <img
                                            src="/assets/templates/cork/landing2/media/lnd/security.svg"
                                            alt="Security"
                                        />
                                    </div>
                                    <div className="text-box">
                                        <h2 className="single-item-title">
                                            User-friendly interface
                                        </h2>
                                        <h3 className="single-item-description">
                                            We have developed a personal account for each investor,
                                            where you can see detailed statistics on your
                                            contribution
                                        </h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-4">
                                <div className="single-item">
                                    <div className="icon-box">
                                        <img
                                            src="/assets/templates/cork/landing2/media/lnd/daily-income.svg"
                                            alt="Bonus"
                                        />
                                    </div>
                                    <div className="text-box">
                                        <h2 className="single-item-title">Registration bonus</h2>
                                        <h3 className="single-item-description">
                                            Guaranteed sign-up bonus and good bonuses for your
                                            invited users
                                        </h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4 col-lg-4">
                                <div className="single-item">
                                    <div className="icon-box">
                                        <img
                                            src="/assets/templates/cork/landing2/media/lnd/invest-fild.svg"
                                            alt="Profit"
                                        />
                                    </div>
                                    <div className="text-box">
                                        <h2 className="single-item-title">High profit</h2>
                                        <h3 className="single-item-description">
                                            With us you can earn up to 100% per month, which is
                                            several times higher than standard investment proposals
                                        </h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="investment-section" id="investment-section">
                <div className="overlay">
                    <div className="container text-center">
                        <div className="row d-flex justify-content-center">
                            <div className="col-lg-8 text-center">
                                <div className="investment-text">
                                    <h5 className="investment-title">Risk-Free solutions</h5>
                                    <h2 className="investment-subtitle">INVESTMENT PLAN</h2>
                                    <p className="investment-title-describe">
                                        For your investments to be profitable, you need to know
                                        where you are investing. Choose the plan that works best for
                                        you.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="row justify-content-center">
                            {plans.map((plan) => {
                                const isFixed = Number(plan.fixed_amount) > 0;
                                const timeLabel = plan.time_name ?? `${plan.times} Hours`;
                                return (
                                    <div
                                        key={plan.id}
                                        className="col-lg-4 col-md-6 mb-4 text-center"
                                    >
                                        <div className="single-item">
                                            <div className="single-image">
                                                <img
                                                    src="/assets/templates/cork/landing2/media/lnd/usdt.jpg"
                                                    alt={plan.name}
                                                />
                                            </div>
                                            <div className="part-prize">
                                                <h3>{plan.name}</h3>
                                                <h4 className="min-max">
                                                    <span className="d-block pb-2">
                                                        Amount:{' '}
                                                        <b>
                                                            {isFixed
                                                                ? `${curSym}${Number(plan.maximum).toLocaleString()}`
                                                                : `${curSym}${Number(plan.minimum).toLocaleString()} - ${curSym}${Number(plan.maximum).toLocaleString()}`}
                                                        </b>
                                                    </span>
                                                    <span className="d-block pb-2">
                                                        Profit:{' '}
                                                        <b>
                                                            {plan.interest}
                                                            {plan.interest_status
                                                                ? '%'
                                                                : ` ${curText}`}{' '}
                                                            Every {timeLabel}
                                                        </b>
                                                    </span>
                                                    <span className="d-block pb-2">
                                                        Contract:{' '}
                                                        <b>
                                                            For{' '}
                                                            {plan.lifetime_status
                                                                ? 'Lifetime'
                                                                : `${plan.repeat_time} ${timeLabel}`}
                                                        </b>
                                                    </span>
                                                </h4>
                                            </div>
                                            <div className="part-cart">
                                                <Link href="/register">Invest now</Link>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            <section className="calculate-aria calc-second">
                <div className="overlay">
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-lg-6 col-md-10">
                                <div className="calculate-left">
                                    <div className="row">
                                        <div className="d-flex align-items-center col-lg-2 col-md-2 col-sm-2">
                                            <div className="icon-box">
                                                <i className="ren-calculator" />
                                            </div>
                                        </div>
                                        <div className="col-lg-10 col-md-10 col-sm-10">
                                            <div className="form-group">
                                                <h2 className="amount">Calculate your profit</h2>
                                                <div className="input-dropdown">
                                                    <input
                                                        type="number"
                                                        value={investAmount2}
                                                        min={1}
                                                        max={50000}
                                                        placeholder="$100"
                                                        onChange={(e) =>
                                                            setInvestAmount2(Number(e.target.value))
                                                        }
                                                        className="main-form calculator-area-invest"
                                                    />
                                                    <div className="form-dropdown">
                                                        <select
                                                            className="form-btn-dropdown calculator-area-profit"
                                                            value={dailyPercent2}
                                                            onChange={(e) =>
                                                                setDailyPercent2(
                                                                    Number(e.target.value),
                                                                )
                                                            }
                                                        >
                                                            {calculatorTiers.map((t) => (
                                                                <option
                                                                    key={t.value}
                                                                    value={t.value}
                                                                >
                                                                    {t.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-6 col-md-10 text-center">
                                <div className="calculate-right">
                                    <div className="row justify-content-end">
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-area-daily">
                                                    {profits2.daily}
                                                </span>
                                                <h4>DAILY PROFIT</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-area-weekly">
                                                    {profits2.weekly}
                                                </span>
                                                <h4>PROFIT PER WEEK</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-area-monthly">
                                                    {profits2.monthly}
                                                </span>
                                                <h4>PROFIT PER MONTH</h4>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="invest-section">
                <div className="overlay">
                    <div className="container">
                        <div className="row d-flex justify-content-center">
                            <div className="col-lg-10 text-center">
                                <div className="invest-text">
                                    <h5 className="invest-title">HOW DOES IT WORK?</h5>
                                    <h2 className="invest-subtitle">THREE STEPS TO START</h2>
                                    <p className="invest-title-describe">
                                        There is nothing easier than making a profit with our
                                        company
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-lg-4 col-md-4 col-sm-4 text-center reunir-content-center">
                                <div className="single-box location-left">
                                    <div className="img-box">
                                        <div className="font-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/sign-up.svg"
                                                alt="Create account"
                                            />
                                        </div>
                                        <div className="back-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/sign-up-white.svg"
                                                alt="Create account"
                                            />
                                        </div>
                                    </div>
                                    <div className="text-box">
                                        <Link href="/register">
                                            First step
                                            <i className="ren-arrowright" />
                                        </Link>
                                        <h3>Create an account</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-4 col-md-4 col-sm-4 text-center reunir-content-center">
                                <div className="single-box">
                                    <div className="img-box">
                                        <div className="font-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/deposit.svg"
                                                alt="Make deposit"
                                            />
                                        </div>
                                        <div className="back-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/deposit-white.svg"
                                                alt="Make deposit"
                                            />
                                        </div>
                                    </div>
                                    <div className="text-box">
                                        <Link href="/register">
                                            Second Step
                                            <i className="ren-arrowright" />
                                        </Link>
                                        <h3>Make a deposit</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-4 col-md-4 col-sm-4 text-center reunir-content-center">
                                <div className="single-box location-right">
                                    <div className="img-box">
                                        <div className="font-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/withdraw-1.svg"
                                                alt="Withdraw profit"
                                            />
                                        </div>
                                        <div className="back-side">
                                            <img
                                                src="/assets/templates/cork/landing2/media/lnd/withdraw-1-white.svg"
                                                alt="Withdraw profit"
                                            />
                                        </div>
                                    </div>
                                    <div className="text-box">
                                        <Link href="/register">
                                            Third step
                                            <i className="ren-arrowright" />
                                        </Link>
                                        <h3>Withdraw your profit</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="affiliate-section" id="affiliate-section">
                <div className="overlay">
                    <div className="container">
                        <div className="row d-flex justify-content-center">
                            <div className="col-lg-10 text-center">
                                <div className="affiliate-text">
                                    <h5 className="affiliate-title">Increased percentage</h5>
                                    <h2 className="affiliate-subtitle">Affiliate program</h2>
                                    <p className="affiliate-title-describe">
                                        With us you can earn without investing your own money.
                                        Invite friends and earn together with them. You will receive
                                        5% of each deposit of your referred partner for life, as
                                        well as 2% and 0.5% of deposits on the second and third
                                        levels. This income is credited to your balance, which you
                                        can immediately withdraw to your wallet.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-lg-12 text-center">
                                <div className="part-cart">
                                    <Link href="/register">Become a Partner</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="referral-section">
                <div className="container">
                    <div className="row referral-section-item">
                        <div className="col-lg-2 col-md-2 col-sm-2">
                            <div className="referral-img">
                                <img
                                    src="/assets/templates/cork/landing2/media/lnd/referral-img.png"
                                    alt="Referral"
                                />
                            </div>
                        </div>
                        <div className="col-lg-10 col-md-10 col-sm-10">
                            <div className="referral-section-right">
                                <div className="referral-text">
                                    <h5 className="referral-title">3 levels</h5>
                                    <h2 className="referral-subtitle">Affiliate program</h2>
                                    <p className="referral-title-describe">
                                        For our active partners, we offer the following terms of
                                        cooperation:
                                    </p>
                                </div>
                                <div className="row">
                                    <div className="col-lg-11 col-sm-12">
                                        <div className="row">
                                            <div className="col-lg-4 col-md-4 col-sm-4">
                                                <div className="referral-single-item">
                                                    <div className="icon-box">
                                                        <i className="ren-people1" />
                                                    </div>
                                                    <div className="text-box">
                                                        <span className="percentage">5%</span>
                                                        <h4 className="item-text">Line 1</h4>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-4 col-md-4 col-sm-4">
                                                <div className="referral-single-item">
                                                    <div className="icon-box">
                                                        <i className="ren-people2 bg-second" />
                                                    </div>
                                                    <div className="text-box">
                                                        <span className="percentage">2%</span>
                                                        <h4 className="item-text">Line 2</h4>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-lg-4 col-md-4 col-sm-4">
                                                <div className="referral-single-item">
                                                    <div className="icon-box">
                                                        <i className="ren-people3 bg-third" />
                                                    </div>
                                                    <div className="text-box">
                                                        <span className="percentage">0.5%</span>
                                                        <h4 className="item-text">Line 3</h4>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="deposit-section">
                <div className="container">
                    <div className="row d-flex justify-content-center">
                        <div className="col-lg-8 text-center">
                            <div className="deposit-text">
                                <h5 className="deposit-title">Payment methods</h5>
                                <h2 className="deposit-subtitle">DEPOSITS AND PAYOUTS</h2>
                                <p className="deposit-title-describe">
                                    You can start investing or order a payment in any convenient
                                    way, which are supported by our platform
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-lg-6 col-md-5 col-sm-12 reunir-content-center">
                            <div className="row d-flex justify-content-start">
                                <div className="col-lg-8">
                                    <div className="payment-methods-outer">
                                        <div className="payment-methods">
                                            <div className="icon-gallery">
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/card-icon.png"
                                                            alt="Card"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/payeer.png"
                                                            alt="Payeer"
                                                        />
                                                    </div>
                                                    <h5 className="icon-title">Payeer</h5>
                                                </div>
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/bitcoin.png"
                                                            alt="Bitcoin"
                                                        />
                                                    </div>
                                                    <h5 className="icon-title">Bitcoin</h5>
                                                </div>
                                            </div>
                                            <div className="icon-gallery">
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/litecoin.png"
                                                            alt="Litecoin"
                                                        />
                                                    </div>
                                                    <h5 className="icon-title">Litecoin</h5>
                                                </div>
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/ethereum.png"
                                                            alt="Ethereum"
                                                        />
                                                    </div>
                                                    <h5 className="icon-title">Ethereum</h5>
                                                </div>
                                                <div className="icon-box">
                                                    <div className="icon-img">
                                                        <img
                                                            src="/assets/templates/cork/landing2/media/lnd/ripple.png"
                                                            alt="Ripple"
                                                        />
                                                    </div>
                                                    <h5 className="icon-title">Ripple</h5>
                                                </div>
                                            </div>
                                            <div className="link-box">
                                                <Link href="/register">Learn more</Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6 col-md-7 col-sm-12 mt-4" style={{ zIndex: 1 }}>
                            <div className="deposit-section-right">
                                <div className="icon-box-outer">
                                    <div className="icon-box">
                                        <i className="ren-withdraw2" />
                                    </div>
                                </div>
                                <div className="icon-text">
                                    <h2 className="icon-title">No limits</h2>
                                    <p className="icon-title-describe">
                                        No deposit and withdrawal limits
                                    </p>
                                </div>
                            </div>
                            <div className="deposit-section-right">
                                <div className="icon-box-outer">
                                    <div className="icon-box icon-box-orange">
                                        <i className="ren-deposit5" />
                                    </div>
                                </div>
                                <div className="icon-text">
                                    <h2 className="icon-title">Payments 24/7</h2>
                                    <p className="icon-title-describe">Payments are automatic</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="footer-section">
                <div className="overlay">
                    <div className="footer-content">
                        <div className="container">
                            <div className="row text-center">
                                <div className="col-lg-12">
                                    <div className="social-icon">
                                        <ul className="icon-area">
                                            <li className="social-nav">
                                                <a href="#header-section">
                                                    <i className="icofont-facebook" />
                                                </a>
                                            </li>
                                            <li className="social-nav">
                                                <a href="#header-section">
                                                    <i className="icofont-twitter" />
                                                </a>
                                            </li>
                                            <li className="social-nav">
                                                <a href="#header-section">
                                                    <i className="icofont-pinterest" />
                                                </a>
                                            </li>
                                            <li className="social-nav">
                                                <a href="#header-section">
                                                    <i className="icofont-rss" />
                                                </a>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="footer-text">
                                        <h5 className="footer-title">
                                            Open your free account now
                                        </h5>
                                        <h2 className="footer-subtitle">
                                            AND GET UP TO $100 BONUS
                                        </h2>
                                        <div className="row">
                                            <div className="col-lg-12 text-center">
                                                <div className="get-start text-uppercase font-weight-bold">
                                                    <Link href="/register">Create an account</Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="row d-flex justify-content-center my-4">
                                <div className="col-lg-6">
                                    {typeof status === 'string' && status.length > 0 && (
                                        <div className="alert alert-success mb-2">{status}</div>
                                    )}
                                    <Form action="/subscribe" method="post" className="d-flex">
                                        {({ processing }) => (
                                            <>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    placeholder="Subscribe to our newsletter..."
                                                    required
                                                    className="form-control mr-2"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn-warning font-weight-bold"
                                                >
                                                    Subscribe
                                                </button>
                                            </>
                                        )}
                                    </Form>
                                </div>
                            </div>

                            <div className="footer-bottom">
                                <div className="row d-flex justify-content-center">
                                    <div className="col-lg-6 col-md-12 d-flex justify-content-start reunir-content-center">
                                        <div className="footer-bottom-left">
                                            <p>
                                                Copyright &copy; {new Date().getFullYear()}{' '}
                                                {sitename}, All Rights Reserved.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-lg-6 col-md-12 d-flex justify-content-end reunir-content-center">
                                        <div className="footer-bottom-right">
                                            <ul>
                                                {links.length > 0 ? (
                                                    links.map((l) => (
                                                        <li key={l.id}>
                                                            <Link
                                                                href={`/links/${l.slug}/${l.id}`}
                                                            >
                                                                {l.title}
                                                            </Link>
                                                        </li>
                                                    ))
                                                ) : (
                                                    <li>
                                                        <Link href="/">Terms of use</Link>
                                                    </li>
                                                )}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
}
