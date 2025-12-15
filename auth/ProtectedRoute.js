import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { checkAuth } from "../utils/auth";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const verifyAuth = async () => {
      const loggedIn = await checkAuth();
      setIsAuthenticated(loggedIn);
      setIsLoading(false);

      if (!loggedIn) {
        router.replace("/auth/login");
      }
    };
    verifyAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return isAuthenticated ? children : null;
}
