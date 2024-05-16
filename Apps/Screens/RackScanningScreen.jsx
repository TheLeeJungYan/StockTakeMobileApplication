import React, { useState, useEffect, useRef, useContext } from "react";
import { useFocusEffect } from "@react-navigation/native";
import Dropdown from "react-native-input-select";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  ActivityIndicator,
  Touchable,
  Image,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Icon2 from "react-native-vector-icons/FontAwesome6";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { getStatusBarHeight } from "react-native-status-bar-height";
import { BarCodeScanner } from "expo-barcode-scanner";
import { useFonts } from "expo-font";
import axios from "axios";
import { BASE_URL } from "../config";
import { AuthContext } from "../context/AuthContext";
import { useIsFocused } from "@react-navigation/native";
import {
  GestureHandlerRootView,
  PinchGestureHandler,
} from "react-native-gesture-handler";
import Animated, { useSharedValue, withTiming } from "react-native-reanimated";
const RackScanningScreen = ({ route, navigation }) => {
  const [facing, setFacing] = useState("back");
  const [exit, setExit] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const { warehouse, racks } = route.params;
  const groupedData = racks.reduce((acc, curr) => {
    const firstLetter = curr.wh_loc_code[0].toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(curr);
    return acc;
  }, {});

  const formattedData = Object.entries(groupedData).map(([title, data]) => ({
    title: title,
    data: data.map((item) => ({ wh_loc_code: item.wh_loc_code })),
  }));

  useEffect(() => {
    navigation.addListener("beforeRemove", (e) => {
      e.preventDefault();
      setExit(true);
      setTimeout(() => {
        navigation.dispatch(e.data.action);
      }, 1);
    });
  }, [navigation]);
  const footerHeight = 150;
  const selectedRack = useRef(null);
  const heightOfStatusBar = getStatusBarHeight();
  const headerHeight = heightOfStatusBar + 50;
  const isFocused = useIsFocused();
  const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

  const loadingBoxHeight = 60;
  const loadingBoxWidth = 60;

  const [zoom, setZoom] = useState(0);

  const pinch = (event) => {
    console.log(event);

    let newZoom = event.nativeEvent.velocity > 0 ? zoom + 0.02 : zoom - 0.02;
    if (newZoom > 1) {
      newZoom = 1;
    } else if (newZoom < 0) {
      newZoom = 0;
    }
    setZoom(newZoom);
  };

  const leftOfErrorBox = (screenWidth - 300) / 2;
  const { userToken, logout } = useContext(AuthContext);
  const [torch, setTorch] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [options, setOptions] = useState("qr");
  const cameraRef = useRef(null);
  const opacity = useSharedValue(0);
  const offset = useSharedValue(-30);
  const timeoutIDRef = useRef(null);
  const [invalidQrCode, setInvalidQrCode] = useState(false);
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });
  if (!loaded) {
    return null;
  }

  const back = () => {
    setExit(true);
    setTimeout(() => {
      navigation.goBack();
    }, 1);
  };

  const checkRack = (value, from) => {
    setInvalidQrCode(false);
    clearTimeout(timeoutIDRef.current);
    opacity.value = 0;
    offset.value = -30;
    setScanned(true);
    console.log(value);
    axios
      .get(`${BASE_URL}/rack`, {
        headers: {
          Authorization: `Bearer ${userToken}`, // Replace 'your_token_here' with your actual token
        },
        params: {
          rack: value,
          warehouse: warehouse[0],
        },
      })
      .then((response) => {
        setTorch(false);
        console.log("response", response.data);
        setTimeout(() => {
          setScanned(false);
        }, 1000);
        navigation.navigate("StokeTake", {
          warehouse: warehouse[0],
          rack: response.data.wh_loc_code,
        });
      })
      .catch((error) => {
        setScanned(false);
        console.log(error.response.status);
        if (error.response.status == 401) {
          logout();
        }
        if (from == "qr") {
          setInvalidQrCode(true);
          opacity.value = withTiming(1, { duration: 1500 });
          offset.value = withTiming(20, { duration: 1500 });

          timeoutIDRef.current = setTimeout(() => {
            console.log("running timeout");
            opacity.value = withTiming(0, { duration: 1500 });
            offset.value = withTiming(-30, { duration: 1500 });
            setTimeout(() => {
              console.log("set to false");
              setInvalidQrCode(false);
            }, 1500); // Wait for the animation to finish before setting invalidQrCode to false
          }, 3000);
        }
      });
  };
  const barCodeScanned = ({ boundingBox, data }) => {
    if (!scanned) {
      console.log(data);
      checkRack(data, "qr");
    }
  };

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ textAlign: "center" }}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={[styles.header, { height: headerHeight }]}>
          <View style={styles.headerCont}>
            <TouchableOpacity onPress={back}>
              <Icon name="chevron-back" color={"#d3d3d3"} size={22}></Icon>
            </TouchableOpacity>
            <Text style={styles.title}>
              {options == "qr" ? "scan racking qrcode" : "select rack"}
            </Text>
          </View>
        </View>
        {invalidQrCode && options == "qr" && (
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

        {options == "qr" ? (
          !exit ? (
            isFocused && !scanned ? (
              <PinchGestureHandler onGestureEvent={pinch}>
                <CameraView
                  style={styles.camera}
                  facing={facing}
                  ratio={"16:9"}
                  barcodeScannerSettings={{
                    barcodeTypes: ["qr", "pdf417"],
                  }}
                  onBarcodeScanned={!scanned && barCodeScanned}
                  enableTorch={torch}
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
            )
          ) : (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#000",
              }}
            ></View>
          )
        ) : (
          <View
            style={{
              flex: 1,
              position: "relative",
              alignItems: "center",
              backgroundColor: "#f7f7f7",
              // padding: 20,
            }}
          >
            {scanned && (
              <View style={styles.loadingContainer}>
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
            <Image
              source={require("../../assets/Images/rack.png")}
              style={styles.img}
            />
            <View style={{ display: "flex", width: "80%" }}>
              <Dropdown
                placeholder="Select a rack..."
                primaryColor={"green"}
                backgroundColor="white"
                optionLabel={"wh_loc_code"}
                optionValue={"wh_loc_code"}
                isSearchable
                options={formattedData}
                value={selectedRack.current}
                onValueChange={(value) => {
                  selectedRack.current = value;
                  checkRack(value, "select");
                }}
                placeholderStyle={{ fontFamily: "poppins" }}
                dropdownStyle={{
                  backgroundColor: "white",
                  borderColor: "white",
                }}
                selectedItemStyle={{
                  fontWeight: "900",
                }}
                checkboxControls={{
                  checkboxLabelStyle: { color: "black", fontFamily: "poppins" },
                }}
              />
            </View>
          </View>
        )}
        {!exit && (
          <View style={[styles.footer]}>
            <View style={[styles.footerRow, styles.footerRow1]}>
              <Text style={[styles.poppinsBold]}>Warehouse :</Text>
              <Text style={[styles.poppins, styles.wh]}>{warehouse[0]}</Text>
            </View>
            <View style={[styles.footerRow, styles.footerRow2]}>
              <TouchableOpacity
                style={[
                  styles.btn,
                  ,
                  options == "qr" ? styles.selectedBtn : styles.normalBtn,
                ]}
                onPress={() => {
                  if (!scanned) {
                    setOptions("qr");
                  }
                }}
              >
                <Text
                  style={[
                    styles.btnText,
                    options == "qr" ? styles.selectedText : styles.normalText,
                  ]}
                >
                  SCAN QR CODE
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btn,
                  ,
                  options != "qr" ? styles.selectedBtn : styles.normalBtn,
                ]}
                onPress={() => {
                  if (!scanned) {
                    setOptions("select");
                  }
                }}
              >
                <Text
                  style={[
                    styles.btnText,
                    options != "qr" ? styles.selectedText : styles.normalText,
                  ]}
                >
                  SELECT RACK
                </Text>
              </TouchableOpacity>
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
    // justifyContent: "center",
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 100,
    width: "100%",
    height: "100%",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,.5)",
  },
  box: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 5,
  },
  header: {
    flexDirection: "column",
    justifyContent: "flex-end",
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  img: {
    width: 200,
    height: 400,
    objectFit: "contain",
  },
  selectPage: {
    flexGrow: 1,
    padding: 10,
  },
  selectPageCont: {},
  poppinsBold: {
    fontFamily: "poppinsBold",
  },
  poppins: {
    fontFamily: "poppins",
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: "#fff",
    zIndex: 100,
    gap: 20,
  },
  wh: {
    display: "flex",
    flexWrap: "wrap",
    fontSize: 12,
    marginTop: 3,
  },
  footerRow: {
    flexDirection: "row",
  },
  footerRow1: {
    gap: 10,
    alignItems: "flex-start",
  },
  footerRow2: {
    marginTop: "auto",
    gap: 5,
  },
  btn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 55,
    borderRadius: 10,
  },
  selectedBtn: {
    backgroundColor: "#0099FA",
  },
  normalBtn: {
    backgroundColor: "#ededed",
  },
  selectedText: {
    color: "#fff",
  },
  normalText: {
    color: "#0099FA",
  },
  btnText: {
    fontFamily: "poppinsBold",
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
  warehouseDt: {
    flexDirection: "row",
    gap: 5,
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
});
export default RackScanningScreen;
