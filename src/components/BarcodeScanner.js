import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { RNCamera } from 'react-native-camera';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const { width, height } = Dimensions.get('window');

const BarcodeScanner = ({ onBarcodeScanned, onClose, showCloseButton = true, navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [isScanning, setIsScanning] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    try {
      const permission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;

      const result = await check(permission);

      if (result === RESULTS.GRANTED) {
        setHasPermission(true);
      } else if (result === RESULTS.DENIED) {
        const requestResult = await request(permission);
        setHasPermission(requestResult === RESULTS.GRANTED);
      } else {
        setHasPermission(false);
      }
    } catch (error) {
      console.error('Permission error:', error);
      setHasPermission(false);
    }
  };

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

  const onBarcodeRead = async (scanResult) => {
    if (isScanning && scanResult.data) {
      setIsScanning(false);

      const product = await searchProductByBarcode(scanResult.data);

      if (product) {
        Alert.alert(
          'Product Found!',
          `${product.name || product.title || 'Unknown Product'}\nPrice: ₹${product.price || product.cost || '0'}`,
          [
            {
              text: 'Scan Again',
              onPress: () => setIsScanning(true),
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
          `Barcode: ${scanResult.data}\n\nThis product is not available in our catalog.`,
          [
            {
              text: 'Scan Again',
              onPress: () => setIsScanning(true),
            },
            {
              text: 'Close',
              onPress: onClose,
            },
          ]
        );
      }

      onBarcodeScanned?.(scanResult.data, scanResult.type, product);
    }
  };

  const toggleTorch = () => {
    setTorchOn(!torchOn);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Camera permission denied</Text>
        <TouchableOpacity style={styles.button} onPress={requestCameraPermission}>
          <Text style={styles.buttonText}>Request Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <RNCamera
        ref={cameraRef}
        style={styles.camera}
        type={RNCamera.Constants.Type.back}
        flashMode={torchOn ? RNCamera.Constants.FlashMode.torch : RNCamera.Constants.FlashMode.off}
        onBarCodeRead={isScanning ? onBarcodeRead : undefined}
        barCodeTypes={[
          RNCamera.Constants.BarCodeType.qr,
          RNCamera.Constants.BarCodeType.ean13,
          RNCamera.Constants.BarCodeType.ean8,
          RNCamera.Constants.BarCodeType.code39,
          RNCamera.Constants.BarCodeType.code128,
          RNCamera.Constants.BarCodeType.code93,
          RNCamera.Constants.BarCodeType.code39mod43,
          RNCamera.Constants.BarCodeType.code138,
          RNCamera.Constants.BarCodeType.upce,
        ]}
        captureAudio={false}
      >
        <View style={styles.overlay}>
          <View style={styles.topOverlay} />
          <View style={styles.middleRow}>
            <View style={styles.sideOverlay} />
            <View style={styles.scanArea}>
              <View style={styles.scanFrame} />
            </View>
            <View style={styles.sideOverlay} />
          </View>
          <View style={styles.bottomOverlay}>
            <Text style={styles.instructionText}>
              {isScanning ? 'Point camera at product barcode' : 'Processing...'}
            </Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.controlButton} onPress={toggleTorch}>
                <Text style={styles.buttonText}>
                  {torchOn ? 'Flash Off' : 'Flash On'}
                </Text>
              </TouchableOpacity>

              {showCloseButton && (
                <TouchableOpacity style={styles.controlButton} onPress={onClose}>
                  <Text style={styles.buttonText}>Close</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </RNCamera>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  middleRow: {
    flexDirection: 'row',
    height: 250,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanArea: {
    width: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 220,
    height: 220,
    borderWidth: 2,
    borderColor: '#00ff00',
    backgroundColor: 'transparent',
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  instructionText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 20,
  },
  controlButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
  },
});

export default BarcodeScanner;