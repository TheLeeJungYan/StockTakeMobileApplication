import React, { useState, useContext, useRef, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import { useFonts } from "expo-font";
import { getStatusBarHeight } from "react-native-status-bar-height";
import { initialWindowMetrics } from "react-native-safe-area-context";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons/faChevronLeft";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import { faQrcode } from "@fortawesome/free-solid-svg-icons/faQrcode";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons/faWarehouse";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons/faLayerGroup";
import { Camera, useCameraDevices } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { BASE_URL } from "../config";
import { useIsFocused } from "@react-navigation/native";
import {
  GestureHandlerRootView,
  PinchGestureHandler,
} from "react-native-gesture-handler";
import axios from "axios";
import { BarCodeScanner } from "expo-barcode-scanner";
import { AuthContext } from "../context/AuthContext";
const StockTakeScreen = ({ route, navigation }) => {
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });
  if (!loaded) {
    return null;
  }
  const [stocks, setStocks] = useState([]);
  console.log(stocks);
  const [scannedQrCode, addScannedQrCode] = useState([]);
  const loadingBoxHeight = 60;
  const loadingBoxWidth = 60;
  const isFocused = useIsFocused();
  const heightOfStatusBar = getStatusBarHeight();
  const headerHeight = heightOfStatusBar + 50;
  const { warehouse, rack } = route.params;
  const [screen, setScreen] = useState("D");
  const { userToken } = useContext(AuthContext);
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const [flash, setFlash] = useState(Camera.Constants.FlashMode.off);
  const [scanned, setScanned] = useState(false);
  const timeoutIDRef = useRef(null);
  const [invalidQrCode, setInvalidQrCode] = useState(false);
  useEffect(() => {
    (async () => {
      MediaLibrary.requestPermissionsAsync();
      const cameraStatus = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(cameraStatus.status === "granted");
    })();
  }, []);
  console.log(warehouse);
  const back = () => {
    navigation.goBack();
  };
  const close = () => {
    setScreen("D");
  };

  const barCodeScanned = ({ boundingBox, data }) => {
    if (!scanned) {
      const { origin, size } = boundingBox;
      console.log(data);
      addScannedQrCode((prevData) => [...prevData, data]);
      console.log("scanned qrcode is" + scannedQrcode);
      // fetchData(data);
      setScreen("D");
      // setScanned(true);
    }
  };

  const fetchData = (qrCode) => {
    axios
      .get(`${BASE_URL}/stock`, {
        headers: {
          Authorization: `Bearer ${userToken}`, // Replace 'your_token_here' with your actual token
        },
        params: {
          qrCode: qrCode,
          warehouse: warehouse,
          rack: rack,
        },
      })
      .then((response) => {
        let data = response.data;
        console.log(data);
        data.forEach((value) => {
          console.log("value is" + JSON.stringify(value));
          setStocks((prevData) => [...prevData, value]);
        });
        console.log("stock is " + stocks);
        setScanned(false);
        // setTimeout(() => {
        //   console.log("current stock is" + stocks);
        // }, 2000);
      })
      .catch((error) => {
        setScanned(false);
        console.error(error);
      });
  };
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

  if (hasCameraPermission === null) {
    return <Text>Requesting for camera permission</Text>;
  }
  if (hasCameraPermission === false) {
    return <Text>No access to camera</Text>;
  }
  return (
    <SafeAreaView style={{ flex: 1, position: "relative" }}>
      {screen == "D" ? (
        <>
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
              <Text style={{ color: "white", fontFamily: "poppins" }}>
                Retrieving
              </Text>
            </View>
          )}
          <View style={[styles.header, { height: headerHeight }]}>
            <View style={styles.headerCont}>
              <TouchableOpacity onPress={back}>
                <FontAwesomeIcon
                  icon={faChevronLeft}
                  color={"#d3d3d3"}
                  size={18}
                />
              </TouchableOpacity>
              <Text style={styles.title}>stock take</Text>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingVertical: 20,
              paddingHorizontal: 25,
              backgroundColor: "#f7f7f7",
            }}
          >
            <View style={styles.dt}>
              <View style={styles.col}>
                <Text style={styles.dtTitle}>Warehouse</Text>
                <View
                  style={[
                    styles.dtRow,
                    {
                      backgroundColor: "rgba(84, 236, 196,.2)",
                      borderRadius: 10,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: "rgba(84, 236, 196,.2)" },
                    ]}
                  >
                    <FontAwesomeIcon
                      icon={faWarehouse}
                      color={"rgb(84, 236, 196)"}
                      size={25}
                    />
                  </View>
                  <Text style={[styles.dtText, { color: "#444" }]}>
                    {warehouse}
                  </Text>
                </View>
              </View>
              <View style={styles.col}>
                <Text style={styles.dtTitle}>Rack</Text>
                <View
                  style={[
                    styles.dtRow,
                    {
                      backgroundColor: "rgba(127, 240, 255,.2)",
                      borderRadius: 10,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: "rgba(127, 240, 255,.2)" },
                    ]}
                  >
                    <FontAwesomeIcon
                      icon={faLayerGroup}
                      color={"#7FF0FF"}
                      size={25}
                    />
                  </View>
                  <Text style={[styles.dtText, { color: "#555" }]}>{rack}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.subtitle}>STOCK TAKE HISTORY</Text>
            <View style={{ marginTop: 30, gap: 10 }}>
              {stocks.map((item, index) => {
                return (
                  <View key={index} style={styles.stockContainer}>
                    <Image
                      source={require("../../assets/Images/stock.png")}
                      style={{ objectFit: "contain", width: 50, height: 50 }}
                    ></Image>
                    <Text style={styles.stockText1}>{item.stockCode}</Text>
                    <Text style={styles.stockText2}>{item.quantity} NOS</Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
          <View style={styles.qrBtnCont}>
            <TouchableOpacity
              style={[
                styles.qrBtn,
                Platform.OS == "ios" ? styles.shadowProp : styles.shadowProp2,
              ]}
              onPress={() => {
                setScreen("C");
              }}
            >
              <FontAwesomeIcon icon={faQrcode} color={"#fff"} size={25} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={[styles.header, { height: headerHeight }]}>
              <View style={styles.headerCont}>
                <TouchableOpacity onPress={close}>
                  <FontAwesomeIcon icon={faXmark} color={"#d3d3d3"} size={18} />
                </TouchableOpacity>
                <Text style={styles.title}>stock take</Text>
              </View>
            </View>
            <PinchGestureHandler onGestureEvent={pinch}>
              {isFocused && (
                <Camera
                  style={styles.camera}
                  type={type}
                  flashMode={flash}
                  ratio={"16:9"}
                  barCodeScannerSettings={{
                    barCodeTypes: [BarCodeScanner.Constants.BarCodeType.qr],
                  }}
                  zoom={zoom}
                  onBarCodeScanned={!scanned && barCodeScanned}
                ></Camera>
              )}
            </PinchGestureHandler>
          </GestureHandlerRootView>
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  shadowProp: {
    shadowColor: "#171717",
    shadowOffset: { width: -2, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  shadowProp2: {
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 4.59,
    elevation: 5,
  },
  qrBtnCont: {
    position: "absolute",
    bottom: 25,
    right: 25,
  },
  qrBtn: {
    borderRadius: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 60,
    height: 60,
    backgroundColor: "#0099FA",
  },
  header: {
    flexDirection: "column",
    justifyContent: "flex-end",
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  title: {
    fontFamily: "poppinsBold",
    textTransform: "uppercase",
    fontSize: 16,
    flex: 1,
    paddingTop: 5,
    color: "#555",
  },
  headerCont: {
    flexDirection: "row",
    gap: 30,
    alignItems: "center",
  },
  dt: {
    gap: 10,
    flexDirection: "row",
  },
  dtRow: {
    padding: 10,
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    gap: 5,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  dtText: {
    fontSize: 15,
    fontFamily: "poppins",
    marginTop: 5,
  },
  subtitle: {
    marginTop: 40,
    marginLeft: 5,
    fontSize: 18,
    fontFamily: "poppinsBold",
  },

  col: {
    flex: 1,
  },
  dtTitle: {
    fontSize: 12,
    fontFamily: "poppins",
    color: "#d3d3d3",
  },
  camera: {
    flex: 1,
    width: "100%",
    height: "100%",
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
    gap: 10,
    backgroundColor: "rgba(0,0,0,.5)",
  },
  stockContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  stockText2: {
    fontFamily: "poppinsBold",
    display: "flex",
  },
  stockText1: {
    fontFamily: "poppins",
    flex: 1,
    flexWrap: "wrap",
  },
});
export default StockTakeScreen;
