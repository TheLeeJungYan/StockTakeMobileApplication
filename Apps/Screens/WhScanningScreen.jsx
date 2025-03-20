import React, { useState, useEffect, useRef, useContext, userRef } from "react";
import { useFocusEffect } from "@react-navigation/native";

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import Svg, { Circle, Defs, Mask, Rect, G, Line } from "react-native-svg";
import { CameraView, useCameraPermissions, CameraType } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import Icon from "react-native-vector-icons/Ionicons";
import Icon2 from "react-native-vector-icons/FontAwesome6";
import { getStatusBarHeight } from "react-native-status-bar-height";
import { useFonts } from "expo-font";
import axios from "axios";
import { BASE_URL, height } from "../config";
import { AuthContext } from "../context/AuthContext";
import { useIsFocused } from "@react-navigation/native";
import {
  GestureHandlerRootView,
  PinchGestureHandler,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSpring,
} from "react-native-reanimated";
const WhScanningScreen = ({ navigation }) => {
  const [facing, setFacing] = useState("back");
  const [permission, requestPermission] = useCameraPermissions();
  const heightOfStatusBar = getStatusBarHeight();
  const headerHeight = heightOfStatusBar + 50;
  const isFocused = useIsFocused();
  const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
  const leftOfErrorBox = (screenWidth - 300) / 2;
  const cameraRef = useRef(null);
  const loadingBoxHeight = 60;
  const loadingBoxWidth = 60;

  const [zoom, setZoom] = useState(0);

  const pinch = (event) => {
    let newZoom = event.nativeEvent.velocity > 0 ? zoom + 0.02 : zoom - 0.02;
    if (newZoom > 1) {
      newZoom = 1;
    } else if (newZoom < 0) {
      newZoom = 0;
    }
    setZoom(newZoom);
  };

  const { userToken, logout } = useContext(AuthContext);
  const [torch, setTorch] = useState(false);

  const [scanned, setScanned] = useState(false);
  const [invalidQrCode, setInvalidQrCode] = useState(false);
  const opacity = useSharedValue(0);
  const offset = useSharedValue(-30);
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });
  if (!loaded) {
    return null;
  }

  const back = () => {
    navigation.goBack();
  };

  //

  const timeoutIDRef = useRef(null);
  const barCodeScanned = ({ boundingBox, data }) => {
    if (!scanned) {
      setScanned(true);
      fetchWarehouse(data);
    }
  };

  const fetchWarehouse = (qrCode) => {
    setInvalidQrCode(false);
    clearTimeout(timeoutIDRef.current);
    opacity.value = 0;
    offset.value = -30;

    axios
      .get(`${BASE_URL}/warehouse?warehouseQrCode=${qrCode}`, {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      })
      .then((response) => {
        setTimeout(() => {
          setScanned(false);
        }, 1000);
        setTorch(false);
        if (response.data.racks.length) {
          navigation.navigate("RackScanning", {
            warehouse: [
              response.data.warehouse.WhID,
              response.data.warehouse.WhDesc,
            ],
            racks: response.data.racks,
          });
        } else {
          navigation.navigate("StokeTake", {
            warehouse: response.data.warehouse.WhID,
            racks: null,
          });
        }
      })
      .catch((error) => {
        setScanned(false);
        if (error.response.status == 401) {
          logout();
        }

        setInvalidQrCode(true);
        opacity.value = withTiming(1, { duration: 1500 });
        offset.value = withTiming(20, { duration: 1500 });

        timeoutIDRef.current = setTimeout(() => {
          opacity.value = withTiming(0, { duration: 1500 });
          offset.value = withTiming(-30, { duration: 1500 });
          setTimeout(() => {
            setInvalidQrCode(false);
          }, 1500);
        }, 3000);
      });
  };

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ textAlign: "center" }}>
          We need your permission to show the camera
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={styles.permissionBtn}
        >
          <Text style={styles.permissionTxt}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView
        style={[styles.container, { backgroundColor: "rgba(0,0,0,.5)" }]}
      >
        <View style={[styles.header, { height: headerHeight }]}>
          <View style={styles.headerCont}>
            <TouchableOpacity onPress={back}>
              <Icon name="chevron-back" color={"#d3d3d3"} size={22}></Icon>
            </TouchableOpacity>
            <Text style={styles.title}>scan warehouse qrcode</Text>
          </View>
        </View>
        {invalidQrCode && (
          <Animated.View
            style={[
              styles.errorBox,
              {
                top: headerHeight,
                left: leftOfErrorBox,
                opacity,
                transform: [{ translateY: offset }],
              },
            ]}
          >
            <Icon2
              name="triangle-exclamation"
              size={20}
              color={"#DC143c"}
            ></Icon2>
            <Text style={styles.errorText}>INVALID QR CODE</Text>
          </Animated.View>
        )}

        {isFocused && !scanned ? (
          <PinchGestureHandler onGestureEvent={pinch}>
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              ratio={"16:9"}
              barcodeScannerSettings={{
                barcodeTypes: ["qr", "pdf417"],
              }}
              facing={facing}
              enableTorch={torch}
              onBarcodeScanned={!scanned && barCodeScanned}
              zoom={zoom}
            >
              <TouchableOpacity
                style={styles.torchLightBtn}
                onPress={() => {
                  if (!torch) {
                    setTorch(true);
                  } else {
                    setTorch(false);
                  }
                }}
              >
                <Icon
                  name="bulb"
                  color={torch ? "#e5de00" : "#d3d3d3"}
                  size={27}
                ></Icon>
              </TouchableOpacity>
            </CameraView>
          </PinchGestureHandler>
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0,0,0,.8)",
            }}
          >
            <View
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,.5)",
                borderRadius: 15,
                width: loadingBoxWidth,
                height: loadingBoxHeight,
              }}
            >
              <ActivityIndicator
                size="large"
                color="#0099FA"
                style={styles.indicator}
              />
            </View>
          </View>
        )}

        <StatusBar></StatusBar>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  header: {
    flexDirection: "column",
    justifyContent: "flex-end",
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerCont: {
    flexDirection: "row",
    gap: 30,
    alignItems: "center",
  },
  camera: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "relative",
  },
  title: {
    fontFamily: "poppinsBold",
    textTransform: "uppercase",
    fontSize: 16,
    flex: 1,
    paddingTop: 5,
    color: "#555",
  },
  errorBox: {
    position: "absolute",
    display: "flex",
    flexDirection: "row",
    gap: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    width: 300,
    height: 50,
    borderRadius: 20,
    zIndex: 100,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 4.59,
    elevation: 5,
  },
  errorText: {
    fontFamily: "poppinsBold",
    marginTop: 4,
    color: "#DC143c",
  },
  torchLightBtn: {
    display: "none",
    borderRadius: 30,
    width: 60,
    height: 60,
    backgroundColor: "rgba(255,255,255,.9)",
    position: "absolute",
    bottom: 30,
    right: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  permissionBtn: {
    marginTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
    paddingTop: 8,
    backgroundColor: "#000",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  permissionTxt: {
    color: "#fff",
  },
});
export default WhScanningScreen;
