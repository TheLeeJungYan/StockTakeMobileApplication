import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { useFonts } from "expo-font";
const ListItem = ({ item, onPress, backgroundColor, elevation }) => {
  const [loaded] = useFonts({
    poppinsBold: require("../../assets/fonts/Poppins-Bold.ttf"),
    poppins: require("../../assets/fonts/Poppins-Medium.ttf"),
  });
  if (!loaded) {
    return null;
  }
  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <TouchableOpacity style={[styles.ListItem]} onPress={onPress}>
        <Text style={[styles.text]}>{item.name}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  ListItem: {
    width: "98%",
    marginTop: 5,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 5,
    backgroundColor: "#fff",
    elevation: 1,
  },
  text: {
    fontFamily: "poppins",
    color: "#252525",
  },
});

export default ListItem;
