import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  listCart,
  removeFromCart,
  increaseCartItem,
  decreaseCartItem,
  clearCart,
} from "../../redux/actions/cartActions";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function CartScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { loading,  cart } = useSelector((state) => state.cartList);
  const [showConfirm, setShowConfirm] = useState(false);
  const [updatingItem, setUpdatingItem] = useState(null);

  useEffect(() => {
    dispatch(listCart());
  }, [dispatch]);

  const items = cart?.items || [];
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = items.reduce((acc, item) => {
    const regularPrice = parseFloat(item.product?.price) || 0;
    const promoPrice = parseFloat(item.product?.promo_price) || 0;
    const quantity = parseInt(item.quantity) || 0;
    const unitPrice =
      promoPrice > 0 && promoPrice < regularPrice ? promoPrice : regularPrice;
    return acc + quantity * unitPrice;
  }, 0);

  const removeFromCartHandler = async (id) => {
    setUpdatingItem(id);
    await dispatch(removeFromCart(id));
    setUpdatingItem(null);
    Alert.alert("Removed", "Item removed from cart");
  };

  const updateQuantityHandler = async (id, newQty) => {
    if (newQty < 1) return;
    setUpdatingItem(id);
    if (newQty > items.find((item) => item.id === id)?.quantity) {
      await dispatch(increaseCartItem(id, newQty));
    } else {
      await dispatch(decreaseCartItem(id, newQty));
    }
    setUpdatingItem(null);
  };

  const clearCartHandler = async () => {
    await dispatch(clearCart());
    dispatch(listCart());
    setShowConfirm(false);
    Alert.alert("Cleared", "Cart cleared successfully");
  };

  const checkoutHandler = () => router.push("/checkout");
  const continueShoppingHandler = () => router.push("/");

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#cc5200" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Shopping Cart</Text>
          <Text style={styles.subtitle}>
            {items.length > 0
              ? `You have ${totalItems} item${totalItems !== 1 ? "s" : ""} in your cart`
              : "Your cart is empty"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.continueBtn}
          onPress={continueShoppingHandler}
        >
          <Ionicons name="arrow-back" size={18} color="#cc5200" />
          <Text style={styles.continueText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>

      {/* {error && <Text style={styles.error}>{error}</Text>} */}

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={continueShoppingHandler}
          >
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {items.map((item) => {
            const regularPrice = parseFloat(item.product?.price) || 0;
            const promoPrice = parseFloat(item.product?.promo_price) || 0;
            const quantity = parseInt(item.quantity) || 0;
            const hasPromo = promoPrice > 0 && promoPrice < regularPrice;
            const unitPrice = hasPromo ? promoPrice : regularPrice;
            const totalPrice = unitPrice * quantity;

            return (
              <View key={item.id} style={styles.cartItem}>
                <Image
                  source={{
                    uri:
                      item.product.images?.[0]?.image ||
                      "https://via.placeholder.com/80",
                  }}
                  style={styles.image}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.product.name}</Text>
                  <Text style={styles.itemCategory}>
                    {item.product.category}
                  </Text>

                  <View style={styles.quantityContainer}>
                    <TouchableOpacity
                      onPress={() =>
                        updateQuantityHandler(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1 || updatingItem === item.id}
                    >
                      <Ionicons name="remove-circle-outline" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        updateQuantityHandler(item.id, item.quantity + 1)
                      }
                      disabled={updatingItem === item.id}
                    >
                      <Ionicons name="add-circle-outline" size={24} color="#333" />
                    </TouchableOpacity>
                  </View>

                  <Text
                    style={[
                      styles.price,
                      hasPromo && { textDecorationLine: "line-through", color: "gray" },
                    ]}
                  >
                    ₦{regularPrice.toLocaleString()}
                  </Text>
                  <Text style={styles.totalPrice}>₦{totalPrice.toLocaleString()}</Text>
                </View>

                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeFromCartHandler(item.id)}
                  disabled={updatingItem === item.id}
                >
                  <Ionicons name="trash-outline" size={22} color="red" />
                </TouchableOpacity>
              </View>
            );
          })}

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text>Items ({totalItems})</Text>
              <Text>₦{subtotal.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text>Delivery</Text>
              <Text style={{ color: "#888" }}>Calculated at checkout</Text>
            </View>
            <View style={styles.summaryRowTotal}>
              <Text style={styles.summaryTotalLabel}>Subtotal</Text>
              <Text style={styles.summaryTotalValue}>₦{subtotal.toLocaleString()}</Text>
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={checkoutHandler}
            >
              <Ionicons name="card-outline" size={18} color="#fff" />
              <Text style={styles.primaryButtonText}>Proceed to Checkout</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={continueShoppingHandler}
            >
              <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowConfirm(true)}
              style={styles.clearCartButton}
            >
              <Ionicons name="trash-outline" size={18} color="red" />
              <Text style={styles.clearCartText}>Clear Cart</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Clear Cart Modal */}
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="trash-outline" size={48} color="gray" />
            <Text style={styles.modalTitle}>Clear Shopping Cart?</Text>
            <Text style={styles.modalMessage}>
              This will remove all {totalItems} item
              {totalItems !== 1 ? "s" : ""} from your cart.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setShowConfirm(false)}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={clearCartHandler}
              >
                <Text style={styles.primaryButtonText}>Clear Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, backgroundColor: "#fff", flexGrow: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: "bold" },
  subtitle: { color: "#666" },
  continueBtn: { flexDirection: "row", alignItems: "center" },
  continueText: { color: "#cc5200", marginLeft: 6, fontWeight: "600" },
  error: { color: "red", textAlign: "center", marginBottom: 10 },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  image: { width: 80, height: 80, borderRadius: 10 },
  itemDetails: { flex: 1, marginLeft: 10 },
  itemName: { fontWeight: "bold", fontSize: 16 },
  itemCategory: { color: "#888", fontSize: 13 },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 5,
  },
  qtyText: { marginHorizontal: 8, fontWeight: "bold" },
  price: { color: "#888", fontSize: 14 },
  totalPrice: { fontWeight: "bold", color: "#cc5200", fontSize: 16 },
  removeButton: { padding: 6 },
  summaryCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    marginTop: 16,
  },
  summaryTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  summaryRowTotal: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  summaryTotalLabel: { fontWeight: "bold" },
  summaryTotalValue: { fontWeight: "bold", color: "#cc5200", fontSize: 18 },
  primaryButton: {
    flexDirection: "row",
    backgroundColor: "#cc5200",
    borderRadius: 10,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  primaryButtonText: { color: "#fff", marginLeft: 8, fontWeight: "600" },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  secondaryButtonText: { color: "#333", fontWeight: "600" },
  clearCartButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  clearCartText: { color: "red", marginLeft: 6, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    width: "85%",
    alignItems: "center",
  },
  modalTitle: { fontWeight: "bold", fontSize: 18, marginVertical: 10 },
  modalMessage: { textAlign: "center", color: "#555", marginBottom: 20 },
  modalButtons: { flexDirection: "row", justifyContent: "space-around", width: "100%" },
  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: { color: "#888", marginVertical: 10, fontSize: 16 },
});
