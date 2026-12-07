import { Form, Head } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import UserBreadcrumb from '../../components/UserBreadcrumb';
import UserLayout from '../../layouts/UserLayout';
import type { UserRekening } from '../../types';

interface ProfileSettingProps {
    profile: {
        firstname: string | null;
        lastname: string | null;
        username: string;
        email: string;
        mobile: string | null;
        address: string | null;
        image: string | null;
    };
    rekening: UserRekening | null;
}

export default function ProfileSetting({ profile, rekening }: ProfileSettingProps) {
    const initialAvatar =
        profile.image && profile.image.trim().length > 0
            ? `/assets/images/user/profile/${profile.image}`
            : '/assets/images/default.jpg';

    const [previewUrl, setPreviewUrl] = useState<string>(initialAvatar);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    return (
        <UserLayout>
            <Head title="Profile Setting" />
            <div className="row layout-top-spacing px-3" id="cancel-row">
                <UserBreadcrumb title="Profile Setting" />

                <div
                    className="col-xl-4 col-lg-6 col-md-6 col-sm-12 col-12 mt-3 p-0 layout-spacing"
                    style={{
                        background: '#1f1f1f',
                        borderRadius: '5px',
                        boxShadow: '0 0 10px rgba(255,255,255, 0.1)',
                    }}
                >
                    <div className="head pt-4 px-3">
                        <h5>Profile Setting</h5>
                    </div>
                    <hr style={{ border: 'none', borderBottom: '1px solid #4e4e4e' }} />

                    <Form
                        action="/user/profile-setting"
                        method="post"
                        encType="multipart/form-data"
                        id="general-info"
                    >
                        {({ errors, processing }) => (
                            <>
                                {Object.keys(errors).length > 0 && (
                                    <div className="alert alert-danger mx-3">
                                        {Object.values(errors)[0]}
                                    </div>
                                )}

                                <div className="row">
                                    <div className="col-xl-12 col-lg-12 col-md-12 layout-spacing">
                                        <div className="info">
                                            <div className="col-xl-6 col-lg-12 col-md-6 d-block mx-auto col-8 text-center">
                                                <div className="upload mt-3">
                                                    <label
                                                        htmlFor="imageUpload"
                                                        className="d-block mx-auto"
                                                        style={{
                                                            cursor: 'pointer',
                                                            border: '2px dashed #454041',
                                                            borderRadius: '6px',
                                                            padding: '12px',
                                                            background: '#2a2a2a',
                                                        }}
                                                    >
                                                        <img
                                                            src={previewUrl}
                                                            alt="Profile Preview"
                                                            style={{
                                                                width: '120px',
                                                                height: '120px',
                                                                objectFit: 'cover',
                                                                borderRadius: '6px',
                                                                display: 'block',
                                                                margin: '0 auto',
                                                            }}
                                                        />
                                                        <span className="d-block text-muted small mt-2">
                                                            Click to select (.png, .jpg, .jpeg, max 2MB)
                                                        </span>
                                                    </label>
                                                    <input
                                                        type="file"
                                                        name="image"
                                                        id="imageUpload"
                                                        className="d-none"
                                                        accept=".png, .jpg, .jpeg"
                                                        onChange={handleFileChange}
                                                    />
                                                    <p className="mt-2 text-white">
                                                        <i className="fas fa-cloud-upload-alt mr-1" />{' '}
                                                        Upload Picture
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-xl-12 col-lg-12 col-md-12 mt-md-0 mt-2">
                                        <div className="px-4">
                                            <div className="row">
                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Bank Type</label>
                                                        <input
                                                            type="text"
                                                            name="rekening_type"
                                                            defaultValue={rekening?.type ?? ''}
                                                            className="form-control mb-3"
                                                            placeholder="Bank Type"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Account Number</label>
                                                        <input
                                                            type="tel"
                                                            name="rekening_number"
                                                            defaultValue={rekening?.number ?? ''}
                                                            className="form-control mb-3"
                                                            placeholder="Account Number"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Name of the account</label>
                                                        <input
                                                            type="text"
                                                            name="rekening_name"
                                                            defaultValue={rekening?.name ?? ''}
                                                            className="form-control mb-3"
                                                            placeholder="Name of the account"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <hr style={{ border: 'none', borderBottom: '1px solid #4e4e4e' }} />

                                <div className="row pb-4">
                                    <div className="col-xl-12 col-lg-12 col-md-12 mt-2">
                                        <div className="px-4">
                                            <div className="row">
                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Your Name</label>
                                                        <input
                                                            type="text"
                                                            name="firstname"
                                                            defaultValue={profile.firstname ?? ''}
                                                            className="form-control mb-3"
                                                            placeholder="First Name"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Username</label>
                                                        <input
                                                            type="text"
                                                            name="username"
                                                            value={profile.username}
                                                            className="form-control mb-3"
                                                            placeholder="Username"
                                                            readOnly
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-sm-6 col-12">
                                                    <div className="form-group">
                                                        <label>Email</label>
                                                        <input
                                                            type="email"
                                                            name="email"
                                                            value={profile.email}
                                                            className="form-control mb-3"
                                                            placeholder="Email"
                                                            readOnly
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="form-group mb-0">
                                                <button
                                                    className="btn btn-primary w-100 d-block mx-auto"
                                                    type="submit"
                                                    disabled={processing}
                                                >
                                                    {processing ? 'Updating...' : 'Update'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </UserLayout>
    );
}
