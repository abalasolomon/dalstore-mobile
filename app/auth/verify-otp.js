import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { verifyEmailOtp, sendEmailOtp } from "../../redux/actions/emailOtpActions";
import { login } from "../../redux/actions/userActions";
import ButtonPrimary from "../../components/ButtonPrimary";

const EmailOtpVerificationScreen = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  // 🔹 OTP states
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [activeInput, setActiveInput] = useState(0);

  // 🔹 UX states
  const [loadingLocal, setLoadingLocal] = useState(false);
  const [errorMsg, setError] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendDisabled, setResendDisabled] = useState(true);
  const [countdown, setCountdown] = useState(30);

  // 🔹 Registration data from AsyncStorage
  const [userRegisterData, setUserRegisterData] = useState(null);

  // 🔹 Success screen
  const [successState, setSuccessState] = useState(false);

  const inputRefs = useRef([]);

  const { loading, success, error } = useSelector(
    (state) => state.emailOtpVerify
  );

  // ✅ Load saved registration data properly
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await AsyncStorage.getItem("registrationData");
        console.log("Loaded registration data:", data);

        if (data) {
          setUserRegisterData(JSON.parse(data));
        } else {
          router.replace("/auth/register");
        }
      } catch (e) {
        console.log("Error reading data", e);
        router.replace("/auth/register");
      }
    };

    loadData();
  }, []);

  // ✅ Success handler
  useEffect(() => {
    if (success) {
      setSuccessState(true);

      const loginData = {
        email: userRegisterData?.email?.trim().toLowerCase(),
        password: userRegisterData?.password?.trim(),
      };

      dispatch(login(loginData));
      dispatch(login(loginData));

      setTimeout(() => {
        AsyncStorage.removeItem("registrationData");
        router.replace("/");
      }, 2000);
    }

    if (error) {
      setError(error);
    }
  }, [success, error]);

  // ✅ Focus first input when screen loads
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // ✅ Countdown timer
  useEffect(() => {
    if (!resendDisabled) return;

    let timer = setTimeout(() => {
      if (countdown > 0) {
        setCountdown((prev) => prev - 1);
      } else {
        setResendDisabled(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, resendDisabled]);

  // ✅ OTP change handler
  const handleChange = (index, value) => {
    if (isNaN(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
    setError("");

    // Move to next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    // Auto submit when all digits are filled
    if (index === 5 && value) {
      handleVerify(updatedOtp);
    }
  };

  const handleKeyPress = (index, key) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // ✅ OTP verification
  const handleVerify = (passedOtp = null) => {
    const otpCode = (passedOtp || otp).join("");

    if (otpCode.length !== 6) {
      Alert.alert("Incomplete OTP", "Please enter all 6 digits.");
      return;
    }

    setLoadingLocal(true);
    dispatch(verifyEmailOtp(otpCode, userRegisterData?.email));
    setLoadingLocal(false);
  };

  // ✅ Resend OTP
  const handleResend = () => {
    setResendDisabled(true);
    setCountdown(60);
    setResendMessage(`OTP resent to ${userRegisterData?.email}`);

    dispatch(sendEmailOtp(userRegisterData?.email, userRegisterData?.first_name));

    setOtp(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();
  };

  // ✅ Show loading while reading AsyncStorage
  if (!userRegisterData) {
    return (
      <View style={styles.loadingCenter}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // ✅ Success Screen
  if (successState) {
    return (
      <View style={styles.centered}>
        <Text style={styles.successTitle}>Verification Successful!</Text>
        <Text style={styles.successText}>Welcome to your account.</Text>
      </View>
    );
  }

  // ✅ Main Screen
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Verify Your Email</Text>

        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to{" "}
          <Text style={styles.email}>{userRegisterData.email}</Text>
        </Text>

        {/* ✅ OTP Inputs */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              value={digit}
              keyboardType="numeric"
              maxLength={1}
              style={[
                styles.otpInput,
                activeInput === index && styles.activeInput,
              ]}
              onChangeText={(value) => handleChange(index, value)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(index, nativeEvent.key)
              }
              ref={(ref) => (inputRefs.current[index] = ref)}
            />
          ))}
        </View>

        {/* ✅ Messages */}
        {!!errorMsg && <Text style={styles.error}>{errorMsg}</Text>}
        {!!resendMessage && <Text style={styles.success}>{resendMessage}</Text>}

        {/* ✅ Verify Button */}
        <ButtonPrimary
          title={loading || loadingLocal ? "Verifying..." : "Verify"}
          onPress={() => handleVerify()}
          disabled={otp.some((d) => d === "") || loading}
        />

        {/* ✅ Resend */}
        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn’t receive the code?</Text>
          <TouchableOpacity onPress={handleResend} disabled={resendDisabled}>
            <Text style={styles.resendButton}>
              Resend {resendDisabled ? `(${countdown}s)` : ""}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.replace("/auth/login")}>
          <Text style={styles.backButton}>← Back to Login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default EmailOtpVerificationScreen;

// ✅ Clean Styles
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
  loadingCenter: { flex: 1, alignItems: "center", justifyContent: "center" },

  card: {
    padding: 24,
    borderRadius: 16,
    backgroundColor: "#fff",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },

  title: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
  subtitle: { textAlign: "center", marginVertical: 10, color: "#555" },
  email: { color: "#cc5200", fontWeight: "600" },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 20,
  },

  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 20,
    marginHorizontal: 2,
  },

  activeInput: { borderColor: "#cc5200" },

  error: { color: "red", textAlign: "center", marginBottom: 10 },
  success: { color: "green", textAlign: "center", marginBottom: 10 },

  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 15,
  },
  resendText: { color: "#777", marginRight: 5 },
  resendButton: { color: "#cc5200", fontWeight: "600" },
  backButton: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
  },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  successTitle: { color: "#28a745", fontSize: 22, fontWeight: "bold" },
  successText: { color: "#555" },
});
