# Smart Basket 🛒

A modern React Native shopping application with barcode scanning capabilities, Google authentication, and seamless shopping cart management.

## Features ✨

- **User Authentication**
  - Google Sign-In integration
  - Email/Password authentication
  - Secure session management

- **Product Management**
  - Browse product catalog
  - Search and filter products
  - Product details with images and pricing
  - Real-time inventory updates

- **Barcode Scanning**
  - Camera-based barcode scanning
  - Product lookup by barcode
  - Quick add to cart functionality
  - Multiple barcode format support (EAN13, EAN8, Code128, etc.)

- **Shopping Cart**
  - Add/remove items
  - Quantity management
  - Real-time price calculations
  - Redux state management

- **Modern UI/UX**
  - Clean, intuitive interface
  - Responsive design
  - Loading states and error handling
  - Pull-to-refresh functionality

## Tech Stack 🛠

- **React Native 0.81.4** - Cross-platform mobile framework
- **Redux Toolkit** - State management
- **React Navigation 7.x** - Navigation system
- **Google Sign-In** - Authentication service
- **React Native Camera** - Barcode scanning
- **TypeScript** - Type safety
- **Axios** - HTTP client

## 📋 Requirements

- Node.js >= 20
- React Native CLI
- Android Studio with Android SDK
- Java 11 or higher
- Android device or emulator

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/monu2311/smartbasket.git
   cd smartbasket
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Android dependencies**
   ```bash
   cd android
   ./gradlew build
   cd ..
   ```

4. **Configure Google Services**
   - The app uses Google Client ID: `230240497694-hvh353esd2otp947notj122b9cqno66o.apps.googleusercontent.com`
   - SHA1 Fingerprint: `41:CC:A6:93:A8:26:5B:C3:EB:22:C8:9B:17:EC:E9:33:9A:2F:6D:54`

## 📱 Building the App

### Debug Build
```bash
npm run android
```

### Release APK
```bash
./build-apk.sh
```

Or manually:
```bash
cd android
./gradlew assembleRelease
```

## 🔧 Configuration

### Keystore Details
- **File**: `android/app/smartbasket-release-key.keystore`
- **Alias**: `smartbasket-key-alias`
- **Password**: `smartbasket123`

### API Configuration
- **Endpoint**: `https://catalog-management-system-dev-872387259014.us-central1.run.app/cms/product/v2/filter/product`
- **Method**: POST
- **Store ID**: `RLC_83`

## 📱 App Screens

### 1. Login Screen
- Google Sign-In authentication
- App branding and welcome message

### 2. Products List Screen
- Grid layout showing available products
- Add/remove items to cart
- Pull-to-refresh functionality
- Pagination support

### 3. Barcode Scanner
- Camera-based scanning
- Supports multiple barcode formats (QR, EAN13, Code128, etc.)
- Flash toggle
- Automatic product search after scan

### 4. Product Details Screen
- Full product information
- High-resolution images
- Price and discount information
- Add to cart functionality

### 5. Cart Screen
- List of added items
- Quantity management
- Total calculation
- Checkout functionality

## 🔐 Permissions

The app requires the following Android permissions:
- `CAMERA` - For barcode scanning
- `INTERNET` - For API calls
- `READ_EXTERNAL_STORAGE` - For image handling
- `WRITE_EXTERNAL_STORAGE` - For image handling

## 📦 Key Dependencies

```json
{
  "@react-native-google-signin/google-signin": "^16.0.0",
  "@react-navigation/native": "^7.1.17",
  "@react-navigation/stack": "^7.4.8",
  "@react-navigation/bottom-tabs": "^7.4.7",
  "@reduxjs/toolkit": "^2.9.0",
  "react-native-camera": "^4.2.1",
  "react-native-permissions": "^4.1.5",
  "react-native-vector-icons": "^10.3.0",
  "react-redux": "^9.2.0"
}
```

## 🏗 Project Structure

```
src/
├── components/
│   ├── GoogleAuth.js          # Google authentication component
│   ├── BarcodeScanner.js      # Camera barcode scanner
│   └── index.js               # Component exports
├── screens/
│   ├── LoginScreen.js         # Login with Google
│   ├── ProductsListScreen.js  # Products grid view
│   ├── ProductDetailsScreen.js # Product information
│   └── CartScreen.js          # Shopping cart
├── navigation/
│   └── AppNavigator.js        # Navigation configuration
└── store/
    ├── store.js               # Redux store
    └── cartSlice.js           # Cart state management
```

## 🔄 State Management

The app uses Redux Toolkit for state management with the following slices:
- **Cart Slice**: Manages shopping cart items, quantities, and totals

## 🐛 Troubleshooting

### Build Issues
- Ensure Android SDK is properly installed
- Check Java version (should be 11 or higher)
- Clear React Native cache: `npx react-native start --reset-cache`

### Camera Permissions
- Grant camera permissions in Android settings
- Ensure device has a working camera

### Google Sign-In Issues
- Verify SHA1 fingerprint matches Google Console
- Check internet connectivity
- Ensure Google Play Services are updated

## 📄 License

This project is developed as part of a React Native assignment.

## 👥 Assignment Requirements Completed

✅ **Login Screen** with Google Sign In
✅ **Products Listing screen** with API integration
✅ **Product Details Screen** with images and information
✅ **Cart Screen** with Redux state management
✅ **Barcode Scanner** with product search functionality
✅ **React Native** with Redux for state management
✅ **Android APK** generation ready

## 🚀 Quick Start

1. Install dependencies: `npm install`
2. Start Metro: `npm start`
3. Run on Android: `npm run android`
4. Build APK: `./build-apk.sh`

The app will launch with Google Sign-In screen. After authentication, users can browse products, scan barcodes, and manage their shopping cart.