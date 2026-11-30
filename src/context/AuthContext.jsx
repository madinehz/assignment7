import { createContext, useContext, useReducer } from "react";
import { login as loginRequest } from "../api/authApi";

const AuthContext = createContext(null);

const initialState = { user: null };

function authReducer(state, action) {
  switch (action.type) {
    case "LOGGED_IN":
      return { user: action.payload };
    case "LOGGED_OUT":
      return { user: null };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  async function login(username, password) {
    const user = await loginRequest(username, password);
    dispatch({ type: "LOGGED_IN", payload: user });
  }

  function logout() {
    dispatch({ type: "LOGGED_OUT" });
  }

  const value = { user: state.user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}