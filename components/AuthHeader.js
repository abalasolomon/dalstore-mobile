import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

const AuthHeader = ({ title, subtitle }) => (
  <View style={styles.container}>
    <Image source={require("../assets/images/dalstores_logo.png")} style={styles.logo} />
    <Text style={styles.title}>{title}</Text>
    {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: { width: 80, height: 80, resizeMode: "contain", marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "700", color: "#333" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 4 },
});

export default AuthHeader;
