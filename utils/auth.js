import AsyncStorage from "@react-native-async-storage/async-storage";

export const checkAuth = async () => {
  try {
    const userInfo = await AsyncStorage.getItem("userInfo");
    if (!userInfo) return false;
    const parsed = JSON.parse(userInfo);
    return !!parsed.access; // has token
  } catch (error) {
    console.error("Auth check error:", error);
    return false;
  }
};
