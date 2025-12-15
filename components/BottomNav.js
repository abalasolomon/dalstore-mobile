// import React from "react";
// import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter, usePathname } from "expo-router";
// import { useSelector } from "react-redux";

// export default function BottomNav() {
//   const router = useRouter();
//   const pathname = usePathname();
// const { loading, error, cart } = useSelector((state) => state.cartList);
// const cartCount = cart?.items?.length || 0;

//   const tabs = [
//     { name: "Home", icon: "home-outline", route: "/" },
//     { name: "Categories", icon: "grid-outline", route: "/categories" },
//     { name: "Cart", icon: "cart-outline", route: "/cart" },
//     { name: "Profile", icon: "person-outline", route: "/account" },
//   ];

//   // Hide on auth or detail pages
//   if (pathname.startsWith("/auth") || pathname.includes("/product/")) return null;

//   return (
//     <View style={styles.navbar}>
//       {tabs.map((tab, i) => {
//         const active = pathname === tab.route;
//         return (
//           <TouchableOpacity
//             key={i}
//             onPress={() => router.push(tab.route)}
//             style={styles.navItem}
//           >
//             <Ionicons
//               name={active ? tab.icon.replace("-outline", "") : tab.icon}
//               size={22}
//               color={active ? "#cc5200" : "#777"}
//             />
//             <Text style={[styles.label, active && { color: "#cc5200", fontWeight: "600" }]}>
//               {tab.name}
//             </Text>
//           </TouchableOpacity>
//         );
//       })}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   navbar: {
//     height: 65,
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#eee",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: -2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     elevation: 5,
//   },
//   navItem: {
//     alignItems: "center",
//   },
//   label: {
//     fontSize: 12,
//     marginTop: 2,
//     color: "#555",
//   },
// });


import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";
import { useSelector } from "react-redux";

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { cart } = useSelector((state) => state.cartList);
  const { count } = useSelector((state) => state.notificationCount);
  // Count total items (sum of quantities)
  // const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const cartCount = cart?.items?.length || 0;
  // const NotificationCount = cart?.items?.length || 0;
  // console.log("notification count", count)
  const tabs = [
    { name: "Home", icon: "home-outline", route: "/" },
    { name: "Categories", icon: "grid-outline", route: "/categories" },
    { name: "Cart", icon: "cart-outline", route: "/cart" },
    { name: "Notification", icon: "notifications-outline", route: "/notification" },
    { name: "Profile", icon: "person-outline", route: "/account" },
  ];

  // Hide on auth or product detail pages
  if (pathname.startsWith("/auth") || pathname.includes("/product/")) return null;

  return (
    <View style={styles.navbar}>
      {tabs.map((tab, i) => {
        const active = pathname === tab.route;
        const isCart = tab.name === "Cart";
        const isNotification = tab.name === "Notification"
        return (
          <TouchableOpacity
            key={i}
            onPress={() => router.push(tab.route)}
            style={styles.navItem}
          >
            <View style={{ position: "relative" }}>
              <Ionicons
                name={active ? tab.icon.replace("-outline", "") : tab.icon}
                size={24}
                color={active ? "#cc5200" : "#777"}
              />

              {/* 🔴 Cart Badge */}
              {isCart && cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}

              {isNotification && count > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{count}</Text>
                </View>
              )}
            </View>

            <Text
              style={[
                styles.label,
                active && { color: "#cc5200", fontWeight: "600" },
              ]}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    height: 65,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  navItem: {
    alignItems: "center",
  },
  label: {
    fontSize: 12,
    marginTop: 2,
    color: "#555",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -10,
    backgroundColor: "red",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
});
