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
    featured: boolean;
    capital_back_status: boolean;
    lifetime_status: boolean;
    repeat_time: number;
}

interface HomeProps {
    sitename: string;
    plans: PlanItem[];
}

const landingStyles = [
    '/assets/templates/cork/landing2/css/custom/ctm/icofont.min.css',
    '/assets/templates/cork/landing2/css/custom/ctm/magnific-popup.css',
    '/assets/templates/cork/landing2/css/custom/ctm/app.css',
];

export default function Home({ sitename, plans }: HomeProps) {
    useThemeStyles(landingStyles, '');
    const { auth } = usePage<SharedProps>().props;
    const [investAmount, setInvestAmount] = useState<number>(100);
    const [dailyPercent, setDailyPercent] = useState<number>(10);

    const profits = useMemo(() => {
        const safeAmount = Number.isFinite(investAmount) && investAmount > 0 ? investAmount : 0;
        const daily = (safeAmount * dailyPercent) / 100;
        return {
            daily: daily.toFixed(1),
            weekly: (daily * 7).toFixed(1),
            monthly: (daily * 30).toFixed(1),
        };
    }, [investAmount, dailyPercent]);

    return (
        <>
            <Head title={`${sitename} - Investment & Trading`} />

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
                                                <a href="#header-section">admin@autotrading.my.id</a>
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
                                    style={{ height: '90px' }}
                                />
                            </Link>
                        </div>

                        <div
                            className="collapse navbar-collapse nav-main justify-content-center show"
                            id="navbarNav"
                        >
                            <ul className="navbar-nav text-uppercase" id="primary-menu">
                                <li className="nav-item">
                                    <a className="nav-link" href="#about-section">
                                        About
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <a className="nav-link" href="#investment-section">
                                        Investment Plans
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/register">
                                        Register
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
                                                        value={investAmount}
                                                        min={1}
                                                        max={50000}
                                                        onChange={(e) =>
                                                            setInvestAmount(Number(e.target.value))
                                                        }
                                                        className="main-form calculator-invest"
                                                    />
                                                    <div className="form-dropdown">
                                                        <select
                                                            className="form-btn-dropdown calculator-profit"
                                                            value={dailyPercent}
                                                            onChange={(e) =>
                                                                setDailyPercent(
                                                                    Number(e.target.value),
                                                                )
                                                            }
                                                        >
                                                            <option value={10}>
                                                                Starter (10% Daily)
                                                            </option>
                                                            <option value={15}>
                                                                Silver (15% Daily)
                                                            </option>
                                                            <option value={20}>
                                                                Gold (20% Daily)
                                                            </option>
                                                            <option value={30}>
                                                                Platinum (30% Daily)
                                                            </option>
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
                                                    {profits.daily}
                                                </span>
                                                <h4>Daily profit</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-weekly">
                                                    {profits.weekly}
                                                </span>
                                                <h4>Profit per week</h4>
                                            </div>
                                        </div>
                                        <div className="col-lg-4 col-md-4 col-sm-4">
                                            <div className="text-box">
                                                $
                                                <span className="calculator-result-monthly">
                                                    {profits.monthly}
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
                                        Cryptocurrency and forex trading have become essential
                                        pillars of modern finance. At {sitename}, we help clients
                                        participate in automated market strategies and earn
                                        transparent returns.
                                    </p>
                                    <p className="about-description">
                                        By investing with {sitename}, you gain access to scheduled
                                        profit distributions, a live demo trading terminal, and
                                        multi-level referral commissions.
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
                                            Personal account for each investor with detailed
                                            transaction statistics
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
                                            Demo balance &amp; multi-level referral bonuses for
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
                                            Automated scheduled returns with transparent payout
                                            tracking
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
                                        Choose the plan that works best for you.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="row justify-content-center">
                            {plans.map((plan) => {
                                const isFixed = Number(plan.fixed_amount) > 0;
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
                                                                ? plan.fixed_amount
                                                                : `${plan.minimum} - ${plan.maximum}`}
                                                        </b>
                                                    </span>
                                                    <span className="d-block pb-2">
                                                        Return:{' '}
                                                        <b>
                                                            {plan.interest}
                                                            {plan.interest_status ? '%' : ''} /{' '}
                                                            {plan.times}h
                                                        </b>
                                                    </span>
                                                    <span className="d-block">
                                                        Capital Back:{' '}
                                                        <b>
                                                            {plan.capital_back_status
                                                                ? 'Yes'
                                                                : 'No'}
                                                        </b>
                                                    </span>
                                                </h4>
                                                <div className="part-cart">
                                                    <Link href="/register">Invest now</Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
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

            <footer className="footer-section">
                <div className="overlay">
                    <div className="footer-content">
                        <div className="container">
                            <div className="row text-center">
                                <div className="col-lg-12">
                                    <div className="footer-text">
                                        <h5 className="footer-title">
                                            Open your free account now
                                        </h5>
                                        <h2 className="footer-subtitle">
                                            START TRADING &amp; INVESTING TODAY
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
                                                <li>
                                                    <Link href="/login">Member Login</Link>
                                                </li>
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
