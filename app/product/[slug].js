import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Alert,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { getProductDetails } from "../../redux/actions/productActions";
import { addToCart, listCart } from "../../redux/actions/cartActions";
import {
  listProductReviews,
  createProductReview,
} from "../../redux/actions/reviewActions";
import { Ionicons } from "@expo/vector-icons";
import ProductCard from "../../components/ProductCard";

const { width } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams();
  const dispatch = useDispatch();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const productDetails = useSelector((state) => state.productDetails || {});
  const { product, loading, error } = productDetails;

  // Related products if your redux provides it
  const relatedProducts = useSelector((state) => state.relatedProducts || {});
  const { products: related = [] } = relatedProducts;

  useEffect(() => {
    if (slug) {
      dispatch(getProductDetails(slug));
    }
  }, [dispatch, slug]);

  const handleAddToCart = () => {
    if (!product?.id) return;

    if (product.stock === 0) {
      Alert.alert("Out of Stock", "This product is currently out of stock.");
      return;
    }

    dispatch(addToCart(product.id, 1));
    dispatch(listCart());
    Alert.alert("Success", `${product.name} added to cart`);
  };

  const handleImageScroll = (event) => {
    const contentOffset = event.nativeEvent.contentOffset;
    const index = Math.round(contentOffset.x / width);
    setCurrentImageIndex(index);
  };

  // Safe image array from API response
  const productImages = product?.images?.map((img) => img.image) || [];

  // Calculate discount percentage
  const discountPercentage =
    product?.promo_price && product?.price
      ? Math.round(
          ((parseFloat(product.price) - parseFloat(product.promo_price)) /
            parseFloat(product.price)) *
            100
        )
      : 0;

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#FF3B30" />
          <Text style={styles.errorText}>Error loading product</Text>
          <Text style={styles.errorSubText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => dispatch(getProductDetails(slug))}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="search-outline" size={48} color="#999" />
          <Text style={styles.errorText}>Product not found</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.retryText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
   <FlatList
  data={[{}]}
  keyExtractor={() => "product-detail"}
  renderItem={() => (
    <>
       {/* Header with Back Button */}
       <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.wishlistButton}>
            <Ionicons
              name={product.is_favorited ? "heart" : "heart-outline"}
              size={24}
              color={product.is_favorited ? "#FF3B30" : "#000"}
            />
          </TouchableOpacity> */}
        </View>

        {/* Product Images */}
        {productImages.length > 0 ? (
          <View>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleImageScroll}
              scrollEventThrottle={16}
            >
              {productImages.map((img, index) => (
                <Image
                  key={index}
                  source={{ uri: img }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>

            {/* Image Indicators */}
            {productImages.length > 1 && (
              <View style={styles.imageIndicators}>
                {productImages.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.imageIndicator,
                      index === currentImageIndex && styles.imageIndicatorActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.noImageContainer}>
            <Ionicons name="image-outline" size={64} color="#ccc" />
            <Text style={styles.noImageText}>No Image Available</Text>
          </View>
        )}

        {/* Product Info */}
        <View style={styles.infoContainer}>
          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tagsContainer}
            >
              {product.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </ScrollView>
          )}

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.categoryText}>
            {product.category || "Uncategorized"}
          </Text>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name="star"
                  size={16}
                  color={
                    star <= Math.floor(parseFloat(product.average_rating))
                      ? "#FFD700"
                      : "#ddd"
                  }
                />
              ))}
            </View>
            <Text style={styles.ratingText}>
              {parseFloat(product.average_rating).toFixed(1)} (
              {product.total_reviews} reviews)
            </Text>
          </View>

          {/* Pricing */}
          <View style={styles.pricingContainer}>
            {product.promo_price && parseFloat(product.promo_price) > 0 ? (
              <>
                <View style={styles.priceRow}>
                  <Text style={styles.currentPrice}>
                    ₦{parseFloat(product.promo_price).toLocaleString()}
                  </Text>
                  {discountPercentage > 0 && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>
                        {discountPercentage}% OFF
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.originalPrice}>
                  ₦{parseFloat(product.price).toLocaleString()}
                </Text>
              </>
            ) : (
              <Text style={styles.currentPrice}>
                ₦{parseFloat(product.price).toLocaleString()}
              </Text>
            )}
          </View>

          {/* Stock */}
          <View style={styles.stockContainer}>
            <Ionicons
              name={product.stock > 0 ? "checkmark-circle" : "close-circle"}
              size={16}
              color={product.stock > 0 ? "#4CAF50" : "#FF3B30"}
            />
            <Text
              style={[
                styles.stockText,
                { color: product.stock > 0 ? "#4CAF50" : "#FF3B30" },
              ]}
            >
              {product.stock > 0
                ? `In Stock (${product.stock} available)`
                : "Out of Stock"}
            </Text>
          </View>

          {/* Description */}
          {product.description ? (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          ) : (
            <View style={styles.noDescriptionContainer}>
              <Text style={styles.noDescriptionText}>
                No description available
              </Text>
            </View>
          )}

          {/* Delivery */}
          {parseFloat(product.delivery_price) > 0 ? (
            <View style={styles.deliveryInfo}>
              <Ionicons name="car-outline" size={18} color="#666" />
              <Text style={styles.deliveryText}>
                Delivery: ₦{parseFloat(product.delivery_price).toLocaleString()}
              </Text>
            </View>
          ) : (
            <View style={styles.deliveryInfo}>
              <Ionicons name="car-outline" size={18} color="#4CAF50" />
              <Text style={[styles.deliveryText, { color: "#4CAF50" }]}>
                Free Delivery
              </Text>
            </View>
          )}

          {/* Add to Cart */}
          <TouchableOpacity
            style={[
              styles.addToCartButton,
              product.stock === 0 && styles.disabledButton,
            ]}
            onPress={handleAddToCart}
            disabled={product.stock === 0}
          >
            <Ionicons
              name={product.stock > 0 ? "cart-outline" : "close-circle"}
              size={20}
              color="#fff"
            />
            <Text style={styles.addToCartText}>
              {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ---------------------- REVIEWS SECTION (INLINED) ---------------------- */}
        <ReviewsSection slug={slug} product={product} />
        {/* ---------------------- END REVIEWS ---------------------- */}

        {/* Related Products */}
        {related.length > 0 && (
          <View style={styles.relatedSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>You May Also Like</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedScrollContent}
            >
              {related.map((item) => (
                <View key={item.id} style={styles.relatedCard}>
                  <ProductCard product={item} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
    </>
  )}
  showsVerticalScrollIndicator={false}
  ListFooterComponentStyle={{ paddingBottom: 40 }}
/>

      {/* <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
       
      </ScrollView> */}
    </SafeAreaView>
  );
}

/* ========================== ReviewsSection Component ========================== */

function Stars({ rating = 0, size = 14 }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= full) {
      stars.push(
        <Ionicons key={i} name="star" size={size} color="#FFD700" />
      );
    } else if (i === full + 1 && half) {
      stars.push(
        <Ionicons key={i} name="star-half" size={size} color="#FFD700" />
      );
    } else {
      stars.push(
        <Ionicons key={i} name="star-outline" size={size} color="#DDD" />
      );
    }
  }
  return <View style={{ flexDirection: "row" }}>{stars}</View>;
}

function ReviewsSection({ slug, product }) {
  const dispatch = useDispatch();
  const reviewsState = useSelector((s) => s.productReviews || {});
  const { reviews = [], loading: loadingReviews } = reviewsState;

  const createState = useSelector((s) => s.createReview || {});
  const { success: createSuccess, loading: creating, error: createError } =
    createState;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (slug) dispatch(listProductReviews(slug));
  }, [dispatch, slug, createSuccess]);

  useEffect(() => {
    if (createSuccess) {
      Alert.alert("Thanks!", "Your review has been posted.");
      setRating(0);
      setComment("");
      // listProductReviews will re-run due to createSuccess in deps above
    }
    if (createError) {
      const message =
        typeof createError === "string" ? createError : JSON.stringify(createError);
      Alert.alert("Error", message);
    }
  }, [createSuccess, createError]);

  const submitReview = () => {
    if (!rating) return Alert.alert("Validation", "Please select a rating.");
    if (!comment.trim()) return Alert.alert("Validation", "Please write a comment.");
    dispatch(createProductReview(slug, { rating, comment: comment.trim() }));
  };

  const renderReview = ({ item }) => {
    const date = item.created_at ? new Date(item.created_at).toLocaleDateString() : "";
    const initial = item.user?.charAt(0)?.toUpperCase() || "?";
    return (
      <View style={reviewStyles.reviewItem}>
        <View style={reviewStyles.reviewHeader}>
          <View style={reviewStyles.avatar}>
            <Text style={reviewStyles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <View style={reviewStyles.reviewTitleRow}>
              <Text style={reviewStyles.reviewerName}>{item.user || "User"}</Text>
              <Text style={reviewStyles.reviewDate}>{date}</Text>
            </View>
            <Stars rating={item.rating} size={14} />
          </View>
        </View>
        <Text style={reviewStyles.reviewComment}>{item.comment}</Text>
      </View>
    );
  };

  const avgRating =
    product?.average_rating !== undefined ? parseFloat(product.average_rating).toFixed(1) : "0.0";
  const totalReviews = product?.total_reviews || reviews.length || 0;

  return (
    <View style={reviewStyles.container}>
      {/* Summary */}
      <View style={reviewStyles.summary}>
        <View style={reviewStyles.avgBox}>
          <Text style={reviewStyles.avgRating}>{avgRating}</Text>
          <Text style={reviewStyles.outOfFive}>/5</Text>
        </View>

        <View style={{ marginLeft: 12, flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Stars rating={parseFloat(avgRating)} size={16} />
            <Text style={reviewStyles.totalReviewsText}>
              {` ${totalReviews} review${totalReviews !== 1 ? "s" : ""}`}
            </Text>
          </View>
          <Text style={reviewStyles.writeHint}>
            {totalReviews > 0 ? "Read what customers are saying" : "Be the first to leave a review"}
          </Text>
        </View>
      </View>

      {/* Reviews List */}
      <View style={{ marginTop: 12 }}>
        <FlatList
          data={reviews}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderReview}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={() =>
            !loadingReviews && (
              <View style={reviewStyles.emptyBox}>
                <Text style={reviewStyles.emptyText}>No reviews yet. Be the first!</Text>
              </View>
            )
          }
        />
      </View>

      {/* Write a review (only if user purchased) */}
      {product?.has_purchased && (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ marginTop: 18 }}
        >
          <View style={reviewStyles.writeCard}>
            <Text style={reviewStyles.writeTitle}>Write a Review</Text>

            <View style={reviewStyles.ratingSelector}>
              {[1, 2, 3, 4, 5].map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRating(r)}
                  style={[
                    reviewStyles.ratingDot,
                    rating >= r && reviewStyles.ratingDotActive,
                  ]}
                  accessible
                  accessibilityLabel={`${r} star`}
                >
                  <Ionicons
                    name={rating >= r ? "star" : "star-outline"}
                    size={20}
                    color={rating >= r ? "#FFD700" : "#666"}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Share your thoughts..."
              multiline
              numberOfLines={4}
              style={reviewStyles.commentInput}
            />

            <TouchableOpacity
              style={[reviewStyles.submitBtn, creating && { opacity: 0.6 }]}
              onPress={submitReview}
              disabled={creating}
            >
              <Text style={reviewStyles.submitBtnText}>
                {creating ? "Submitting..." : "Submit Review"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

/* ========================== Styles ========================== */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backButton: {
    padding: 8,
  },
  wishlistButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#555",
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginTop: 12,
    textAlign: "center",
  },
  errorSubText: {
    color: "#666",
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#007AFF",
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  noImageContainer: {
    width: width,
    height: width * 0.8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
  },
  noImageText: {
    marginTop: 8,
    color: "#888",
    fontSize: 16,
  },
  productImage: {
    width: width,
    height: width * 0.8,
    backgroundColor: "#f4f4f4",
  },
  imageIndicators: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 16,
    width: "100%",
  },
  imageIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.5)",
    marginHorizontal: 4,
  },
  imageIndicatorActive: {
    backgroundColor: "#007AFF",
    width: 20,
  },
  infoContainer: {
    padding: 20,
  },
  tagsContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  tag: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  tagText: {
    color: "#1976D2",
    fontSize: 12,
    fontWeight: "500",
  },
  productName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
    lineHeight: 28,
  },
  categoryText: {
    color: "#666",
    fontSize: 16,
    marginBottom: 16,
    fontWeight: "500",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  ratingStars: {
    flexDirection: "row",
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  pricingContainer: {
    marginBottom: 16,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  currentPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#cc5200",
    marginRight: 12,
  },
  originalPrice: {
    fontSize: 18,
    color: "#999",
    textDecorationLine: "line-through",
    fontWeight: "500",
  },
  discountBadge: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  stockContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  stockText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  descriptionContainer: {
    marginBottom: 20,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: "#555",
    lineHeight: 24,
  },
  noDescriptionContainer: {
    padding: 16,
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    marginBottom: 20,
  },
  noDescriptionText: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
    fontStyle: "italic",
  },
  deliveryInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  deliveryText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  addToCartButton: {
    flexDirection: "row",
    backgroundColor: "#cc5200",
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  addToCartText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 16,
  },
  relatedSection: {
    marginTop: 30,
    paddingBottom: 30,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
  },
  seeAllText: {
    color: "#007AFF",
    fontWeight: "600",
    fontSize: 16,
  },
  relatedScrollContent: {
    paddingHorizontal: 10,
  },
  relatedCard: {
    width: width * 0.6,
    marginHorizontal: 10,
  },
});

/* ========================== Review styles ========================== */

const reviewStyles = StyleSheet.create({
  container: { marginTop: 20, paddingHorizontal: 20 },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f6f8fb",
  },
  avgBox: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  avgRating: { fontSize: 20, fontWeight: "700", color: "#111" },
  outOfFive: { fontSize: 12, color: "#666" },
  totalReviewsText: { marginLeft: 8, color: "#666", fontWeight: "600" },
  writeHint: { color: "#777", marginTop: 6 },

  reviewItem: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  reviewHeader: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1976D2",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#fff", fontWeight: "700" },
  reviewTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewerName: { fontWeight: "700", fontSize: 14 },
  reviewDate: { color: "#888", fontSize: 12, marginLeft: 8 },
  reviewComment: { color: "#333", marginTop: 8, lineHeight: 20 },

  emptyBox: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f1f1f1",
    alignItems: "center",
  },
  emptyText: { color: "#777" },

  writeCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#f1f1f1",
  },
  writeTitle: { fontWeight: "700", fontSize: 16, marginBottom: 8 },
  ratingSelector: { flexDirection: "row", marginBottom: 12 },
  ratingDot: {
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: "#fafafa",
  },
  ratingDotActive: { backgroundColor: "#fff6e6" },
  commentInput: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  submitBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  submitBtnText: { color: "#fff", fontWeight: "700" },
});
