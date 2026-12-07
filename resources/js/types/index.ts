export interface AuthUser {
    id: number;
    username: string;
    email: string;
    firstname: string | null;
    lastname: string | null;
    is_admin: boolean;
    deposit_wallet: string;
    interest_wallet: string;
    balance_demo: string;
}

export interface SharedProps {
    [key: string]: unknown;
    name: string;
    status?: string | null;
    auth: {
        user: AuthUser | null;
    };
}
