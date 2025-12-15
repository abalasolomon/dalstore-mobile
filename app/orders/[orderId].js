import React, { useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRoute } from "@react-navigation/native";
import { getUserOrderDetail } from "../../redux/actions/orderActions"; // adjust path if needed

const OrderDetailScreen = () => {
  const route = useRoute();
  const { orderId } = route.params;

  const dispatch = useDispatch();

  const orderDetail = useSelector((state) => state.orderDetail);
  const { loading, error, order } = orderDetail;

  useEffect(() => {
    if (orderId) {
      dispatch(getUserOrderDetail(orderId));
    }
  }, [dispatch, orderId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (!order || !order.id) {
    return (
      <View style={styles.center}>
        <Text>No order found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Order Details</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Order ID:</Text>
        <Text style={styles.value}>{order.id}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Order Date:</Text>
        <Text style={styles.value}>
          {new Date(order.created_at).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Status:</Text>
        <Text style={styles.value}>{order.status}</Text>
      </View>

      {order.items && order.items.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.subTitle}>Items</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.item}>
              <Text style={styles.itemName}>{item.product_name}</Text>
              <Text style={styles.itemDetails}>
                Qty: {item.quantity} × ₦{item.price}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.label}>Total:</Text>
        <Text style={styles.value}>₦{order.total}</Text>
      </View>

      {order.shipping_address && (
        <View style={styles.section}>
          <Text style={styles.subTitle}>Shipping Address</Text>
          <Text style={styles.value}>{order.shipping_address}</Text>
        </View>
      )}
    </ScrollView>
  );
};

export default OrderDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },
  subTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#666",
  },
  value: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
  item: {
    backgroundColor: "#f8f8f8",
    padding: 10,
    borderRadius: 8,
    marginVertical: 4,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
  },
  itemDetails: {
    fontSize: 14,
    color: "#666",
  },
  error: {
    color: "red",
    fontSize: 16,
  },
});
