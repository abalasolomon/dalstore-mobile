import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import InputField from "../../components/InputField";
import ButtonPrimary from "../../components/ButtonPrimary";
import AuthHeader from "../../components/AuthHeader";
import { login } from "../../redux/actions/userActions";
import { getNotificationCount, listNotifications } from "../../redux/actions/notificationActions";
import { listCart } from "../../redux/actions/cartActions";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();

  const { userInfo, loading, error } = useSelector((state) => state.userLogin);
  
  const handleLogin = (loginData) => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please fill in both email and password.");
      return;
    }
    const payload = {
      email: email.toLowerCase().trim(),
      password: password.trim(),
    };
    dispatch(login(payload));
  };
  
  useEffect(() => {
    if (userInfo) {
      // Show success message first
      Alert.alert("Success 🎉", "You have logged in successfully!");
      // Delay slightly to allow message to show before redirect
      dispatch(listNotifications());
      dispatch(getNotificationCount());
      setTimeout(() => {
        router.replace("/");
      }, 2000);
    }
  }, [userInfo]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <AuthHeader
            title="Welcome Back 👋"
            subtitle="Login to continue shopping"
          />

          {error && <Text style={styles.error}>{error === "Invalid token" ? " Invalid Username or Password ": error}</Text>}

          <InputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
          />

          <ButtonPrimary
            title={loading ? "Logging in..." : "Login"}
            onPress={handleLogin}
            disabled={loading}
          />

          <TouchableOpacity onPress={() => router.push("/auth/register")}>
            <Text style={styles.link}>
              Don't have an account? <Text style={styles.linkHighlight}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 32,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },
  link: {
    textAlign: "center",
    color: "#333",
    marginTop: 16,
    fontWeight: "500",
  },
  linkHighlight: {
    color: "#cc5200",
    fontWeight: "700",
  },
});
