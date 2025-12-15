import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useLocalSearchParams, useRouter } from "expo-router";
import { listProductsByCategory } from "../../redux/actions/productActions";
import { addToCart } from "../../redux/actions/cartActions";
import { Ionicons } from "@expo/vector-icons";

const CategoryProducts = () => {
  const { slug } = useLocalSearchParams(); // from expo-router
  const router = useRouter();
  const dispatch = useDispatch();

  const { loading, error, products } = useSelector(
    (state) => state.productCategory
  );

  useEffect(() => {
    if (slug) {
      dispatch(listProductsByCategory(slug));
    }
  }, [dispatch, slug]);

  const addToCartHandler = (id) => {
    dispatch(addToCart(id));
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<Ionicons key={i} name="star" size={16} color="#f5a623" />);
      } else if (i === Math.ceil(rating) && !Number.isInteger(rating)) {
        stars.push(
          <Ionicons key={i} name="star-half" size={16} color="#f5a623" />
        );
      } else {
        stars.push(<Ionicons key={i} name="star-outline" size={16} color="#f5a623" />);
      }
    }
    return <View style={styles.starContainer}>{stars}</View>;
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => router.push(`/product/${item.slug}`)}
    >
      {item.images && item.images.length > 0 && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.images[0].image }}
            style={styles.image}
            resizeMode="cover"
          />
          {item.tags && item.tags.length > 0 && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.tags[0]}</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.cardBody}>
        <Text style={styles.title}>{item.name}</Text>
        {renderStars(item.average_rating)}

        <View style={styles.priceContainer}>
          {item.promo_price &&
          Number(item.promo_price) > 0 &&
          Number(item.promo_price) < Number(item.price) ? (
            <View style={styles.priceRow}>
              <Text style={styles.promoPrice}>₦{item.promo_price}</Text>
              <Text style={styles.oldPrice}>₦{item.price}</Text>
            </View>
          ) : (
            <Text style={styles.price}>₦{item.price}</Text>
          )}
        </View>

        {/* <TouchableOpacity
          style={styles.cartButton}
          onPress={() => addToCartHandler(item.id)}
        >
          <Text style={styles.cartButtonText}>Add to Cart</Text>
        </TouchableOpacity> */}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{slug} Products</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 30 }} />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : products?.length === 0 ? (
        <Text style={styles.emptyText}>No products found in this category.</Text>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default CategoryProducts;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    textTransform: "capitalize",
    marginBottom: 15,
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 150,
    backgroundColor: "#f9f9f9",
  },
  image: {
    width: "100%",
    height: "100%",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  tag: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#dc3545",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
  },
  cardBody: {
    padding: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },
  starContainer: {
    flexDirection: "row",
    marginBottom: 6,
  },
  priceContainer: {
    marginTop: "auto",
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  promoPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#007bff",
  },
  oldPrice: {
    fontSize: 13,
    color: "#888",
    textDecorationLine: "line-through",
    marginLeft: 5,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cartButton: {
    backgroundColor: "#000",
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 8,
  },
  cartButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#555",
  },
});
