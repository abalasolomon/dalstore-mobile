import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useDispatch } from "react-redux";
import { removeFromCart } from "../src/store/slices/cartSlice";

export default function CartItem({ item }) {
  const dispatch = useDispatch();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
        padding: 10,
        backgroundColor: "#fff",
        borderRadius: 8,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 5,
      }}
    >
      {item.image && (
        <Image
          source={{ uri: item.image }}
          style={{ width: 60, height: 60, borderRadius: 6, marginRight: 10 }}
        />
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "600", fontSize: 16 }}>{item.name}</Text>
        <Text style={{ color: "#888" }}>₦{item.price.toLocaleString()}</Text>
        <Text>Qty: {item.quantity}</Text>
      </View>
      <TouchableOpacity onPress={() => dispatch(removeFromCart(item.id))}>
        <Text style={{ color: "red", fontWeight: "600" }}>Remove</Text>
      </TouchableOpacity>
    </View>
  );
}
