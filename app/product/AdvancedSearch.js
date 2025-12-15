import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  Dimensions,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import axios from "axios";
import { API_URL } from "../../config/apiConfig";
import ProductCard from "../../components/ProductCard";
import { useRouter } from "expo-router";
const { width } = Dimensions.get("window");

const AdvancedSearch = () => {
  const router = useRouter();
  // Filters state
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [showFilters, setShowFilters] = useState(false);

  // Available options
  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableColors, setAvailableColors] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState("");

  // Products
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Animation
  const [filterAnim] = useState(new Animated.Value(0));

  // Ordering options
  const orderingOptions = [
    { label: "Newest First", value: "-created_at" },
    { label: "Oldest First", value: "created_at" },
    { label: "Price: Low to High", value: "price" },
    { label: "Price: High to Low", value: "-price" },
    { label: "Name: A-Z", value: "name" },
    { label: "Name: Z-A", value: "-name" },
  ];

  // Color options with actual colors
  const colorOptions = [
    { label: "Red", value: "red", color: "#FF0000" },
    { label: "Blue", value: "blue", color: "#0000FF" },
    { label: "Green", value: "green", color: "#00FF00" },
    { label: "Black", value: "black", color: "#000000" },
    { label: "White", value: "white", color: "#FFFFFF" },
    { label: "Yellow", value: "yellow", color: "#FFFF00" },
    { label: "Purple", value: "purple", color: "#800080" },
    { label: "Pink", value: "pink", color: "#FFC0CB" },
    { label: "Orange", value: "orange", color: "#FFA500" },
    { label: "Gray", value: "gray", color: "#808080" },
  ];

  // Size options
  const sizeOptions = [
    "XS", "S", "M", "L", "XL", "XXL", "XXXL",
    "28", "30", "32", "34", "36", "38", "40",
    "42", "44", "46", "48", "50"
  ];

  // Quick Filter Button Component
  const QuickFilterButton = ({ icon, label, isActive, onPress, showBadge = false }) => (
    <TouchableOpacity 
      style={[
        styles.quickFilterBtn,
        isActive && styles.quickFilterBtnActive
      ]}
      onPress={onPress}
    >
      <Ionicons 
        name={icon} 
        size={16} 
        color={isActive ? "#FF6B00" : "#666"} 
      />
      <Text style={[
        styles.quickFilterLabel,
        isActive && styles.quickFilterLabelActive
      ]}>
        {label}
      </Text>
      {showBadge && <View style={styles.filterBadge} />}
    </TouchableOpacity>
  );

  // Filter Chip Component
  const FilterChip = ({ label, value, isSelected, onPress }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        isSelected && styles.filterChipSelected
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.filterChipText,
        isSelected && styles.filterChipTextSelected
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Fetch available filter options
  const fetchFilterOptions = useCallback(async () => {
    try {
      // Fetch categories
      const categoriesResponse = await axios.get(`${API_URL}/api/categories/`);
      setAvailableCategories(categoriesResponse.data.results || []);

      // Fetch price range
      const priceResponse = await axios.get(`${API_URL}/api/price-range/`);
      setPriceRange(priceResponse.data);

    } catch (err) {
      console.log("Error fetching filter options:", err);
    }
  }, []);

  // Fetch Products - Only when user has interacted
  const fetchProducts = useCallback(
    async (isNewSearch = false) => {
      const currentPage = isNewSearch ? 1 : page;
      setLoading(true);
      setError("");
      setHasSearched(true);

      try {
        const params = {
          ordering,
          page: currentPage,
        };

        // Only add search parameters if they exist
        if (keyword) params.search = keyword;
        if (category) params["category__id"] = category;
        if (minPrice) params["price__gte"] = minPrice;
        if (maxPrice) params["price__lte"] = maxPrice;
        if (color) params["variants__color"] = color;
        if (size) params["variants__size"] = size;

        const { data } = await axios.get(`${API_URL}/api/products/`, { params });

        if (isNewSearch) {
          setProducts(data.results || []);
          setPage(1);
        } else {
          setProducts((prev) => [...prev, ...(data.results || [])]);
        }

        setHasMore(!!data.next);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load products");
      } finally {
        setLoading(false);
      }
    },
    [keyword, category, minPrice, maxPrice, color, size, ordering, page]
  );

  // Fetch only when user interacts (typing or applying filters)
  useEffect(() => {
    const hasUserInteracted = keyword || category || minPrice || maxPrice || color || size;
    
    if (hasUserInteracted) {
      const handler = setTimeout(() => {
        fetchProducts(true);
      }, 500);

      return () => clearTimeout(handler);
    }
  }, [keyword, category, minPrice, maxPrice, color, size, ordering]);

  // Fetch filter options on mount (lightweight)
  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // Toggle Filters Animation
  const toggleFilters = () => {
    const toValue = showFilters ? 0 : 1;
    Animated.timing(filterAnim, {
      toValue,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
    setShowFilters(!showFilters);
  };

  // Load More
  const loadMore = () => {
    if (hasMore && !loading && hasSearched) {
      setPage((prev) => prev + 1);
      fetchProducts(false);
    }
  };

  const handleProductPress = (product) => {
    navigation.navigate("ProductDetail", { slug: product.slug });
  };

  const handleResetFilters = () => {
    setKeyword("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setColor("");
    setSize("");
    setOrdering("-created_at");
    setHasSearched(false);
    setProducts([]);
  };

  const openModal = (type) => {
    setModalType(type);
    setModalVisible(true);
  };

  const getSelectedCategoryName = () => {
    const selected = availableCategories.find(cat => cat.id.toString() === category);
    return selected ? selected.name : "All Categories";
  };

  const handleSearchSubmit = () => {
    if (keyword.trim()) {
      fetchProducts(true);
    }
  };

  const renderModalContent = () => {
    switch (modalType) {
      case "category":
        return (
          <FlatList
            data={availableCategories}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  category === item.id.toString() && styles.modalItemSelected
                ]}
                onPress={() => {
                  setCategory(item.id.toString());
                  setModalVisible(false);
                }}
              >
                <Text style={[
                  styles.modalText,
                  category === item.id.toString() && styles.modalTextSelected
                ]}>
                  {item.name}
                </Text>
                {category === item.id.toString() && (
                  <Ionicons name="checkmark" size={20} color="#FF6B00" />
                )}
              </TouchableOpacity>
            )}
          />
        );

      case "color":
        return (
          <View style={styles.colorGrid}>
            {colorOptions.map((colorOption) => (
              <TouchableOpacity
                key={colorOption.value}
                style={[
                  styles.colorItem,
                  { backgroundColor: colorOption.color },
                  color === colorOption.value && styles.colorItemSelected
                ]}
                onPress={() => {
                  setColor(color === colorOption.value ? "" : colorOption.value);
                  setModalVisible(false);
                }}
              >
                {color === colorOption.value && (
                  <Ionicons name="checkmark" size={16} color="#FFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );

      case "size":
        return (
          <View style={styles.sizeGrid}>
            {sizeOptions.map((sizeOption) => (
              <TouchableOpacity
                key={sizeOption}
                style={[
                  styles.sizeItem,
                  size === sizeOption && styles.sizeItemSelected
                ]}
                onPress={() => {
                  setSize(size === sizeOption ? "" : sizeOption);
                  setModalVisible(false);
                }}
              >
                <Text style={[
                  styles.sizeText,
                  size === sizeOption && styles.sizeTextSelected
                ]}>
                  {sizeOption}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        );

      default:
        return null;
    }
  };

  const hasActiveFilters =
    keyword || category || minPrice || maxPrice || color || size || ordering !== "-created_at";

  const getResultsText = () => {
    if (!hasSearched) {
      return "Search for products";
    }
    if (keyword) {
      return `${products.length} product${products.length !== 1 ? 's' : ''} found for "${keyword}"`;
    } else if (hasActiveFilters) {
      return `${products.length} product${products.length !== 1 ? 's' : ''} found`;
    } else {
      return `${products.length} product${products.length !== 1 ? 's' : ''} available`;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() =>  router.back(2)}
        >
          <Ionicons name="arrow-back" size={20} color="#333" />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={16} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            value={keyword}
            onChangeText={setKeyword}
            placeholderTextColor="#999"
            returnKeyType="search"
            onSubmitEditing={handleSearchSubmit}
          />
          {keyword.length > 0 && (
            <TouchableOpacity onPress={() => setKeyword("")}>
              <Ionicons name="close-circle" size={16} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        {hasActiveFilters && (
          <TouchableOpacity onPress={handleResetFilters}>
            <Ionicons name="refresh" size={20} color="#FF6B00" />
          </TouchableOpacity>
        )}
      </View>

      {/* Compact Filter Bar */}
      <View style={styles.filterBar}>
        <QuickFilterButton
          icon="options-outline"
          label="Filters"
          isActive={hasActiveFilters}
          onPress={toggleFilters}
          showBadge={hasActiveFilters}
        />
        
        <QuickFilterButton
          icon="swap-vertical-outline"
          label="Sort"
          isActive={ordering !== "-created_at"}
          onPress={() => openModal("sort")}
        />
        
        <QuickFilterButton
          icon="pricetag-outline"
          label="Price"
          isActive={!!minPrice || !!maxPrice}
          onPress={() => openModal("price")}
        />

        <QuickFilterButton
          icon="list-outline"
          label="Category"
          isActive={!!category}
          onPress={() => openModal("category")}
        />
      </View>

      {/* Active Filters Chips */}
      {hasActiveFilters && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.chipsContainer}
        >
          {category && (
            <FilterChip
              label={`Category: ${getSelectedCategoryName()}`}
              isSelected={true}
              onPress={() => setCategory("")}
            />
          )}
          {color && (
            <FilterChip
              label={`Color: ${colorOptions.find(c => c.value === color)?.label}`}
              isSelected={true}
              onPress={() => setColor("")}
            />
          )}
          {size && (
            <FilterChip
              label={`Size: ${size}`}
              isSelected={true}
              onPress={() => setSize("")}
            />
          )}
          {(minPrice || maxPrice) && (
            <FilterChip
              label={`Price: ₦${minPrice || "0"}-₦${maxPrice || ""}`}
              isSelected={true}
              onPress={() => {
                setMinPrice("");
                setMaxPrice("");
              }}
            />
          )}
          {ordering !== "-created_at" && (
            <FilterChip
              label={`Sort: ${orderingOptions.find(o => o.value === ordering)?.label}`}
              isSelected={true}
              onPress={() => setOrdering("-created_at")}
            />
          )}
        </ScrollView>
      )}

      {/* Results Count */}
      <View style={styles.resultsInfo}>
        <Text style={styles.resultsCount}>
          {getResultsText()}
        </Text>
        {hasSearched && (
          <TouchableOpacity 
            style={styles.viewToggle}
            onPress={toggleFilters}
          >
            <Ionicons name="filter" size={16} color="#FF6B00" />
            <Text style={styles.viewToggleText}>Filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content Area */}
      {!hasSearched ? (
        <View style={styles.initialContainer}>
          <Ionicons name="search-outline" size={80} color="#DDD" />
          <Text style={styles.initialTitle}>Find Your Perfect Product</Text>
          <Text style={styles.initialSubtext}>
            Search by name, category, or use filters to discover amazing products
          </Text>
          <View style={styles.initialTips}>
            <View style={styles.tipItem}>
              <Ionicons name="search" size={20} color="#FF6B00" />
              <Text style={styles.tipText}>Type in the search bar to find products</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="options" size={20} color="#FF6B00" />
              <Text style={styles.tipText}>Use filters to narrow down results</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="pricetag" size={20} color="#FF6B00" />
              <Text style={styles.tipText}>Set price range for budget shopping</Text>
            </View>
          </View>
        </View>
      ) : loading && page === 1 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B00" />
          <Text style={styles.loadingText}>
            {keyword ? `Searching for "${keyword}"...` : "Loading products..."}
          </Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={50} color="#FF6B00" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => fetchProducts(true)}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={80} color="#DDD" />
          <Text style={styles.emptyText}>No products found</Text>
          <Text style={styles.emptySubtext}>
            {keyword 
              ? `No results for "${keyword}". Try different keywords or filters.`
              : "No products match your current filters."
            }
          </Text>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetFilters}>
            <Text style={styles.resetButtonText}>Reset All Filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.productsContainer}>
          <FlatList
            data={products}
            numColumns={2}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.productCardWrapper}>
                <TouchableOpacity onPress={() => handleProductPress(item)}>
                  <ProductCard product={item} />
                </TouchableOpacity>
              </View>
            )}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              hasMore ? (
                <View style={styles.loadMoreContainer}>
                  <ActivityIndicator size="small" color="#FF6B00" />
                  <Text style={styles.loadMoreText}>Loading more products...</Text>
                </View>
              ) : products.length > 0 ? (
                <View style={styles.endContainer}>
                  <Text style={styles.endText}>🎉 All products loaded</Text>
                </View>
              ) : null
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {/* Sort Modal */}
      <Modal
        visible={modalVisible && modalType === "sort"}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Sort By</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={orderingOptions}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  ordering === item.value && styles.modalItemSelected
                ]}
                onPress={() => {
                  setOrdering(item.value);
                  setModalVisible(false);
                }}
              >
                <Text style={[
                  styles.modalText,
                  ordering === item.value && styles.modalTextSelected
                ]}>
                  {item.label}
                </Text>
                {ordering === item.value && (
                  <Ionicons name="checkmark" size={20} color="#FF6B00" />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Price Filter Modal */}
      <Modal
        visible={modalVisible && modalType === "price"}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Price Range</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <View style={styles.priceInputs}>
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Min Price (₦)</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0"
                value={minPrice}
                onChangeText={setMinPrice}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.priceInputContainer}>
              <Text style={styles.priceLabel}>Max Price (₦)</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="100000"
                value={maxPrice}
                onChangeText={setMaxPrice}
                keyboardType="numeric"
              />
            </View>
          </View>
          <TouchableOpacity 
            style={styles.applyButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Category Modal */}
      <Modal
        visible={modalVisible && modalType === "category"}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          {renderModalContent()}
        </View>
      </Modal>

      {/* Color Modal */}
      <Modal
        visible={modalVisible && modalType === "color"}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Color</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          {renderModalContent()}
        </View>
      </Modal>

      {/* Size Modal */}
      <Modal
        visible={modalVisible && modalType === "size"}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Size</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          {renderModalContent()}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
    gap: 8,
  },
  backButton: {
    padding: 4,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    gap: 12,
  },
  quickFilterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    gap: 4,
  },
  quickFilterBtnActive: {
    backgroundColor: "#FFF0E6",
    borderColor: "#FF6B00",
  },
  quickFilterLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  quickFilterLabelActive: {
    color: "#FF6B00",
  },
  filterBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF6B00",
  },
  chipsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    marginRight: 2,
  },
  filterChipSelected: {
    backgroundColor: "#FFF0E6",
    borderColor: "#FF6B00",
  },
  filterChipText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  filterChipTextSelected: {
    color: "#FF6B00",
  },
  resultsInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  viewToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewToggleText: {
    fontSize: 12,
    color: "#FF6B00",
    fontWeight: "500",
  },
  initialContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  initialTitle: {
    fontSize: 24,
    color: "#333",
    marginTop: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  initialSubtext: {
    fontSize: 16,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
    lineHeight: 22,
  },
  initialTips: {
    marginTop: 32,
    width: "100%",
    gap: 16,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    backgroundColor: "#FFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  tipText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  productsContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  productCardWrapper: {
    width: "50%",
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#666",
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    color: "#666",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#FF6B00",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: "#333",
    marginTop: 12,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
    marginBottom: 20,
  },
  resetButton: {
    backgroundColor: "#FF6B00",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resetButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  loadMoreContainer: {
    padding: 20,
    alignItems: "center",
  },
  loadMoreText: {
    marginTop: 8,
    color: "#666",
    fontSize: 14,
  },
  endContainer: {
    padding: 20,
    alignItems: "center",
  },
  endText: {
    color: "#666",
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#FFF",
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  modalItemSelected: {
    backgroundColor: "#FFF0E6",
  },
  modalText: {
    fontSize: 14,
    color: "#333",
  },
  modalTextSelected: {
    color: "#FF6B00",
    fontWeight: "600",
  },
  priceInputs: {
    padding: 16,
    gap: 16,
  },
  priceInputContainer: {
    gap: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  priceInput: {
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  applyButton: {
    backgroundColor: "#FF6B00",
    margin: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
  },
  colorItem: {
    width: 50,
    height: 50,
    borderRadius: 25,
    margin: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorItemSelected: {
    borderColor: "#FF6B00",
  },
  sizeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
  },
  sizeItem: {
    width: 60,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
    margin: 6,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  sizeItemSelected: {
    backgroundColor: "#FF6B00",
    borderColor: "#FF6B00",
  },
  sizeText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  sizeTextSelected: {
    color: "#FFF",
  },
});

export default AdvancedSearch;