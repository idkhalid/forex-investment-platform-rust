import { Form, Head } from '@inertiajs/react';
import UserLayout from '../../layouts/UserLayout';

interface ProfileSettingProps {
    profile: {
        firstname: string | null;
        lastname: string | null;
        mobile: string | null;
        address: string | null;
    };
}

export default function ProfileSetting({ profile }: ProfileSettingProps) {
    return (
        <UserLayout>
            <Head title="Profile Setting" />
            <div className="row justify-content-center mt-2">
                <div className="col-lg-8">
                    <div className="cork-card p-4">
                        <h5 className="text-white mb-4">Profile Setting</h5>
                        <Form action="/user/profile-setting" method="post">
                            {({ errors, processing }) => (
                                <>
                                    <div className="row">
                                        <div className="col-md-6 form-group">
                                            <label className="text-light">First Name</label>
                                            <input
                                                name="firstname"
                                                type="text"
                                                defaultValue={profile.firstname ?? ''}
                                                className="form-control"
                                                required
                                            />
                                            {errors.firstname && (
                                                <p className="text-danger small mt-1">
                                                    {errors.firstname}
                                                </p>
                                            )}
                                        </div>
                                        <div className="col-md-6 form-group">
                                            <label className="text-light">Last Name</label>
                                            <input
                                                name="lastname"
                                                type="text"
                                                defaultValue={profile.lastname ?? ''}
                                                className="form-control"
                                                required
                                            />
                                            {errors.lastname && (
                                                <p className="text-danger small mt-1">
                                                    {errors.lastname}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">Mobile Number</label>
                                        <input
                                            name="mobile"
                                            type="text"
                                            defaultValue={profile.mobile ?? ''}
                                            className="form-control"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="text-light">Address</label>
                                        <textarea
                                            name="address"
                                            rows={3}
                                            defaultValue={profile.address ?? ''}
                                            className="form-control"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="btn btn-warning font-weight-bold"
                                    >
                                        {processing ? 'Saving...' : 'Update Profile'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
