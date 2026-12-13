import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { connectSocket, disconnectSocket } from '../services/socketService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'cab_token';
const ROLE_KEY = 'cab_role';

export const AuthProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [role, setRole] = useState(() => localStorage.getItem(ROLE_KEY));
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    disconnectSocket();
    setToken(null);
    setRole(null);
    setAccount(null);
    setSocket(null);
    setSocketConnected(false);
  }, []);

  const establishSession = useCallback((newToken, newRole, profile) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(ROLE_KEY, newRole);
    setToken(newToken);
    setRole(newRole);
    setAccount(profile);
  }, []);

  // Initialize Socket.IO whenever token and account are ready
  useEffect(() => {
    if (!token || !account) {
      disconnectSocket();
      setSocket(null);
      setSocketConnected(false);
      return undefined;
    }

    const sock = connectSocket(token);
    setSocket(sock);

    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);

    sock.on('connect', handleConnect);
    sock.on('disconnect', handleDisconnect);
    if (sock.connected) {
      setSocketConnected(true);
    }

    return () => {
      sock.off('connect', handleConnect);
      sock.off('disconnect', handleDisconnect);
    };
  }, [token, account]);

  // Restore user/driver profile on mount if token exists
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedRole = localStorage.getItem(ROLE_KEY);

      if (!savedToken || !savedRole) {
        setLoading(false);
        return;
      }

      try {
        const profile =
          savedRole === 'driver'
            ? await authService.getDriverProfile()
            : await authService.getUserProfile();
        setAccount(profile);
        setRole(savedRole);
        setToken(savedToken);
      } catch (_err) {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [clearSession]);

  const registerUser = async (payload) => {
    const data = await authService.registerUser(payload);
    establishSession(data.token, 'user', data.user);
    return data.user;
  };

  const requestUserRegisterOtp = async (payload) => {
    return authService.requestUserRegisterOtp(payload);
  };

  const verifyUserRegisterOtp = async (payload) => {
    const data = await authService.verifyUserRegisterOtp(payload);
    establishSession(data.token, 'user', data.user);
    return data.user;
  };

  const loginUser = async (payload) => {
    const data = await authService.loginUser(payload);
    establishSession(data.token, 'user', data.user);
    return data.user;
  };

  const requestUserLoginOtp = async (payload) => {
    return authService.requestUserLoginOtp(payload);
  };

  const verifyUserLoginOtp = async (payload) => {
    const data = await authService.verifyUserLoginOtp(payload);
    establishSession(data.token, 'user', data.user);
    return data.user;
  };

  const registerDriver = async (payload) => {
    const data = await authService.registerDriver(payload);
    establishSession(data.token, 'driver', data.driver);
    return data.driver;
  };

  const requestDriverRegisterOtp = async (payload) => {
    return authService.requestDriverRegisterOtp(payload);
  };

  const verifyDriverRegisterOtp = async (payload) => {
    const data = await authService.verifyDriverRegisterOtp(payload);
    establishSession(data.token, 'driver', data.driver);
    return data.driver;
  };

  const loginDriver = async (payload) => {
    const data = await authService.loginDriver(payload);
    establishSession(data.token, 'driver', data.driver);
    return data.driver;
  };

  const requestDriverLoginOtp = async (payload) => {
    return authService.requestDriverLoginOtp(payload);
  };

  const verifyDriverLoginOtp = async (payload) => {
    const data = await authService.verifyDriverLoginOtp(payload);
    establishSession(data.token, 'driver', data.driver);
    return data.driver;
  };

  const updateAccount = useCallback((updated) => {
    setAccount(updated);
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        account,
        role,
        token,
        loading,
        isAuthenticated: Boolean(token && account),
        socket,
        socketConnected,
        registerUser,
        requestUserRegisterOtp,
        verifyUserRegisterOtp,
        loginUser,
        requestUserLoginOtp,
        verifyUserLoginOtp,
        registerDriver,
        requestDriverRegisterOtp,
        verifyDriverRegisterOtp,
        loginDriver,
        requestDriverLoginOtp,
        verifyDriverLoginOtp,
        updateAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
