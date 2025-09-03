import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({children})=>{
    const [user, setUser] = useState(null);

    const setAuth = authUser=>{
        setUser(authUser);
    }

    const setUserData = userData =>{
        setUser({...userData, email: user?.email});
    }

    return (
        <AuthContext.Provider value={{user, setAuth, setUserData}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = ()=> useContext(AuthContext);


// import { createContext, useContext, useState } from "react";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setAuthState] = useState({ user: null });

//   const setAuth = (authUser) => {
//     setAuthState({ user: authUser });
//   };

//   const setUserData = (userData) => {
//     setAuthState((prev) => ({ user: { ...userData, email: prev.user?.email } }));
//   };

//   return (
//     <AuthContext.Provider value={{ user, setAuth, setUserData }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);