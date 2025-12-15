import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import InputField from "../../components/InputField";
import ButtonPrimary from "../../components/ButtonPrimary";
import AuthHeader from "../../components/AuthHeader";
import { register } from "../../redux/actions/userActions";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function RegisterScreen() {
  const [first_name, setFirstName] = useState("");
  const [last_name, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone_number, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const dispatch = useDispatch();
  const router = useRouter();

  const { success, loading, error } = useSelector((state) => state.userRegister || {});

  const handleRegister = () => {
    // 🧩 Validation
    if (!first_name || !last_name || !email || !phone_number || !password || !confirmPassword) {
      Alert.alert("Missing Fields", "Please fill out all fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters long.");
      return;
    }

    // ✅ Dispatch registration
    const formData = { first_name, last_name, email, phone_number, password };
    dispatch(register(formData));
    AsyncStorage.setItem("registrationData", JSON.stringify(formData));

    // Optionally navigate after registration success (if you handle it in Redux)
  };

  useEffect(()=>{
    if(success){
    router.push("/auth/verify-otp");
    }
  },[dispatch,success])

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <AuthHeader title="Create Account" subtitle="Join DalStore today" />

          {error && (
            <View style={styles.errorBox}>
              {typeof error === "string" ? (
                <Text style={styles.error}>{error}</Text>
              ) : (
                Object.entries(error).map(([key, value]) => (
                  <Text key={key} style={styles.error}>
                    {`${key}: ${Array.isArray(value) ? value.join(", ") : value}`}
                  </Text>
                ))
              )}
            </View>
          )}
          <InputField
            label="First Name"
            value={first_name}
            onChangeText={setFirstName}
            autoCapitalize="words"
          />
          <InputField
            label="Last Name"
            value={last_name}
            onChangeText={setLastName}
            autoCapitalize="words"
          />
          <InputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <InputField
            label="Phone Number"
            value={phone_number}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <InputField
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <ButtonPrimary
            title={loading ? "Registering..." : "Register"}
            onPress={handleRegister}
            disabled={loading}
          />

          <TouchableOpacity onPress={() => router.push("/auth/login")}>
            <Text style={styles.link}>Already have an account? Login</Text>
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
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: 24,
  },
  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },
  link: {
    textAlign: "center",
    color: "#cc5200",
    marginTop: 16,
    fontWeight: "600",
  },
});
