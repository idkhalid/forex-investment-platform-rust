import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useThemeStyles } from '../hooks/useThemeStyles';
import type { SharedProps } from '../types';

interface ContactElement {
    icon: string;
    title: string;
    content: string;
}

interface ContactProps {
    contactContent: {
        heading?: string;
        sub_heading?: string;
        image?: string;
    };
    contactElements: ContactElement[];
}

const publicStyles = [
    '/assets/templates/cork/landing2/css/bootstrap.min.css',
    '/assets/templates/cork/landing2/css/icofont.min.css',
    '/assets/templates/cork/landing2/css/style.css',
];

export default function Contact({ contactContent, contactElements }: ContactProps) {
    useThemeStyles(
        publicStyles,
        '',
        'body { background: #14192d; color: #fff; } .form-control { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); color: #fff; }',
    );
    const { status } = usePage<SharedProps>().props;

    const thumbUrl = contactContent.image
        ? `/assets/images/frontend/contact/${contactContent.image}`
        : '/assets/images/frontend/contact/5fce3861b2a1c1607350369.jpg';

    return (
        <>
            <Head title="Contact Us" />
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
                        <Link href="/plan" className="text-white mr-4">
                            Plan
                        </Link>
                        <Link href="/blog" className="text-white mr-4">
                            Blog
                        </Link>
                        <Link href="/login" className="btn btn-warning btn-sm text-white">
                            Login
                        </Link>
                    </div>
                </div>
            </header>

            <section className="py-5">
                <div className="container">
                    {typeof status === 'string' && status.length > 0 && (
                        <div className="alert alert-success">{status}</div>
                    )}

                    <div
                        className="row p-4 rounded"
                        style={{
                            background: '#1c233f',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
                        }}
                    >
                        <div className="col-lg-6 mb-4 mb-lg-0">
                            <img
                                src={thumbUrl}
                                alt="Contact"
                                className="img-fluid rounded h-100"
                                style={{ objectFit: 'cover', width: '100%' }}
                            />
                        </div>
                        <div className="col-lg-6">
                            <h2 className="font-weight-bold mb-2 text-white">
                                {contactContent.heading ?? 'Contact With Us'}
                            </h2>
                            <p className="text-light mb-4">{contactContent.sub_heading}</p>

                            <Form
                                action="/contact"
                                method="post"
                                encType="multipart/form-data"
                                resetOnSuccess
                            >
                                {({ errors, processing }) => (
                                    <div className="form-row">
                                        {Object.keys(errors).length > 0 && (
                                            <div className="col-12">
                                                <div className="alert alert-danger">
                                                    {Object.values(errors)[0]}
                                                </div>
                                            </div>
                                        )}
                                        <div className="form-group col-lg-6">
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder="Full Name"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="form-group col-lg-6">
                                            <input
                                                type="email"
                                                name="email"
                                                placeholder="Email Address"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="form-group col-lg-12">
                                            <input
                                                type="text"
                                                name="subject"
                                                placeholder="Subject"
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="form-group col-lg-12">
                                            <textarea
                                                className="form-control"
                                                name="message"
                                                rows={5}
                                                placeholder="Message"
                                                required
                                            />
                                        </div>
                                        <div className="form-group col-lg-12">
                                            <input
                                                type="file"
                                                name="attachments[]"
                                                accept=".jpg,.jpeg,.png,.pdf"
                                                className="form-control"
                                            />
                                        </div>
                                        <div className="col-lg-12">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-warning text-white px-4 py-2 font-weight-bold"
                                            >
                                                {processing ? 'Sending...' : 'Send Message'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </Form>
                        </div>
                    </div>

                    <div className="row justify-content-center mt-5">
                        {contactElements.map((el) => (
                            <div key={el.title} className="col-md-4 col-sm-6 mb-4">
                                <div
                                    className="p-4 rounded text-center h-100"
                                    style={{ background: '#1c233f' }}
                                >
                                    <h5 className="text-warning">{el.title}</h5>
                                    <p className="text-light mt-2 mb-0">{el.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
