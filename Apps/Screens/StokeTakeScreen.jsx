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
  Dimensions,
  TextInput,
  FlatList,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import LottieView from "lottie-react-native";
import { useFonts } from "expo-font";
import { getStatusBarHeight } from "react-native-status-bar-height";
import { initialWindowMetrics } from "react-native-safe-area-context";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons/faChevronLeft";
import { faXmark } from "@fortawesome/free-solid-svg-icons/faXmark";
import { faQrcode } from "@fortawesome/free-solid-svg-icons/faQrcode";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons/faMagnifyingGlass";
import { faFile } from "@fortawesome/free-solid-svg-icons/faFile";
import { faLightbulb } from "@fortawesome/free-solid-svg-icons/faLightbulb";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons/faWarehouse";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons/faLayerGroup";
import { Camera, useCameraDevices } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons/faTriangleExclamation";
import { BASE_URL } from "../config";
import { useIsFocused } from "@react-navigation/native";
import {
  GestureHandlerRootView,
  PinchGestureHandler,
} from "react-native-gesture-handler";
import axios from "axios";
import { BarCodeScanner } from "expo-barcode-scanner";
import { AuthContext } from "../context/AuthContext";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSpring,
  Easing,
} from "react-native-reanimated";
import ListItem from "../Components/ListItem";
const StockTakeScreen = ({ route, navigation }) => {
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });
  if (!loaded) {
    return null;
  }

  const [stocks, setStocks] = useState([]);
  const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
  const leftOfErrorBox = (screenWidth - 300) / 2;
  const opacity = useSharedValue(0);
  const opacity2 = useSharedValue(0.1);
  const offset = useSharedValue(-30);
  const loadingBoxHeight = 60;
  const loadingBoxWidth = 60;
  const isFocused = useIsFocused();
  const heightOfStatusBar = getStatusBarHeight();
  const headerHeight = heightOfStatusBar + 50;
  const { warehouse, rack } = route.params;
  const [screen, setScreen] = useState("D");
  const tempScreen = useRef("D");
  const { userToken, logout } = useContext(AuthContext);
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const [flash, setFlash] = useState(Camera.Constants.FlashMode.off);
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState({ status: false, message: "" });
  const timeoutIDRef = useRef(null);
  const [searchValue, setSearchValue] = useState("");
  const [items, setItems] = useState([]);
  const [searchBarError, setSearchBarError] = useState(false);
  // const [selectedListItemId, setSelectedListItemId] = useState(0);
  const [stkCode, setStkCode] = useState(null);
  const [quantity, setQuantity] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [empty, setEmpty] = useState(false);
  // const searchBarInput = useRef(null);
  useEffect(() => {
    navigation.addListener("beforeRemove", (e) => {
      if (tempScreen.current != "D") {
        // searchBarInput.current.blur();
        console.log("remove");
        e.preventDefault();
        tempScreen.current = "D";
        setScreen("D");
        setItems([]);
        setStkCode(null);
        setQuantity(null);
        setSearchValue(null);
        setEmpty(false);
        // console.log("" + tempScreen.current);
      }
    });
  }, [navigation]);

  useEffect(() => {
    opacity2.value = withRepeat(
      withTiming(1, { duration: 1000, easing: Easing.linear }),
      -1,
      true
    );
    (async () => {
      MediaLibrary.requestPermissionsAsync();
      const cameraStatus = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(cameraStatus.status === "granted");
    })();
  }, []);

  const animatedStyles = useAnimatedStyle(() => ({
    opacity: opacity2.value,
  }));

  const renderItem = ({ item }) => {
    return (
      <ListItem
        item={item}
        onPress={() => {
          // console.log(item);
          setStkCode(item.STK_CODE);
        }}
      ></ListItem>
    );
  };
  const handleInput = (text) => {
    const value = text.nativeEvent.text;
    setSearchValue(value);
    setSearchBarError(false);
  };

  const handleSearchBtn = () => {
    // console.log("searchValue" + searchValue);
    if (!searchValue) {
      // console.log("search value is empty");
      setSearchBarError(true);
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    getStockName(searchValue);
  };

  const getStockName = (name) => {
    // console.log("stockName:" + name);
    axios
      .get(`${BASE_URL}/getStocks`, {
        headers: {
          Authorization: `Bearer ${userToken}`, // Replace 'your_token_here' with your actual token
        },
        params: {
          value: name,
        },
      })
      .then((response) => {
        setIsLoading(false);
        let items = Object.values(response.data);
        if (items.length > 0) {
          if (empty) {
            setEmpty(false);
          }
        } else {
          setEmpty(true);
        }
        setItems(Object.values(response.data));
      })
      .catch((error) => {
        if (error.response.status == 401) {
          logout();
        }
        console.error(error);
      });
  };

  const back = () => {
    navigation.goBack();
  };
  const close = () => {
    setStkCode(null);
    setQuantity(null);
    setSearchValue(null);
    setItems([]);
    tempScreen.current = "D";
    setEmpty(false);
    setScreen("D");
  };

  const barCodeScanned = ({ boundingBox, data }) => {
    if (!scanned) {
      setScanned(true);
      const { origin, size } = boundingBox;
      // console.log(data);
      fetchData(data, 0);
      setScreen("D");
    }
  };

  const fetchData = (qrCode, quantity) => {
    console.log("qrcode is" + qrCode);
    clearTimeout(timeoutIDRef.current);
    opacity.value = 0;
    offset.value = -30;
    setError({
      status: false,
      message: "",
    });
    axios
      .post(
        `${BASE_URL}/stock`,
        {
          qrCode: qrCode,
          warehouse: warehouse,
          rack: rack,
          quantity: parseInt(quantity),
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`, // Place the Authorization header here
          },
        }
      )
      .then((response) => {
        let data = response.data;
        console.log(data);
        let currentStocks = [...stocks];
        let updatedStocks = currentStocks.map((item) => {
          if (item.newValue > 0) {
            return {
              name: item.name,
              stockCode: item.stockCode,
              quantity: item.quantity,
              newValue: 0,
            };
          } else {
            return item;
          }
        });
        console.log("currentStock is" + updatedStocks);
        // console.log("data is" + JSON.stringify(response.data));
        let updatedData = [];
        data.forEach((value) => {
          const existingIndex = updatedData.findIndex(
            (item) => item.stockCode === value.stockCode
          );
          if (existingIndex !== -1) {
            // If the stockCode already exists, update the quantity
            updatedData[existingIndex].quantity =
              parseInt(updatedData[existingIndex].quantity) +
              parseInt(value.quantity);
          } else {
            newItem = { ...value, newValue: 0 };
            updatedData.push(newItem);
          }
        });
        let dataToUpdate = [];
        let totalQuantity,
          newValue = 0;
        updatedData.forEach((value) => {
          const existingIndex = updatedStocks.findIndex(
            (item) => item.stockCode === value.stockCode
          );
          if (existingIndex != -1) {
            newValue = value.quantity;
            totalQuantity =
              parseInt(newValue) +
              parseInt(updatedStocks[existingIndex].quantity);
            dataToUpdate = [
              {
                name: updatedStocks[existingIndex].name,
                stockCode: updatedStocks[existingIndex].stockCode,
                quantity: parseInt(totalQuantity),
                newValue: newValue,
              },
              ...dataToUpdate,
            ];
          } else {
            updatedStocks = [{ ...value, newValue: 0 }, ...updatedStocks];
          }
        });
        updatedStocks = updatedStocks.filter(
          (item) =>
            !dataToUpdate.some(
              (updatedItem) => updatedItem.stockCode === item.stockCode
            )
        );
        updatedStocks = [...dataToUpdate, ...updatedStocks];
        console.log("updateData" + JSON.stringify(updatedData));
        setStocks(updatedStocks);
        setScanned(false);
      })
      .catch((error) => {
        if (error.response.status == 401) {
          logout();
        }
        console.log(error.response.status);
        setScanned(false);
        if (error.response.data.message == "duplicate value") {
          setError({
            status: true,
            message: "DUPLICATE QR CODE",
          });
        } else if (error.response.data.message == "invalid qr code") {
          setError({
            status: true,
            message: "INVALID QR CODE",
          });
        }
        opacity.value = withTiming(1, { duration: 1500 });
        offset.value = withTiming(20, { duration: 1500 });
        timeoutIDRef.current = setTimeout(() => {
          console.log("running timeout");
          opacity.value = withTiming(0, { duration: 1500 });
          offset.value = withTiming(-30, { duration: 1500 });
          setTimeout(() => {
            setError({
              status: false,
              message: "",
            });
          }, 1500); // Wait for the animation to finish before setting invalidQrCode to false
        }, 3000);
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
  const manualSubmit = () => {
    if (!quantity) {
      alert("QUANTITY IS EMPTY!");
      return;
    }

    if (parseInt(quantity) < 1) {
      alert("QUANTITY CANNOT BE SMALLER THAN 1!");
      return;
    }
    setStkCode(null);
    setQuantity(null);
    setSearchValue(null);
    setItems([]);
    fetchData(stkCode, quantity);
    setScanned(true);
    setScreen("D");
    console.log(!quantity);
  };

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
                  backgroundColor: "rgba(255,255,255,.8)",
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
          {error.status == true && (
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
              <FontAwesomeIcon
                icon={faTriangleExclamation}
                color={"#DC143c"}
                size={18}
              />
              <Text style={styles.errorText}>{error.message}</Text>
            </Animated.View>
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
              <TouchableOpacity
                onPress={() => {
                  setScreen("C");
                  tempScreen.current = "C";
                }}
              >
                <FontAwesomeIcon icon={faQrcode} color={"#7FD1AE"} size={25} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setScreen("F");
                  tempScreen.current = "F";
                }}
              >
                <FontAwesomeIcon icon={faFile} color={"#81F3FF"} size={25} />
              </TouchableOpacity>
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
              {rack && (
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
                    <Text style={[styles.dtText, { color: "#555" }]}>
                      {rack}
                    </Text>
                  </View>
                </View>
              )}
            </View>
            <Text style={styles.subtitle}>STOCK TAKE HISTORY</Text>
            <View style={{ marginTop: 30, gap: 10 }}>
              {stocks.map((item, index) => {
                return (
                  <View key={index} style={styles.stockContainer}>
                    <View style={[styles.stockContCol1, styles.stockContCol]}>
                      <Image
                        source={require("../../assets/Images/stock.png")}
                        style={{ objectFit: "contain", width: 50, height: 50 }}
                      ></Image>
                    </View>
                    <View style={[styles.stockContCol2, styles.stockContCol]}>
                      <Text style={styles.stockText1}>{item.name}</Text>
                    </View>
                    <View style={[styles.stockContCol3, styles.stockContCol]}>
                      <Text style={styles.stockText2}>{item.quantity} NOS</Text>
                      {item.newValue > 0 && (
                        <Animated.Text
                          style={[styles.increaseIndicator, animatedStyles]}
                        >
                          +{item.newValue}
                        </Animated.Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </>
      ) : (
        <>
          <GestureHandlerRootView style={{ flex: 1, position: "relative" }}>
            <View style={[styles.header, { height: headerHeight }]}>
              <View style={styles.headerCont}>
                <TouchableOpacity onPress={close}>
                  <FontAwesomeIcon icon={faXmark} color={"#d3d3d3"} size={18} />
                </TouchableOpacity>
                <Text style={styles.title}>stock take</Text>
              </View>
            </View>
            {screen == "C" ? (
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
                  >
                    <TouchableOpacity
                      style={styles.torchLightBtn}
                      onPress={() => {
                        console.log(flash);
                        if (!flash) {
                          setFlash(Camera.Constants.FlashMode.torch);
                        } else {
                          setFlash(Camera.Constants.FlashMode.off);
                        }
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faLightbulb}
                        color={flash ? "#e5de00" : "#d3d3d3"}
                        size={22}
                      />
                    </TouchableOpacity>
                  </Camera>
                )}
              </PinchGestureHandler>
            ) : stkCode == null ? (
              <>
                {isLoading && (
                  <View style={styles.loadingContainer}>
                    <View
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "rgba(255,255,255,.8)",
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
                <View
                  style={{
                    flex: 1,
                    paddingVertical: 20,
                    paddingHorizontal: 20,
                  }}
                >
                  <Text
                    style={{
                      marginBottom: 5,
                      marginLeft: 5,
                      color: "gray",
                      fontFamily: "poppins",
                      fontSize: 12,
                    }}
                  >
                    search products
                  </Text>
                  <TouchableWithoutFeedback>
                    <View
                      style={[
                        styles.searchContainer,
                        searchBarError && styles.errorTextInput,
                      ]}
                    >
                      <View style={{ padding: 10 }}>
                        <FontAwesomeIcon
                          icon={faMagnifyingGlass}
                          color={"#d3d3d3"}
                          size={12}
                        />
                      </View>
                      <TextInput
                        placeholder={"search"}
                        style={styles.textInput}
                        placeholderTextColor={"#d3d3d3"}
                        onChange={handleInput}
                        value={searchValue}
                        keyboardType="ascii-capable"
                        autoFocus
                      ></TextInput>
                    </View>
                  </TouchableWithoutFeedback>
                  {searchBarError && (
                    <Text style={styles.errorText2}>
                      Search value is required
                    </Text>
                  )}
                  <View style={styles.btnContainer}>
                    <TouchableOpacity
                      style={styles.searchBtn}
                      onPress={handleSearchBtn}
                    >
                      <Text
                        style={{ color: "#fff", fontFamily: "poppinsBold" }}
                      >
                        Search
                      </Text>
                      <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        color={"#fff"}
                        size={15}
                        style={{ marginTop: -2 }}
                      />
                    </TouchableOpacity>
                  </View>
                  {empty ? (
                    <View
                      style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <LottieView
                        source={require("../../assets/Images/noData.json")}
                        autoPlay
                        loop
                        style={{ height: 100, width: 100 }}
                      />
                      <Text style={{ fontFamily: "poppins", color: "#555" }}>
                        NO PRODUCTS FOUND
                      </Text>
                    </View>
                  ) : (
                    <FlatList
                      data={items}
                      renderItem={renderItem}
                      keyExtractor={(item) => item.id}
                      extraData={stkCode}
                    ></FlatList>
                  )}
                </View>
              </>
            ) : (
              <View
                style={{
                  flex: 1,
                  paddingVertical: 20,
                  paddingHorizontal: 20,
                  alignItems: "center",
                }}
              >
                <View style={{ width: "100%" }}>
                  <Text
                    style={{
                      marginBottom: 5,
                      marginLeft: 5,
                      color: "gray",
                      fontFamily: "poppins",
                      fontSize: 12,
                    }}
                  >
                    STOCK CODE
                  </Text>
                  <Text style={{ marginLeft: 5, fontFamily: "poppins" }}>
                    {stkCode}
                  </Text>

                  <Text
                    style={{
                      marginBottom: 5,
                      marginTop: 30,
                      marginLeft: 5,
                      color: "gray",
                      fontFamily: "poppins",
                      fontSize: 12,
                    }}
                  >
                    QUANTITY (NOS)
                  </Text>
                </View>
                <TextInput
                  style={[styles.textInput2, { width: "100%" }]}
                  onChangeText={(text) => {
                    setQuantity(text.replace(/[^0-9]/g, ""));
                  }}
                  value={quantity}
                  keyboardType="number-pad"
                ></TextInput>
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={manualSubmit}
                >
                  <Text style={{ color: "#fff", fontFamily: "poppins" }}>
                    SUBMIT
                  </Text>
                </TouchableOpacity>
              </View>
            )}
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
  searchContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
  },
  textInput: {
    // backgroundColor: "#fff",
    // paddingHorizontal: 20,
    paddingRight: 10,
    paddingVertical: 10,
    flex: 1,
    // borderRadius: 10,
  },
  textInput2: {
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 1,
    padding: 10,
  },
  errorTextInput: {
    borderWidth: 1,
    borderColor: "#DC143c",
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
    gap: 20,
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
    position: "relative",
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
    backgroundColor: "rgba(0,0,0,.6)",
  },
  stockContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    flexDirection: "row",
    // alignItems: "center",
    gap: 20,
  },
  stockText2: {
    fontFamily: "poppinsBold",
    display: "flex",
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
  errorText2: {
    fontFamily: "poppins",
    marginTop: 4,
    fontSize: 10,
    marginLeft: 5,
    color: "#DC143c",
  },
  stockContCol: {
    justifyContent: "center",
  },
  stockContCol2: {
    flex: 5,
  },
  stockContCol1: {
    alignItems: "center",
  },
  stockText1: {
    fontFamily: "poppins",
  },
  stockContCol3: {
    alignItems: "center",
    flex: 3,
    position: "relative",
  },
  increaseIndicator: {
    color: "green",
    fontSize: 10,
    position: "absolute",
    top: 0,
    right: 0,
    fontFamily: "poppinsBold",
    opacity: 0.3,
  },
  listItems: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  border: {
    borderTopWidth: 1,
    borderColor: "#efefef",
  },
  uploadBtn: {
    backgroundColor: "#0099FA",
    elevation: 1,
    marginTop: 50,
    width: 100,
    height: 50,
    borderRadius: 20,
    marginLeft: "auto",
    marginRight: "auto",
    alignItems: "center",
    justifyContent: "center",
  },
  btnContainer: {
    width: "100%",
    alignItems: "flex-end",
    marginTop: 10,
    marginBottom: 5,
  },
  searchBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 10,
    backgroundColor: "#0099FA",
    elevation: 5,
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
export default StockTakeScreen;
