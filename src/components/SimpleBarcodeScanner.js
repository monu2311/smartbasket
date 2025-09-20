import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';

const SimpleBarcodeScanner = ({ onBarcodeScanned, onClose, navigation }) => {
  const [manualBarcode, setManualBarcode] = useState('');

  const searchProductByBarcode = async (barcode) => {
    try {
      const response = await fetch(
        'https://catalog-management-system-dev-872387259014.us-central1.run.app/cms/product/v2/filter/product',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            page: '1',
            pageSize: '100',
            storeLocationId: 'RLC_83',
            barcode: barcode,
          }),
        }
      );

      const data = await response.json();

      if (data.success && data.data && data.data.length > 0) {
        const product = data.data.find(p =>
          p.barcode === barcode ||
          p.sku === barcode ||
          p.id === barcode ||
          p._id === barcode
        ) || data.data[0];

        return product;
      }
      return null;
    } catch (error) {
      console.error('Error searching product:', error);
      return null;
    }
  };

  const handleManualSearch = async () => {
    if (!manualBarcode.trim()) {
      Alert.alert('Error', 'Please enter a barcode');
      return;
    }

    const product = await searchProductByBarcode(manualBarcode.trim());

    if (product) {
      Alert.alert(
        'Product Found!',
        `${product.name || product.title || 'Unknown Product'}\nPrice: ₹${product.price || product.cost || '0'}`,
        [
          {
            text: 'Search Again',
            onPress: () => setManualBarcode(''),
          },
          {
            text: 'View Details',
            onPress: () => {
              onClose?.();
              navigation?.navigate('ProductDetails', { product });
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Product Not Found',
        `Barcode: ${manualBarcode}\n\nThis product is not available in our catalog.`,
        [
          {
            text: 'Try Again',
            onPress: () => setManualBarcode(''),
          },
          {
            text: 'Close',
            onPress: onClose,
          },
        ]
      );
    }

    onBarcodeScanned?.(manualBarcode.trim(), 'manual', product);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Barcode Scanner</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.scanFrame}>
          <Text style={styles.scanIcon}>📱</Text>
          <Text style={styles.instructionText}>
            Manual Barcode Entry
          </Text>
          <Text style={styles.subText}>
            Enter product barcode manually
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.barcodeInput}
            value={manualBarcode}
            onChangeText={setManualBarcode}
            placeholder="Enter barcode (e.g., 123456789)"
            placeholderTextColor="#999"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleManualSearch}
          >
            <Text style={styles.searchButtonText}>🔍 Search Product</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            💡 Tip: You can find barcodes on product packaging, usually near the price tag or on the back of the item.
          </Text>
        </View>
      </View>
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
  closeButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  scanFrame: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 40,
    alignItems: 'center',
    marginBottom: 30,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scanIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  inputContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  barcodeInput: {
    borderWidth: 2,
    borderColor: '#4285f4',
    borderRadius: 8,
    padding: 15,
    fontSize: 18,
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#34a853',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  searchButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4285f4',
  },
  infoText: {
    fontSize: 14,
    color: '#1976d2',
    lineHeight: 20,
  },
});

export default SimpleBarcodeScanner;