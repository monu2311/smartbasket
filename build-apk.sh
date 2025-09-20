#!/bin/bash

echo "Building Smart Basket App APK..."

# Clean previous builds
cd android
./gradlew clean

# Build debug APK
echo "Building debug APK..."
./gradlew assembleDebug

# Build release APK
echo "Building release APK..."
./gradlew assembleRelease

echo "APK files created:"
echo "Debug APK: android/app/build/outputs/apk/debug/app-debug.apk"
echo "Release APK: android/app/build/outputs/apk/release/app-release.apk"

# Copy APKs to root directory for easy access
cp app/build/outputs/apk/debug/app-debug.apk ../SmartBasketApp-debug.apk
cp app/build/outputs/apk/release/app-release.apk ../SmartBasketApp-release.apk

echo "APK files copied to root directory:"
echo "- SmartBasketApp-debug.apk"
echo "- SmartBasketApp-release.apk"