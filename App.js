import React, { useContext, useEffect } from "react";
import AppNav from "./Apps/Navigations/AppNav.jsx";
import { AuthProvider } from "./Apps/context/AuthContext.js";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync()
  .then((result) =>
    console.log(`SplashScreen.preventAutoHideAsync() succeeded: ${result}`)
  )
  .catch(console.warn);
const App = () => {
  useEffect(() => {
    const hideSplashScreen = async () => {
      // Wait for 2 seconds, then hide the splash screen
      await new Promise((resolve) => setTimeout(resolve, 10));
      await SplashScreen.hideAsync();
    };

    hideSplashScreen();
  }, []);

  return (
    <AuthProvider>
      <AppNav></AppNav>
    </AuthProvider>
  );
};

export default App;
