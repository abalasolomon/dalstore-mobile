import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { getUserProfile } from "../../redux/actions/accountActions";
import { logout } from "../../redux/actions/userActions"; // ✅ Make sure you have this
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AccountScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { userInfo } = useSelector((state) => state.userLogin || {});
  const { profile, loading } = useSelector((state) => state.userProfile || {});

  useEffect(() => {
    if (userInfo) {
      dispatch(getUserProfile());
    }
  }, [dispatch, userInfo]);

  // 🔒 Not logged in
  if (!userInfo) {
    return (
      <View style={styles.loginContainer}>
        <Ionicons name="lock-closed-outline" size={80} color="#aaa" />
        <Text style={styles.loginTitle}>You're not logged in</Text>
        <Text style={styles.loginSubtitle}>
          Please sign in to view your account and orders
        </Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => router.push("/auth/login")}
        >
          <Text style={styles.loginButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ⏳ Loading
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#cc5200" />
        <Text style={{ marginTop: 10 }}>Loading your account...</Text>
      </View>
    );
  }

  // ⚙️ Account links
  const accountLinks = [
    { icon: "person-outline", label: "Profile Information", path: "/account/profile" },
    { icon: "cube-outline", label: "My Orders", path: "/orders" },
    { icon: "cube-outline", label: "Support", path: "/support" },
    // { icon: "settings-outline", label: "Settings", path: "/account/settings" },
    { icon: "lock-closed-outline", label: "Change Password", path: "/account/change-password" },
  ];

  // 🚪 Logout Handler
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes, Logout",
        style: "destructive",
        onPress: async () => {
          await dispatch(logout());
          router.replace("/auth/login");
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* --- Profile Header --- */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          {profile?.avatar ? (
            <Image source={{ uri: profile.avatar }} style={styles.avatar} />
          ) : (
            <Ionicons name="person-circle-outline" size={100} color="#ccc" />
          )}
        </View>
        <Text style={styles.name}>{profile?.name || userInfo?.name}</Text>
        <Text style={styles.email}>{profile?.email || userInfo?.email}</Text>
      </View>

      {/* --- Account Links --- */}
      <View style={styles.linksContainer}>
        <Text style={styles.sectionTitle}>My Account</Text>
        {accountLinks.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.linkItem}
            onPress={() => router.push(item.path)}
          >
            <View style={styles.linkLeft}>
              <Ionicons name={item.icon} size={22} color="#cc5200" />
              <Text style={styles.linkLabel}>{item.label}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color="#ccc" />
          </TouchableOpacity>
        ))}

        {/* --- Logout --- */}
        <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
          <View style={styles.linkLeft}>
            <Ionicons name="log-out-outline" size={22} color="#ff3b30" />
            <Text style={[styles.linkLabel, { color: "#ff3b30" }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f8fa" },
  profileCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 30,
    marginVertical: 10,
    marginHorizontal: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarContainer: { marginBottom: 10 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  name: { fontSize: 20, fontWeight: "700", color: "#111" },
  email: { fontSize: 14, color: "#555", marginTop: 4 },
  linksContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 16,
    paddingVertical: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginLeft: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  linkItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f1f1",
  },
  linkLeft: { flexDirection: "row", alignItems: "center" },
  linkLabel: { marginLeft: 12, fontSize: 15, color: "#111", fontWeight: "500" },
  logoutItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  loginContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  loginTitle: { fontSize: 22, fontWeight: "700", color: "#111", marginTop: 16 },
  loginSubtitle: { fontSize: 15, color: "#666", marginTop: 6, textAlign: "center" },
  loginButton: {
    backgroundColor: "#cc5200",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginTop: 20,
  },
  loginButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
