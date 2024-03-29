import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from "react-native";
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useFonts } from "expo-font";

import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons/faRightFromBracket";
import { useNavigation } from "@react-navigation/native";
const MainScreen = ({ children }) => {
  const { userDetails, logout } = useContext(AuthContext);
  const userDt = JSON.parse(userDetails);
  // console.log(userDt.name);
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });

  const navigation = useNavigation();
  if (!loaded) {
    return null;
  }
  const qrCodeBtn = async () => {
    console.log("press");
    navigation.navigate("WhScanning");
    //
  };
  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ backgroundColor: "white" }}
    >
      <View style={styles.header}>
        <Image
          source={require("../../assets/Images/avatar.jpg")}
          style={styles.avatar}
        />
        <View style={styles.headerSubCont}>
          <Text style={styles.greeting}>Hello !</Text>
          <Text style={styles.name}>{userDt.name}</Text>
        </View>
        <TouchableOpacity style={styles.btn} onPress={logout}>
          <Text>
            <FontAwesomeIcon icon={faRightFromBracket} color={"#555"} />
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>select warehouse</Text>
        <Text style={styles.desc}>
          Scan the warehouse's QR code for accurate selection before stock take,
          ensuring precise inventory management.
        </Text>
        <Image
          source={require("../../assets/Images/whanimation.gif")}
          style={styles.img}
        />
        <TouchableOpacity style={styles.btn2} onPress={qrCodeBtn}>
          <Text style={styles.btn2Text}>SCAN QRCODE</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  header: {
    display: "flex",
    flexDirection: "row",
    paddingTop: 60,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 10,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 20,
    objectFit: "contain",
  },
  headerSubCont: {
    marginTop: 10,
    display: "flex",
  },
  greeting: {
    fontFamily: "poppins",
    color: "#ccc",
    fontSize: 13,
  },
  name: {
    fontFamily: "poppinsBold",
    fontSize: 14,
  },
  btn: {
    marginLeft: "auto",
    width: 50,
    height: 50,
    borderColor: "rgba(0,0,0,.09)",
    borderWidth: 1,
    borderRadius: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    alignItems: "center",
  },
  title: {
    fontFamily: "poppins",
    fontSize: 20,
    textTransform: "uppercase",
    color: "#3f3f3f",
  },
  desc: {
    marginTop: 15,
    textAlign: "center",
    paddingHorizontal: 20,
    color: "#ccc",
    fontFamily: "poppins",
    fontSize: 12,
  },
  img: {
    width: "100%",
    height: 400,
    objectFit: "contain",
  },

  btn2: {
    backgroundColor: "#0099FA",
    width: "90%",
    borderRadius: 40,
    padding: 15,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  btn2Text: {
    color: "#fff",
    fontFamily: "poppinsBold",
  },
});
export default MainScreen;
