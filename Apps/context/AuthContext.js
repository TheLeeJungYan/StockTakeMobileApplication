import React, { createContext, useState, useEffect } from "react";
import { Dimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { BASE_URL } from "../config";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loginError, setLoginError] = useState({
    error: false,
    staffID: "",
    password: "",
  });

  const login = (staffID, password) => {
    setIsLoading(true);
    console.log("on press");
    axios
      .post(`${BASE_URL}/login`, {
        staffID: staffID,
        password: password,
      })
      .then((res) => {
        const userDt = {
          name: res.data.user.fullname ?? res.data.user.name,
          dept: res.data.user.dept,
        };
        console.log(res.data);
        setUserDetails(JSON.stringify(userDt));
        setUserToken(res.data.access_token);
        console.log("token is " + res.data.access_token);
        AsyncStorage.setItem("userToken", res.data.access_token);
        AsyncStorage.setItem("userDetails", JSON.stringify(userDt));
        AsyncStorage.setItem("userTokenExpiresAt", res.data.token_expires_at);
        setIsLoading(false);
      })
      .catch((e) => {
        setUserToken(null);
        setLoginError({
          error: true,
          staffID: staffID,
          password: password,
        });
        setIsLoading(false);
      });
  };

  const logout = () => {
    setIsLoading(true);
    setUserToken(null);
    AsyncStorage.removeItem("userToken");
    AsyncStorage.removeItem("userDetails");
    AsyncStorage.removeItem("userTokenExpiresAt");
    setIsLoading(false);
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      let storageUserToken = await AsyncStorage.getItem("userToken");
      let storageUserDetails = await AsyncStorage.getItem("userDetails");
      setUserDetails(storageUserDetails);
      setUserToken(storageUserToken);
      setIsLoading(false);
    } catch (error) {
      console.log(`logged in error ${error}`);
    }
  };
  useEffect(() => {
    console.log("check");
    isLoggedIn();
  }, []);
  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        isLoading,
        userToken,
        userDetails,
        loginError,
        setLoginError,
        setUserDetails,
        setUserToken,
        setUserDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
