import React, { useContext } from "react";
import AppNav from "./Apps/Navigations/AppNav.jsx";
import { AuthProvider } from "./Apps/context/AuthContext.js";
const App = () => {
  return (
    <AuthProvider>
      <AppNav></AppNav>
    </AuthProvider>
  );
};

export default App;
