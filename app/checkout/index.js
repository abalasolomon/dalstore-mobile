import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import { listCart } from "../../redux/actions/cartActions";
import { createOrder } from "../../redux/actions/orderActions";
import { PaystackProvider } from "react-native-paystack-webview";
import Payment from "../../components/Payment";
import { listNotifications } from "../../redux/actions/notificationActions";

export default function CheckoutScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { loading, cart } = useSelector((state) => state.cartList);
  const { userInfo } = useSelector((state) => state.userLogin);

  const items = cart?.items || [];

  // 🛍 Order type: pickup or delivery
  const [orderType, setOrderType] = useState("pickup");

  // 🚚 Shipping details
  
  const [shipping, setShipping] = useState({
    fullName: `${userInfo?.user?.first_name || ""} ${userInfo?.user?.last_name || ""}`,
    address: "",
    city: "sss",
    state: "",
    postalCode: "",
    country: "Nigeria",
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    dispatch(listCart());
  }, [dispatch]);

  // 🧮 Compute total including delivery cost if delivery is selected
  const baseTotal = items.reduce((acc, item) => {
    const price =
      item.product?.promo_price && item.product?.promo_price < item.product?.price
        ? item.product.promo_price
        : item.product.price;
    return acc + price * item.quantity;
  }, 0);

  const deliveryCost =
    orderType === "delivery"
      ? items.reduce((acc, item) => acc + Number((item.product?.delivery_price || 0)) * item.quantity, 0)
      : 0;

  const total = Number(baseTotal) + Number(deliveryCost);
  const isPayDisabled =
  orderType === "delivery" &&
  (!shipping.fullName || !shipping.address || !shipping.city || !shipping.state);

  // ✅ Validate shipping fields
  const validateShipping = () => {
    const errors = {};
    if (!shipping.fullName) errors.fullName = "Full name is required";
    if (!shipping.address) errors.address = "Address is required";
    if (!shipping.city) errors.city = "City is required";
    if (!shipping.state) errors.state = "State is required";
    //if (!shipping.postalCode) errors.postalCode = "Postal code is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOrderAfterPayment = async (method, paymentResponse) => {
    if (orderType === "delivery" && !validateShipping()) {
      Alert.alert("Error", "Please fill in all required shipping fields");
      return;
    }

    const orderData = {
      orderItems: items,
      paymentMethod: method,
      paymentRef: paymentResponse?.reference || paymentResponse?.tx_ref,
      totalPrice: total,
      orderType,
      shippingAddress: orderType === "delivery" ? shipping : null,
    };

    try {
      await dispatch(createOrder(orderData));
      dispatch(listNotifications())
      Alert.alert("Success 🎉", "Your order has been placed successfully!");
      router.replace("/orders");
    } catch (err) {
      Alert.alert("Error", "Failed to place order after payment.");
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#cc5200" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Checkout</Text>

      {/* 🛒 Order Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        {items.map((item) => {
          const price =
            item.product?.promo_price && item.product?.promo_price < item.product?.price
              ? item.product.promo_price
              : item.product.price;
          return (
            <View key={item.id} style={styles.cartItem}>
              <Text style={styles.cartText}>
                {item.product.name} x {item.quantity}
              </Text>
              <Text style={styles.cartPrice}>
                ₦{(price * item.quantity).toLocaleString()}
              </Text>
            </View>
          );
        })}
        {orderType === "delivery" && (
          <View style={styles.deliveryCostRow}>
            <Text style={styles.deliveryLabel}>Delivery Cost:</Text>
            <Text style={styles.deliveryValue}>₦{deliveryCost.toLocaleString()}</Text>
          </View>
        )}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalValue}>₦{total.toLocaleString()}</Text>
        </View>
      </View>

      {/* 🚚 Order Type Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Type</Text>
        <View style={styles.typeRow}>
          {["pickup", "delivery"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeButton,
                orderType === type && styles.typeButtonActive,
              ]}
              onPress={() => setOrderType(type)}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  orderType === type && styles.typeButtonTextActive,
                ]}
              >
                {type === "pickup" ? "Pickup" : "Delivery"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 🏠 Shipping Form (only if delivery) */}
      {orderType === "delivery" && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Details</Text>

          {Object.entries({
            fullName: "Full Name",
            address: "Address",
            city: "City",
            state: "State",
            postalCode: "Postal Code",
            country: "Country",
          }).map(([key, label]) => (
            <View key={key} style={styles.inputGroup}>
              <Text style={styles.label}>{label} </Text>
              <TextInput
                style={[
                  styles.input,
                  formErrors[key] ? styles.inputError : null,
                ]}
                value={shipping[key]}
                onChangeText={(text) =>
                  setShipping({ ...shipping, [key]: text })
                }
                placeholder={`Enter ${label}`}
              />
              {formErrors[key] && (
                <Text style={styles.errorText}>{formErrors[key]}</Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* 💳 Payment */}
      <PaystackProvider
        debug
        publicKey="pk_test_8f8bba41c278c6468f465b207bbe88f7a941f34f"
        currency="NGN"
        activityIndicatorColor="orange"
      >
        <Payment
          email={userInfo?.email || "guest@example.com"}
          name={`${userInfo?.first_name || ""} ${userInfo?.last_name || ""}`}
          amount={total}
          disabled={isPayDisabled}
          onSuccess={handleOrderAfterPayment}
        />
      </PaystackProvider>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  cartText: { fontSize: 16 },
  cartPrice: { fontWeight: "600" },
  deliveryCostRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  deliveryLabel: { fontSize: 16 },
  deliveryValue: { fontWeight: "600", color: "#555" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
    paddingTop: 10,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalValue: { fontSize: 16, fontWeight: "700", color: "#cc5200" },
  typeRow: { flexDirection: "row", justifyContent: "space-between" },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#eee",
    alignItems: "center",
    marginHorizontal: 4,
  },
  typeButtonActive: { backgroundColor: "#000" },
  typeButtonText: { color: "#333", fontWeight: "600" },
  typeButtonTextActive: { color: "#fff" },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fff",
  },
  inputError: { borderColor: "red" },
  errorText: { color: "red", fontSize: 12, marginTop: 4 },
});
