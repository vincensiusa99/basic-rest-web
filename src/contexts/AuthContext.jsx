import { createContext, useContext, useState, useEffect, useCallback }
    from "react";
import authApi from "../lib/authAxios";
import { TokenStore } from "../lib/tokenStore";

// 1. Buat Context
const AuthContext = createContext(null);

// 2. Provider — membungkus seluruh aplikasi
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // cek sesi saat pertama load

    // Cek apakah ada sesi aktif saat app pertama kali dibuka
    useEffect(() => {
        const restore = async () => {
            if (!TokenStore.isLoggedIn()) { setLoading(false); return; }
            try {
                // Coba refresh token untuk dapatkan access token baru
                const rfToken = TokenStore.getRefreshToken();
                // Backend response: { accessToken, refreshToken, message }
                const { data } = await authApi.post("/auth/refresh", {
                    refreshToken: rfToken
                });
                TokenStore.setAccessToken(data.accessToken);
                // Ambil data user
                const { data: me } = await authApi.get("/auth/me", {
                    headers: { Authorization: `Bearer ${data.accessToken}` },
                });
                setUser(me.data);
            } catch {
                TokenStore.clear();
            } finally {
                setLoading(false);
            }
        };
        restore();
    }, []);

    const login = useCallback(async (email, password) => {
        // Backend response: { message, data: user, accessToken, refreshToken }
        const { data } = await authApi.post("/auth/login", { email, password });
        const { accessToken, refreshToken, data: userData } = data;
        TokenStore.setAccessToken(accessToken);
        TokenStore.setRefreshToken(refreshToken);
        setUser(userData);
    }, []);

    const register = useCallback(async (name, email, password) => {
        await authApi.post("/auth/register", { name, email, password });
    }, []);

    const logout = useCallback(async () => {
        try {
            const rfToken = TokenStore.getRefreshToken();
            await authApi.post("/auth/logout", { refreshToken: rfToken }, {
                headers: {
                    Authorization: `Bearer ${TokenStore.getAccessToken()}`
                },
            });
        } catch { /* abaikan error logout */ }
        TokenStore.clear();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{
            user, loading, login, register, logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

// 3. Custom hook — shortcut untuk konsumsi context
    export function useAuth() {
        const ctx = useContext(AuthContext);
        if (!ctx) throw new Error("useAuth harus digunakan di dalam AuthProvider");
        return ctx;
    }
