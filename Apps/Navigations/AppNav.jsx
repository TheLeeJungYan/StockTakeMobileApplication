import React, { useContext, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthContext } from "../context/AuthContext.js";
import LoginScreen from "../Screens/LoginScreen.jsx";
import MainScreen from "../Screens/MainScreen.jsx";
import WhScanningScreen from "../Screens/WhScanningScreen.jsx";
import StockTakeScreen from "../Screens/StokeTakeScreen.jsx";
import RackScanningScreen from "../Screens/RackScanningScreen.jsx";
import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";

const Stack = createNativeStackNavigator();

const AppNav = () => {
  const { isLoading, userToken, setUserToken, setUserDetails } =
    useContext(AuthContext);
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size={"large"}></ActivityIndicator>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        screenListeners={{
          state: async (e) => {
            if (userToken != null) {
              let tokenExpiredData = await AsyncStorage.getItem(
                "userTokenExpiresAt"
              );
              const tokenExpiredDateTime = new Date(tokenExpiredData);
              const currentDateTime = new Date();
              const tokenExpired = currentDateTime > tokenExpiredDateTime;
              if (tokenExpired) {
                console.log("token expired");
                AsyncStorage.removeItem("userToken");
                AsyncStorage.removeItem("userDetails");
                AsyncStorage.removeItem("userTokenExpiresAt");
                setUserToken(null);
                setUserDetails(null);
              }
            }
          },
        }}
      >
        {userToken == null ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Home" component={MainScreen} />
            <Stack.Screen name="WhScanning" component={WhScanningScreen} />
            <Stack.Screen
              name="RackScanning"
              component={RackScanningScreen}
              options={{ unmountOnBlur: true }}
            />
            <Stack.Screen name="StokeTake" component={StockTakeScreen} />
          </>
        )}
      </Stack.Navigator>
      <StatusBar />
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({});
export default AppNav;
