import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../store/cartSlice';
import { productsAPI } from '../services/apiService';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

// Mock data for testing
const MOCK_PRODUCTS = [
  {
    id: '1',
    name: 'Fresh Apples',
    price: 120,
    originalPrice: 150,
    image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=300&h=300&fit=crop',
    category: 'Fruits',
    barcode: '123456789012',
    discount: 20,
  },
  {
    id: '2',
    name: 'Organic Bananas',
    price: 80,
    image: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=300&h=300&fit=crop',
    category: 'Fruits',
    barcode: '123456789013',
  },
  {
    id: '3',
    name: 'Fresh Milk 1L',
    price: 65,
    originalPrice: 70,
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&h=300&fit=crop',
    category: 'Dairy',
    barcode: '123456789014',
    discount: 7,
  },
  {
    id: '4',
    name: 'Whole Wheat Bread',
    price: 45,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&h=300&fit=crop',
    category: 'Bakery',
    barcode: '123456789015',
  },
  {
    id: '5',
    name: 'Organic Eggs (12 pcs)',
    price: 180,
    originalPrice: 200,
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=300&h=300&fit=crop',
    category: 'Dairy',
    barcode: '123456789016',
    discount: 10,
  },
  {
    id: '6',
    name: 'Basmati Rice 1kg',
    price: 95,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop',
    category: 'Grains',
    barcode: '123456789017',
  },
  {
    id: '7',
    name: 'Greek Yogurt',
    price: 140,
    originalPrice: 160,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=300&h=300&fit=crop',
    category: 'Dairy',
    barcode: '123456789018',
    discount: 12,
  },
  {
    id: '8',
    name: 'Mixed Vegetables',
    price: 110,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&h=300&fit=crop',
    category: 'Vegetables',
    barcode: '123456789019',
  },
];

// Flag to use mock data for testing
// Set to true for testing UI, false for real API calls
const USE_MOCK_DATA = false;

const ProductsListScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [onEndReachedCalledDuringMomentum, setOnEndReachedCalledDuringMomentum] = useState(true);

  const dispatch = useDispatch();
  const cartItems = useSelector(state => state.cart.items);
  const rootNavigation = useNavigation();
  const { logout } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      if (USE_MOCK_DATA) {
        // Use mock data for testing
        console.log('Using mock data for testing');
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay

        if (refresh || pageNum === 1) {
          setProducts(MOCK_PRODUCTS);
        } else {
          // For pagination simulation, don't add more products
          setProducts(prev => [...prev]);
        }
        setHasMore(false); // No more pages for mock data
      } else {
        // Real API call using axios
        console.log('Making API call with axios...');

        const result = await productsAPI.fetchProducts(pageNum, 10, 'RLC_83');

        if (result.success) {
          const data = result.data;
          console.log('✅ API call successful');

          // Handle your API's specific response structure
          let productsData = null;

          // Your API structure: data.data.data (array of products)
          if (data.message === "Success" && data.data && data.data.data) {
            productsData = data.data.data;
            console.log(`📦 Found ${productsData.length} products in API response`);
          }
          // Fallback for other possible structures
          else if (data.success && data.data) {
            productsData = data.data;
          } else if (data.products) {
            productsData = data.products;
          } else if (Array.isArray(data)) {
            productsData = data;
          } else if (data.items) {
            productsData = data.items;
          } else if (data.result) {
            productsData = data.result;
          }

          console.log('🔍 Parsed products data:', productsData);

          if (productsData && productsData.length > 0) {
            if (refresh || pageNum === 1) {
              setProducts(productsData);
            } else {
              setProducts(prev => [...prev, ...productsData]);
            }

            // Use API's pagination info if available
            if (data.data && data.data.totalPages) {
              const hasMorePages = pageNum < data.data.totalPages;
              setHasMore(hasMorePages);
              console.log(`📄 Page ${pageNum} of ${data.data.totalPages} (${data.data.totalRecords} total products)`);
              console.log(`🔄 Has more pages: ${hasMorePages}`);
            } else {
              // Fallback: if we got less than the requested page size, assume no more pages
              const hasMoreFallback = productsData.length >= 10;
              setHasMore(hasMoreFallback);
              console.log(`🔄 Fallback pagination: ${productsData.length} products received, hasMore: ${hasMoreFallback}`);
            }

            console.log(`✅ Loaded ${productsData.length} products (Total in app: ${refresh || pageNum === 1 ? productsData.length : products.length + productsData.length})`);
          } else {
            if (pageNum === 1) {
              setProducts([]);
            }
            setHasMore(false);
            console.log('⚠️ No products found in response');
          }
        } else {
          throw new Error(result.error || 'Failed to fetch products');
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error);

      // Check for specific error types (axios-aware)
      let errorMessage = 'Failed to fetch products. Please try again.';

      if (error.code === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your internet connection.';
        console.error('❌ Network error - possibly CORS or connectivity issue');
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Please try again.';
        console.error('❌ Request timeout');
      } else if (error.message.includes('CORS')) {
        errorMessage = 'Server access error. Please try again later.';
        console.error('❌ CORS error detected');
      } else if (error.response?.status === 404) {
        errorMessage = 'API endpoint not found.';
        console.error('❌ 404 - API endpoint not found');
      } else if (error.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
        console.error('❌ Server error:', error.response?.status);
      } else if (error.name === 'TypeError') {
        errorMessage = 'Connection error. Please check your network.';
        console.error('❌ Possible CORS or network error:', error);
      }

      Alert.alert('Error', errorMessage);

      // Fallback to mock data if API fails
      if (!USE_MOCK_DATA && pageNum === 1) {
        console.log('API failed, falling back to mock data');
        console.log('Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        setProducts(MOCK_PRODUCTS);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleRefresh = () => {
    setPage(1);
    setHasMore(true);
    setLoadingMore(false);
    setOnEndReachedCalledDuringMomentum(true);
    fetchProducts(1, true);
  };

  const loadMore = () => {
    if (!loading && !loadingMore && hasMore && !onEndReachedCalledDuringMomentum) {
      const nextPage = page + 1;
      setPage(nextPage);
      setLoadingMore(true);
      setOnEndReachedCalledDuringMomentum(true);
      fetchProducts(nextPage);
    }
  };

  const getCartQuantity = (productId) => {
    const item = cartItems.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  const handleAddToCart = (product) => {
    const productData = {
      id: product.id || product._id || product.productId,
      name: product.name || product.title || 'Unknown Product',
      price: product.price || product.cost || 0,
      image: product.image || product.imageUrl || product.thumbnail || 'https://via.placeholder.com/150',
      barcode: product.barcode || product.sku || product.productId,
    };

    console.log('🛒 Adding to cart:', productData);
    dispatch(addToCart(productData));
  };

  const handleRemoveFromCart = (productId) => {
    dispatch(removeFromCart(productId));
  };

  const handleLogout = async () => {
    try {
      Alert.alert(
        'Logout',
        'Are you sure you want to logout?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Logout',
            style: 'destructive',
            onPress: async () => {
              const result = await logout();
              if (result.success) {
                Alert.alert('Success', 'Logged out successfully');
                // The auth context will handle the state change
                // and AppNavigator will automatically show Login screen
              } else {
                Alert.alert('Error', result.error || 'Failed to logout. Please try again.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  const renderProduct = ({ item }) => {
    const quantity = getCartQuantity(item.id || item._id || item.productId);

    return (
      <TouchableOpacity
        style={styles.productCard}
        onPress={() => navigation.navigate('ProductDetails', { product: item })}
      >
        <View style={styles.productImageContainer}>
          <Image
            source={{
              uri: item.image || item.imageUrl || item.thumbnail || 'https://via.placeholder.com/150'
            }}
            style={styles.productImage}
            resizeMode="cover"
          />
          {item.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}% OFF</Text>
            </View>
          )}
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name || item.title || `Product ${item.id || item.productId || 'Unknown'}`}
          </Text>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              ₹{item.price || item.cost || item.sellingPrice || '0'}
            </Text>
            {(item.originalPrice || item.mrp) && (
              <Text style={styles.originalPrice}>
                ₹{item.originalPrice || item.mrp}
              </Text>
            )}
          </View>

          <Text style={styles.category}>
            {item.category || item.type || item.categoryName || 'General'}
          </Text>

          <View style={styles.actionContainer}>
            {quantity > 0 ? (
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => handleRemoveFromCart(item.id || item._id)}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => handleAddToCart(item)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => handleAddToCart(item)}
              >
                <Text style={styles.addButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color="#4285f4" />
          <Text style={styles.loadingMoreText}>Loading more products...</Text>
        </View>
      );
    }

    // Show manual load more button if there are more products
    if (hasMore && products.length > 0) {
      return (
        <View style={styles.footerLoader}>
          <TouchableOpacity
            style={[styles.loadMoreButton, loadingMore && styles.loadMoreButtonDisabled]}
            onPress={loadMore}
            disabled={loadingMore}
          >
            <Text style={styles.loadMoreButtonText}>
              {loadingMore ? 'Loading...' : 'Load More Products'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.paginationInfo}>
            Showing {products.length} products
          </Text>
        </View>
      );
    }

    // Show end message when no more products
    if (!hasMore && products.length > 0) {
      return (
        <View style={styles.footerLoader}>
          <Text style={styles.endText}>🎉 You've seen all products!</Text>
          <Text style={styles.paginationInfo}>
            Total: {products.length} products
          </Text>
        </View>
      );
    }

    return null;
  };

  if (loading && !refreshing && products.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4285f4" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Icon name="logout" size={20} color="#ff6b6b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Products</Text>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate('BarcodeScanner')}
        >
          <Text style={styles.scanButtonText}>📱 Scan</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => (item.id || item._id || item.productId || Math.random()).toString()}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={() => {
          if (!onEndReachedCalledDuringMomentum) {
            loadMore();
          }
        }}
        onEndReachedThreshold={0.1}
        onMomentumScrollBegin={() => {
          setOnEndReachedCalledDuringMomentum(false);
        }}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No products available</Text>
              <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#4285f4',
    padding: 15,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  scanButton: {
    backgroundColor: '#34a853',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  listContainer: {
    padding: 10,
  },
  productCard: {
    flex: 1,
    backgroundColor: 'white',
    margin: 5,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  productImageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  discountBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    backgroundColor: '#ea4335',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  productInfo: {
    padding: 10,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4285f4',
  },
  originalPrice: {
    fontSize: 12,
    color: '#666',
    textDecorationLine: 'line-through',
    marginLeft: 5,
  },
  category: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  actionContainer: {
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#4285f4',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    width: '100%',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  quantityButton: {
    backgroundColor: '#4285f4',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    minWidth: 20,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  loadingMoreText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  loadMoreButton: {
    backgroundColor: '#4285f4',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  loadMoreButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  loadMoreButtonDisabled: {
    backgroundColor: '#a8a8a8',
    opacity: 0.6,
  },
  paginationInfo: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  endText: {
    fontSize: 16,
    color: '#4285f4',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4285f4',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductsListScreen;