import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getUserProfile, updateUserProfile } from "../../redux/actions/accountActions";
import { USER_PROFILE_UPDATE_RESET } from "../../redux/constants/accountConstants";
//import { Alert.alert } from "../../common/toastConfig";
import { useNavigation } from "@react-navigation/native";

const UserProfileScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const { profile, loading } = useSelector((state) => state.userProfile);
  const { success: updateSuccess } = useSelector((state) => state.userProfileUpdate);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
  });

  useEffect(() => {
    dispatch(getUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        email: profile.email || "",
        phone_number: profile.phone_number || "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (updateSuccess) {
      Alert.alert("Profile updated successfully");
      setTimeout(() => {
        dispatch({ type: USER_PROFILE_UPDATE_RESET });
        navigation.navigate("Account"); // make sure "Account" is a valid route name
      }, 1500);
    }
  }, [updateSuccess, dispatch, navigation]);

  const submitHandler = () => {
    dispatch(updateUserProfile(formData));
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>My Profile</Text>

      <TextInput
        style={styles.input}
        placeholder="First Name"
        value={formData.first_name}
        onChangeText={(text) => setFormData({ ...formData, first_name: text })}
      />

      <TextInput
        style={styles.input}
        placeholder="Last Name"
        value={formData.last_name}
        onChangeText={(text) => setFormData({ ...formData, last_name: text })}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        keyboardType="phone-pad"
        value={formData.phone_number}
        onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
      />

      <TextInput
        style={[styles.input, styles.disabled]}
        placeholder="Email"
        editable={false}
        value={formData.email}
      />

      <TouchableOpacity style={styles.button} onPress={submitHandler}>
        <Text style={styles.buttonText}>Update Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default UserProfileScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
    color: "#000",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    color: "#000",
  },
  disabled: {
    backgroundColor: "#f2f2f2",
  },
  button: {
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
