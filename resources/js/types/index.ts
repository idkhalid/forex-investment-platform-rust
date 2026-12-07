export interface UserRekening {
    type: string;
    number: string;
    name: string;
}

export interface AuthUser {
    id: number;
    username: string;
    email: string;
    firstname: string | null;
    lastname: string | null;
    image: string | null;
    freelive: number;
    rekening: UserRekening | null;
    is_admin: boolean;
    deposit_wallet: string;
    interest_wallet: string;
    balance_demo: string;
}

export interface SharedGeneral {
    sitename: string;
    cur_text: string;
    cur_sym: string;
}

export interface SharedProps {
    [key: string]: unknown;
    name: string;
    status?: string | null;
    general?: SharedGeneral;
    auth: {
        user: AuthUser | null;
    };
}
