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
import React, { useState, useEffect, useContext, useRef } from "react";
import LottieView from "lottie-react-native";
import { AuthContext } from "../context/AuthContext";

const LoginScreen = ({ navigation }) => {
  const [staffID, setStaffID] = useState("");
  const [password, setPassword] = useState("");
  const [staffIDErrorDesc, setStaffIDErrorDesc] = useState(null);
  const [passwordErrorDesc, setPasswordErrorDesc] = useState(null);
  const { login, staffIDError, loginError, setLoginError } =
    useContext(AuthContext);

  useEffect(() => {
    if (loginError.error) {
      setStaffID(loginError.staffID);
      setPassword(loginError.password);
    }
  }, []);
  const windowHeight = Dimensions.get("window").height;
  const loginValidate = () => {
    if (!staffID.length) {
      setStaffIDErrorDesc("Staff ID is required");
      return false;
    }
    if (!password.length) {
      setPasswordErrorDesc("Password is required");
      return false;
    }

    return true;
  };
  const loginHandle = () => {
    let validate = loginValidate();
    console.log("validate is " + validate);
    console.log("click");
    if (validate) {
      login(staffID, password);
    }
  };
  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ backgroundColor: "white" }}
    >
      <SafeAreaView style={{ flexGrow: 1 }}>
        <LottieView
          source={require("../../assets/Images/wh.json")}
          autoPlay
          loop
          style={windowHeight < 700 ? styles.lottie : styles.lottie2}
        />
        <View
          style={{
            flexGrow: 1,
            alignItems: "center",
            padding: 10,
            background: "red",
          }}
        >
          <Text className="font-bold uppercase text-[18px] tracking-[3px] mr-2 ml-2 text-center bg-red">
            managing <Text style={styles.text1}>warehouse</Text> just got easier
          </Text>
          <Text className="text-gray-400 text-center text-[13px] mt-2 tracking-[1px] leading-[25px]">
            Unlock the potential of your warehouse with our intuitive management
            application, streamlining operations from receiving to dispatch
          </Text>
          <TextInput
            style={[
              styles.input,
              (loginError.error || staffIDErrorDesc) && styles.inputError,
            ]}
            placeholder="STAFFID"
            placeholderTextColor="#CBDCF3"
            value={staffID}
            maxLength={6}
            onChangeText={(text) => {
              if (loginError.error) {
                setLoginError({ error: false, staffID: "", password: "" });
              }
              if (staffIDErrorDesc) {
                setStaffIDErrorDesc(null);
              }
              setStaffID(text.replace(/[^0-9]/g, ""));
            }}
            keyboardType="number-pad"
          />
          {staffIDErrorDesc && (
            <Text style={styles.errorPrompt2}>{staffIDErrorDesc}</Text>
          )}
          <TextInput
            style={[
              styles.input,
              (loginError.error || passwordErrorDesc) && styles.inputError,
            ]}
            placeholder="PASSWORD"
            placeholderTextColor="#CBDCF3"
            value={password}
            secureTextEntry={true}
            onChangeText={(text) => {
              if (loginError.error) {
                setLoginError({ error: false, staffID: "", password: "" });
              }
              if (passwordErrorDesc) {
                setPasswordErrorDesc(null);
              }
              setPassword(text);
            }}
          />
          {passwordErrorDesc && (
            <Text style={styles.errorPrompt2}>{passwordErrorDesc}</Text>
          )}
          {loginError.error && (
            <Text style={styles.errorPrompt}>
              Invalid email or password. Please check your credentials and try
              again.
            </Text>
          )}
          <TouchableOpacity
            className="flex items-center"
            activeOpacity={0.8}
            style={[
              styles.login,
              loginError.error ? { marginTop: 5 } : { marginTop: 20 },
            ]}
            onPress={loginHandle}
          >
            <Text style={{ color: "white", fontWeight: "bold", fontSize: 18 }}>
              LOGIN
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  text1: {
    color: "#0099FA",
  },
  lottie: {
    objectFit: "contain",
    width: "100%",
    aspectRatio: 1.25,
    flexGrow: 1,
  },
  lottie2: {
    objectFit: "contain",
    width: "100%",
    aspectRatio: 1,
    flexGrow: 1,
  },
  input: {
    marginTop: 15,
    backgroundColor: "#f3f7fd",
    padding: 10,
    borderRadius: 5,
    width: "90%",
  },
  login: {
    backgroundColor: "#0099FA",
    padding: 10,
    borderRadius: 5,
    width: "90%",
  },
  inputError: {
    borderWidth: 1,
    borderColor: "#DC143c",
    color: "#DC143c",
  },
  errorPrompt: {
    marginTop: 10,
    textAlign: "justify",
    color: "#DC143c",
    width: "90%",
  },
  errorPrompt2: {
    marginTop: 3,
    fontSize: 13,
    color: "#DC143c",
    width: "90%",
  },
});

export default LoginScreen;
