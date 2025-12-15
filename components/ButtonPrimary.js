import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

const ButtonPrimary = ({ title, onPress, disabled }) => (
  <TouchableOpacity
    style={[styles.button, disabled && styles.disabled]}
    onPress={onPress}
    disabled={disabled}
  >
    <Text style={styles.text}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#cc5200",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  text: { color: "#fff", fontWeight: "600", fontSize: 16 },
  disabled: { backgroundColor: "#b0bec5" },
});

export default ButtonPrimary;
