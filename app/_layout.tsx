// // import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
// // import { Stack } from 'expo-router';
// // import { StatusBar } from 'expo-status-bar';
// // import 'react-native-reanimated';

// // import { useColorScheme } from '@/hooks/use-color-scheme';

// // export const unstable_settings = {
// //   anchor: '(tabs)',
// // };

// // export default function RootLayout() {
// //   const colorScheme = useColorScheme();

// //   return (
// //     <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
// //       <Stack>
// //         <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
// //         <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
// //       </Stack>
// //       <StatusBar style="auto" />
// //     </ThemeProvider>
// //   );
// // }

// // 
// import React, { useEffect, useState } from "react";
// import { Stack } from "expo-router";
// import { Provider } from "react-redux";
// import { View, ActivityIndicator } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { initializeStore } from "../redux/store";
// import Header from "../components/Header";
// import BottomNav from "../components/BottomNav";
// import ProtectedRoute from "../auth/ProtectedRoute";
// export const unstable_settings = {
//   initialRouteName: "index",
// };

// export default function Layout() {
//   const [store, setStore] = useState(null);

//   useEffect(() => {
//     const setupStore = async () => {
//       const sto = await initializeStore();
//       setStore(sto);
//     };
//     setupStore();
//   }, []);

//   if (!store) {
//     return (
//       <View
//         style={{
//           flex: 1,
//           justifyContent: "center",
//           alignItems: "center",
//           backgroundColor: "#fff",
//         }}
//       >
//         <ActivityIndicator size="large" color="#333" />
//       </View>
//     );
//   }

//   return (
//     <Provider store={store}>
//       <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
//         {/* Global Header */}
//         <Header />

//         {/* Main Stack Navigation */}
//         <View style={{ flex: 1 }}>
//           <Stack>
//             <Stack.Screen
//               name="index"
//               options={{ headerShown: false, title: "Home" }}
//             />
//             <Stack.Screen
//               name="product/[slug]"
//               options={{
//                 headerShown: false, // We'll use our custom header
//                 title: "Product Details",
//               }}
//             />
//             <Stack.Screen
//               name="cart/index"
//               options={{
//                 headerShown: false, // also use custom header
//                 title: "Shopping Cart",
//               }}
//             />
//             <Stack.Screen
//               name="auth/login"
//               options={{ headerShown: false, title: "Login" }}
//             />
//             <Stack.Screen
//               name="auth/register"
//               options={{ headerShown: false, title: "Register" }}
//             />

//             <Stack.Screen
//               name="auth/verify-otp"
//               options={{ headerShown: false, title: "Verify-otp" }}
//             />

//             <Stack.Screen
//               name="account/index"
//               options={{ headerShown: false, title: "Account" }}
//             />
//           </Stack>
//           <ProtectedRoute>
//       <Stack screenOptions={{ headerShown: false }} />
//     </ProtectedRoute>
//         </View>

//         {/* Global Bottom Navigation */}
//         <BottomNav />
//       </SafeAreaView>
//     </Provider>
//   );
// }

import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { initializeStore } from "../redux/store";
import Header from "../components/Header";
import BottomNav from "../components/BottomNav";
import ProtectedRoute from "../auth/ProtectedRoute";
/* 🔔 ADD THESE IMPORTS */
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import {API_URL} from "../config/apiConfig"
/* 🔔 Notification Handler (ADDED) */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export const unstable_settings = {
  initialRouteName: "index",
};

export default function Layout() {
  const [store, setStore] = useState(null);
  /* 🔔 REGISTER PUSH NOTIFICATIONS ON APP START */
  useEffect(() => {
    registerPushNotifications();
  }, []);
  async function registerPushNotifications() {
    try {
      if (!Device.isDevice) {
        console.log("Push notifications need a real device");
        return;
      }

      // Permissions
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Notification permission not granted");
        return;
      }

      // Get token
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log("🔥 Expo Token:", token);

      // Only send to backend if logged in
      const authState = store?.getState()?.auth;
      const tokenJWT = authState?.access;

      if (tokenJWT) {
        // Send to Django backend
        await fetch(
          `${API_URL}/api/notifications/save-expo-token/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + tokenJWT,
            },
            body: JSON.stringify({ token }),
          }
        );
      }
    } catch (e) {
      console.log("Error registering notifications:", e);
    }
  }

  useEffect(() => {
    const setupStore = async () => {
      const sto = await initializeStore();
      setStore(sto);
    };
    setupStore();
  }, []);

  if (!store) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        {/* Global Header */}
        {/* <Header /> */}

        <View style={{ flex: 1 }}>
          <Stack>
            {/* 🏠 Public Routes */}
            <Stack.Screen
              name="index"
              options={{ headerShown: false, title: "Home" }}
            />
            <Stack.Screen
              name="product/[slug]"
              options={{
                headerShown: false,
                title: "Product Details",
              }}
            />
            <Stack.Screen
              name="product/AdvancedSearch"
              options={{
                headerShown: false,
                title: "AdvanceSearch",
              }}
            />
            <Stack.Screen
              name="cart/index"
              options={{
                headerShown: false,
                title: "Shopping Cart",
              }}
            />
            <Stack.Screen
              name="auth/login"
              options={{ headerShown: false, title: "Login" }}
            />
            <Stack.Screen
              name="auth/register"
              options={{ headerShown: false, title: "Register" }}
            />
            <Stack.Screen
              name="auth/verify-otp"
              options={{ headerShown: false, title: "Verify OTP" }}
            />
            <Stack.Screen
              name="checkout/index"
              options={{ headerShown: false, title: "Check Out" }}
            />
            <Stack.Screen
              name="orders/index"
              options={{ headerShown: false, title: "Orders" }}
            />
            <Stack.Screen
              name="orders/[orderId]"
              options={{ headerShown: false, title: "Orders Details" }}
            />

            {/* 🔐 Protected Routes */}
            <Stack.Screen
              name="account/index"
              options={{ headerShown: false, title: "Account" }}
            />

            <Stack.Screen
              name="account/change-password"
              options={{ headerShown: false, title: "Account" }}
            />
            <Stack.Screen
              name="notification/index"
              options={{ headerShown: false, title: "Notification" }}
            />
            <Stack.Screen
              name="categories/index"
              options={{ headerShown: false, title: "Categories" }}
            />
            <Stack.Screen
              name="categories/[slug]"
              options={{ headerShown: false, title: "Category with products" }}
            />
            <Stack.Screen
              name="support/index"
              options={{ headerShown: false, title: "Support Tickets" }}
            />

            <Stack.Screen
              name="support/newSupportTicket"
              options={{ headerShown: true, title: "Create Support Ticket" }}
            />
          </Stack>
        </View>

        {/* Global Bottom Navigation */}
        <BottomNav />
      </SafeAreaView>
    </Provider>
  );
}
