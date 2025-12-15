import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { listCategories } from "../../redux/actions/categoryActions";

export default function CategoriesScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);

  const categoryList = useSelector((state) => state.categoryList || {});
  const { categories, loading: loadingCategories, error: categoryError } = categoryList;

  useEffect(() => {
    dispatch(listCategories());
  }, [dispatch]);

  useEffect(() => {
    if (categories) {
      const lower = search.toLowerCase();
      setFiltered(
        categories.filter((cat) => cat.name.toLowerCase().includes(lower))
      );
    }
  }, [categories, search]);

  const renderCategory = ({ item, index }) => (
    <Animated.View
      entering={FadeInUp.delay(index * 100).springify()}
      style={styles.categoryCardWrapper}
    >
      <TouchableOpacity
        onPress={() => router.push(`/categories/${item.slug}`)}
        activeOpacity={0.8}
        style={styles.categoryCard}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.image || "https://via.placeholder.com/150" }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.categoryName}>{item.name}</Text>
          <Ionicons name="chevron-forward" size={20} color="#007AFF" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>
        <Ionicons name="grid-outline" size={24} color="#007AFF" />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" />
        <TextInput
          placeholder="Search categories..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {/* Content */}
      {loadingCategories ? (
        <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 60 }} />
      ) : categoryError ? (
        <Text style={styles.errorText}>{categoryError}</Text>
      ) : filtered.length === 0 ? (
        <Text style={styles.emptyText}>No categories found</Text>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCategory}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 60 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f8fa",
    padding: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: "#333",
  },
  categoryCardWrapper: {
    width: "50%",
    padding: 6,
  },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    height: 120,
    backgroundColor: "#f0f0f0",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222",
    flex: 1,
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 40,
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    marginTop: 40,
    fontSize: 16,
  },
});
