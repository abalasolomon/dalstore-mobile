import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getUserOrders } from "../../redux/actions/orderActions"; // same as getUserOrders
import { useRouter } from "expo-router";

export default function OrdersScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { loading, error, orders } = useSelector((state) => state.userOrders || {});

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    dispatch(getUserOrders());
  }, [dispatch]);

  // Helper functions
  const formatCurrency = (amount) =>
    `₦${parseFloat(amount || 0).toLocaleString()}`;

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "#28a745";
      case "processing":
        return "#007bff";
      case "pending":
        return "#ffc107";
      case "cancelled":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const filteredOrders =
    orders
      ?.filter((order) => {
        const matchesSearch =
          order.id?.toString().includes(searchTerm) ||
          order.total?.toString().includes(searchTerm);
        const matchesStatus =
          statusFilter === "all" || order.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      ?.sort((a, b) => {
        switch (sortBy) {
          case "newest":
            return new Date(b.created_at) - new Date(a.created_at);
          case "oldest":
            return new Date(a.created_at) - new Date(b.created_at);
          case "amount_high":
            return parseFloat(b.total) - parseFloat(a.total);
          case "amount_low":
            return parseFloat(a.total) - parseFloat(b.total);
          default:
            return 0;
        }
      }) || [];

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/orders/${item.id}`)}
    >
      <View style={styles.rowBetween}>
        <Text style={styles.orderId}>Order #{item.id}</Text>
        <Text style={[styles.statusBadge, { color: getStatusColor(item.status) }]}>
          {item.status?.toUpperCase()}
        </Text>
      </View>

      <Text style={styles.date}>{formatDate(item.created_at)}</Text>

      <View style={styles.rowBetween}>
        <Text style={styles.totalLabel}>Total:</Text>
        <Text style={styles.totalValue}>{formatCurrency(item.total)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>My Orders</Text>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <TextInput
          style={styles.input}
          placeholder="Search by ID or amount..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />

        <View style={styles.rowBetween}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "all" && styles.activeFilter,
            ]}
            onPress={() => setStatusFilter("all")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "all" && styles.activeFilterText,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "pending" && styles.activeFilter,
            ]}
            onPress={() => setStatusFilter("pending")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "pending" && styles.activeFilterText,
              ]}
            >
              Pending
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "completed" && styles.activeFilter,
            ]}
            onPress={() => setStatusFilter("completed")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "completed" && styles.activeFilterText,
              ]}
            >
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {filteredOrders.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No orders found</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 15,
  },
  filterContainer: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#cc5200",
    marginHorizontal: 4,
  },
  activeFilter: {
    backgroundColor: "#cc5200",
  },
  filterText: {
    color: "#cc5200",
  },
  activeFilterText: {
    color: "#fff",
  },
  card: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  orderId: {
    fontWeight: "600",
    fontSize: 16,
  },
  statusBadge: {
    fontWeight: "bold",
  },
  date: {
    fontSize: 12,
    color: "#888",
    marginVertical: 5,
  },
  totalLabel: {
    color: "#555",
  },
  totalValue: {
    fontWeight: "700",
    fontSize: 16,
    color: "#cc5200",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
  },
  emptyBox: {
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    color: "#888",
    fontSize: 16,
  },
});
