import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../store/cartSlice';

const { width } = Dimensions.get('window');

const ProductDetailsScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const dispatch = useDispatch();
  const cartItems = useSelector(state => state.cart.items);

  const getCartQuantity = (productId) => {
    const item = cartItems.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  const handleAddToCart = () => {
    dispatch(addToCart({
      id: product.id || product._id,
      name: product.name || product.title,
      price: product.price || product.cost || 0,
      image: product.image || product.imageUrl || product.thumbnail,
      barcode: product.barcode || product.sku,
    }));
  };

  const handleRemoveFromCart = () => {
    dispatch(removeFromCart(product.id || product._id));
  };

  const quantity = getCartQuantity(product.id || product._id);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: product.image || product.imageUrl || product.thumbnail || 'https://via.placeholder.com/300'
            }}
            style={styles.productImage}
            resizeMode="cover"
          />
          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.productName}>
            {product.name || product.title || 'Unknown Product'}
          </Text>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              ₹{product.price || product.cost || '0'}
            </Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                ₹{product.originalPrice}
              </Text>
            )}
            {product.discount && (
              <View style={styles.savingsContainer}>
                <Text style={styles.savingsText}>
                  You save ₹{(product.originalPrice - product.price) || 0}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Category:</Text>
            <Text style={styles.infoValue}>
              {product.category || product.type || 'General'}
            </Text>
          </View>

          {product.brand && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Brand:</Text>
              <Text style={styles.infoValue}>{product.brand}</Text>
            </View>
          )}

          {product.weight && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Weight:</Text>
              <Text style={styles.infoValue}>{product.weight}</Text>
            </View>
          )}

          {(product.barcode || product.sku) && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>SKU:</Text>
              <Text style={styles.infoValue}>{product.barcode || product.sku}</Text>
            </View>
          )}

          {product.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Description</Text>
              <Text style={styles.descriptionText}>{product.description}</Text>
            </View>
          )}

          {product.ingredients && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Ingredients</Text>
              <Text style={styles.descriptionText}>{product.ingredients}</Text>
            </View>
          )}

          {product.nutritionalInfo && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Nutritional Information</Text>
              <Text style={styles.descriptionText}>{product.nutritionalInfo}</Text>
            </View>
          )}

          <View style={styles.availabilityContainer}>
            <Text style={styles.availabilityText}>
              {product.inStock !== false ? '✅ In Stock' : '❌ Out of Stock'}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.actionContainer}>
        {quantity > 0 ? (
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={handleRemoveFromCart}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={handleAddToCart}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={handleAddToCart}
            disabled={product.inStock === false}
          >
            <Text style={styles.addToCartButtonText}>
              {product.inStock === false ? 'Out of Stock' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate('Main', { screen: 'Cart' })}
        >
          <Text style={styles.cartButtonText}>Go to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  imageContainer: {
    position: 'relative',
    width: width,
    height: width * 0.8,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: '#ea4335',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  discountText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  contentContainer: {
    padding: 20,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4285f4',
  },
  originalPrice: {
    fontSize: 18,
    color: '#666',
    textDecorationLine: 'line-through',
    marginLeft: 10,
  },
  savingsContainer: {
    backgroundColor: '#34a853',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 10,
  },
  savingsText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    width: 80,
  },
  infoValue: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  descriptionContainer: {
    marginTop: 20,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  availabilityContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  availabilityText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  actionContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 10,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: '#4285f4',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  addToCartButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingVertical: 15,
  },
  quantityButton: {
    backgroundColor: '#4285f4',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center',
  },
  cartButton: {
    backgroundColor: '#34a853',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cartButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductDetailsScreen;