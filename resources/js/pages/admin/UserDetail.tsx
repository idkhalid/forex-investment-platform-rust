import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import type { SharedProps, UserRekening } from '../../types';

interface TargetUser {
    id: number;
    firstname: string | null;
    lastname: string | null;
    username: string;
    email: string;
    mobile: string | null;
    image: string | null;
    balance_demo: string;
    deposit_wallet: string;
    interest_wallet: string;
    freelive: number;
    status: boolean;
    ev: boolean;
    sv: boolean;
    ts: boolean;
    tv: boolean;
    created_at: string;
}

interface UserStats {
    totalDeposit: string;
    totalWithdraw: string;
    totalTransactions: number;
    totalInvests: number;
    totalReferrals: number;
    totalCommission: string;
}

export default function AdminUserDetail({
    targetUser,
    rekening,
    parsedAddress,
    stats,
}: {
    targetUser: TargetUser;
    rekening: UserRekening | null;
    parsedAddress: Record<string, string>;
    stats: UserStats;
}) {
    const { general } = usePage<SharedProps>().props;
    const curSym = general?.cur_sym ?? 'Rp';
    const [showBalanceModal, setShowBalanceModal] = useState(false);

    const fullName =
        [targetUser.firstname, targetUser.lastname].filter(Boolean).join(' ') ||
        targetUser.username;

    return (
        <AdminLayout
            title={`User Detail - ${targetUser.username}`}
            actions={
                <Link href="/admin/users" className="btn btn-sm btn--primary">
                    <i className="la la-fw la-backward" /> Go Back
                </Link>
            }
        >
            <Head title={`User Detail - ${targetUser.username}`} />

            <div className="row mb-none-30">
                <div className="col-xl-3 col-lg-5 col-md-5 mb-30">
                    <div className="card b-radius--10 overflow-hidden box--shadow1">
                        <div className="card-body p-0">
                            <div className="p-3 bg--white">
                                <div>
                                    <img
                                        src={
                                            targetUser.image
                                                ? `/assets/images/user/profile/${targetUser.image}`
                                                : '/assets/images/default.png'
                                        }
                                        alt="profile"
                                        className="b-radius--10 w-100"
                                        style={{ maxHeight: '240px', objectFit: 'cover' }}
                                    />
                                </div>
                                <div className="mt-15">
                                    <h4>{fullName}</h4>
                                    <span className="text--small">
                                        Joined At <strong>{targetUser.created_at}</strong>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card b-radius--10 overflow-hidden mt-30 box--shadow1">
                        <div className="card-body">
                            <h5 className="mb-20 text-muted">User information</h5>
                            <ul className="list-group">
                                <li className="list-group-item d-flex justify-content-between align-items-center">
                                    Username
                                    <span className="font-weight-bold">{targetUser.username}</span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between align-items-center">
                                    Status
                                    <span
                                        className={`badge badge-pill ${targetUser.status ? 'bg--success' : 'bg--danger'}`}
                                    >
                                        {targetUser.status ? 'Active' : 'Banned'}
                                    </span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between align-items-center">
                                    Available / Demo Balance
                                    <span className="font-weight-bold">
                                        {curSym}
                                        {targetUser.balance_demo}
                                    </span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between align-items-center">
                                    Deposit Wallet
                                    <span className="font-weight-bold">
                                        {curSym}
                                        {targetUser.deposit_wallet}
                                    </span>
                                </li>
                                <li className="list-group-item d-flex justify-content-between align-items-center">
                                    Interest Wallet
                                    <span className="font-weight-bold">
                                        {curSym}
                                        {targetUser.interest_wallet}
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="card b-radius--10 overflow-hidden mt-30 box--shadow1">
                        <div className="card-body">
                            <h5 className="mb-20 text-muted">User action</h5>
                            <button
                                type="button"
                                onClick={() => setShowBalanceModal(true)}
                                className="btn btn--success btn--shadow btn-block btn-lg"
                            >
                                Add/Subtract Balance
                            </button>
                            <Link
                                href="/admin/users/login/history"
                                className="btn btn--primary btn--shadow btn-block btn-lg"
                            >
                                Login Logs
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-xl-9 col-lg-7 col-md-7 mb-30">
                    <div className="row mb-none-30">
                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--1 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="fa fa-credit-card" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalDeposit}</span>
                                        <span className="currency-sign"> {curSym}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Total Deposit</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--15 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="fa fa-wallet" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalWithdraw}</span>
                                        <span className="currency-sign"> {curSym}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Total Withdraw</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--20 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="la la-exchange-alt" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalTransactions}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Total Transaction</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--11 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="la la-money-bill" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalInvests}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Total Invest</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--18 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="la la-users" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalReferrals}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Total Referral</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xl-4 col-lg-6 col-sm-6 mb-30">
                            <div className="dashboard-w1 bg--12 b-radius--10 box-shadow">
                                <div className="icon">
                                    <i className="la la-money" />
                                </div>
                                <div className="details">
                                    <div className="numbers">
                                        <span className="amount">{stats.totalCommission}</span>
                                        <span className="currency-sign"> {curSym}</span>
                                    </div>
                                    <div className="desciption">
                                        <span>Referral Commission</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card mt-50">
                        <div className="card-body">
                            <h5 className="card-title mb-30 border-bottom pb-2">
                                {fullName} Information
                            </h5>

                            <Form
                                action={`/admin/user/update/${targetUser.id}`}
                                method="post"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="row">
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Username <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="username"
                                                    defaultValue={targetUser.username}
                                                    required
                                                />
                                                {errors.username && (
                                                    <small className="text-danger">
                                                        {errors.username}
                                                    </small>
                                                )}
                                            </div>
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    First Name{' '}
                                                    <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="firstname"
                                                    defaultValue={
                                                        targetUser.firstname ?? targetUser.username
                                                    }
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Last Name
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="lastname"
                                                    defaultValue={targetUser.lastname ?? ''}
                                                />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-3 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Email <span className="text-danger">*</span>
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="email"
                                                    name="email"
                                                    defaultValue={targetUser.email}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-3 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Mobile Number
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="mobile"
                                                    defaultValue={targetUser.mobile ?? ''}
                                                />
                                            </div>
                                            <div className="col-md-3 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Available Balance
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="balance_demo"
                                                    defaultValue={targetUser.balance_demo}
                                                />
                                            </div>
                                            <div className="col-md-3 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Free / Live Mode
                                                </label>
                                                <select
                                                    className="form-control"
                                                    name="freelive"
                                                    defaultValue={String(targetUser.freelive)}
                                                >
                                                    <option value="0">Free</option>
                                                    <option value="1">Live</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="row mt-3">
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Bank Type (Rekening)
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="rekening_type"
                                                    defaultValue={rekening?.type ?? ''}
                                                    placeholder="e.g. BCA / USDT TRC20"
                                                />
                                            </div>
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Account Number
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="rekening_number"
                                                    defaultValue={rekening?.number ?? ''}
                                                />
                                            </div>
                                            <div className="col-md-4 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Name of Account
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="rekening_name"
                                                    defaultValue={rekening?.name ?? ''}
                                                />
                                            </div>
                                        </div>

                                        <div className="row mt-3">
                                            <div className="col-md-12 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Address
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="address"
                                                    defaultValue={parsedAddress.address ?? ''}
                                                />
                                            </div>
                                            <div className="col-xl-3 col-md-6 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    City
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="city"
                                                    defaultValue={parsedAddress.city ?? ''}
                                                />
                                            </div>
                                            <div className="col-xl-3 col-md-6 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    State
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="state"
                                                    defaultValue={parsedAddress.state ?? ''}
                                                />
                                            </div>
                                            <div className="col-xl-3 col-md-6 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Zip/Postal
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="zip"
                                                    defaultValue={parsedAddress.zip ?? ''}
                                                />
                                            </div>
                                            <div className="col-xl-3 col-md-6 form-group">
                                                <label className="form-control-label font-weight-bold">
                                                    Country
                                                </label>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    name="country"
                                                    defaultValue={
                                                        parsedAddress.country ?? 'Indonesia'
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="row mt-3">
                                            {[
                                                {
                                                    name: 'status',
                                                    label: 'Account Active',
                                                    val: targetUser.status,
                                                },
                                                {
                                                    name: 'ev',
                                                    label: 'Email Verified',
                                                    val: targetUser.ev,
                                                },
                                                {
                                                    name: 'sv',
                                                    label: 'SMS Verified',
                                                    val: targetUser.sv,
                                                },
                                                {
                                                    name: 'ts',
                                                    label: '2FA Status',
                                                    val: targetUser.ts,
                                                },
                                                {
                                                    name: 'tv',
                                                    label: '2FA Verified',
                                                    val: targetUser.tv,
                                                },
                                            ].map((chk) => (
                                                <div
                                                    key={chk.name}
                                                    className="form-group col-md-4 col-sm-6"
                                                >
                                                    <label className="form-control-label font-weight-bold d-flex align-items-center">
                                                        <input
                                                            type="checkbox"
                                                            name={chk.name}
                                                            value="true"
                                                            defaultChecked={chk.val}
                                                            className="mr-2"
                                                        />
                                                        {chk.label}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="row mt-4">
                                            <div className="col-md-12">
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="btn btn--primary btn-block btn-lg"
                                                >
                                                    {processing ? 'Saving...' : 'Save Changes'}
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            </div>

            {showBalanceModal && (
                <div className="modal-backdrop-react">
                    <div className="modal-dialog" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Add / Subtract Balance</h5>
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setShowBalanceModal(false)}
                                >
                                    <span>&times;</span>
                                </button>
                            </div>
                            <Form
                                action={`/admin/users/${targetUser.id}/balance`}
                                method="post"
                                onSuccess={() => setShowBalanceModal(false)}
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="modal-body">
                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Action Type
                                                </label>
                                                <select
                                                    name="action_type"
                                                    className="form-control"
                                                    defaultValue="add"
                                                >
                                                    <option value="add">Add Balance (+)</option>
                                                    <option value="sub">
                                                        Subtract Balance (-)
                                                    </option>
                                                </select>
                                            </div>

                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Select Wallet{' '}
                                                    <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    name="wallet_type"
                                                    className="form-control"
                                                    defaultValue="deposit_wallet"
                                                    required
                                                >
                                                    <option value="deposit_wallet">
                                                        Deposit Wallet
                                                    </option>
                                                    <option value="interest_wallet">
                                                        Interest Wallet
                                                    </option>
                                                    <option value="balance_demo">
                                                        Available / Demo Balance
                                                    </option>
                                                </select>
                                            </div>

                                            <div className="form-group">
                                                <label className="font-weight-bold">
                                                    Amount <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group has_append">
                                                    <input
                                                        type="text"
                                                        name="amount"
                                                        className="form-control"
                                                        placeholder="Please provide positive amount"
                                                        required
                                                    />
                                                    <div className="input-group-append">
                                                        <div className="input-group-text">
                                                            {curSym}
                                                        </div>
                                                    </div>
                                                </div>
                                                {errors.amount && (
                                                    <small className="text-danger">
                                                        {errors.amount}
                                                    </small>
                                                )}
                                            </div>
                                        </div>
                                        <div className="modal-footer">
                                            <button
                                                type="button"
                                                className="btn btn--dark"
                                                onClick={() => setShowBalanceModal(false)}
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn--success"
                                            >
                                                Submit
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
