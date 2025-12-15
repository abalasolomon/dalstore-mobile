import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";


export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  // Hide header on some pages (like profile editing or details)
  const hideHeader = pathname.includes("/product/");

  if (hideHeader) return null;

  return (
    <View style={styles.header}>
      <Text style={styles.logo}>DalStore</Text>

      <View style={styles.icons}>
        <TouchableOpacity onPress={() => router.push({
                pathname: "/product/AdvancedSearch",
                params: { q: "" },
              })
            }
          >
          <Ionicons name="search-outline" size={22} color="#333" />
        </TouchableOpacity>
        {/* <TouchableOpacity onPress={() => router.push("/profile")}>
          <Ionicons name="person-circle-outline" size={24} color="#333" style={{ marginLeft: 16 }} />
        </TouchableOpacity> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
  },
  icons: {
    flexDirection: "row",
    alignItems: "center",
  },
});
