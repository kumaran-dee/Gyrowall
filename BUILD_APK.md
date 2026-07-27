# Building GyroWall 3D Android APK

This guide explains how to build the Android `.apk` package locally using your terminal or Android Studio.

---

## Prerequisites
1. **Node.js** (v18+)
2. **Java Development Kit (JDK)**: Install **JDK 17** (highly recommended for compatibility with Android Gradle Plugin).
3. **Android Studio**: Download and install [Android Studio](https://developer.android.com/studio).
   - In Android Studio, open the **SDK Manager** and ensure you have installed:
     - Android SDK Platform (API Level 33 or 34)
     - Android SDK Command-line Tools (latest)
     - Android SDK Build-Tools
4. **Environment Variables**: Configure the path to Android SDK on your OS.
   - **Windows (PowerShell)**:
     ```powershell
     [System.Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\Users\<YourUsername>\AppData\Local\Android\Sdk", "User")
     ```
   - **macOS / Linux (`.bashrc` or `.zshrc`)**:
     ```bash
     export ANDROID_HOME=$HOME/Library/Android/sdk
     export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
     ```

---

## CLI Build Steps

### 1. Compile the Web Assets
Navigate to the `frontend` folder and build the PWA bundle:
```bash
cd frontend
npm run build
```

### 2. Sync Web Assets with Android Native Wrapper
Run the Capacitor sync command to copy JavaScript bundles and configure native dependencies:
```bash
npx cap sync android
```

### 3. Compile the APK using Gradle Command Line
Navigate to the native Android directory and run the Gradle wrapper command to assemble a debug APK:
- **Windows**:
  ```bash
  cd android
  ./gradlew.bat assembleDebug
  ```
- **macOS / Linux**:
  ```bash
  cd android
  chmod +x gradlew
  ./gradlew assembleDebug
  ```

Once compilation completes, your debug package will be located at:
`frontend/android/app/build/outputs/apk/debug/app-debug.apk`

---

## GUI Build Steps (Android Studio)

If you prefer building, testing, or launching inside the emulator using Android Studio's UI:
1. Run the Capacitor launch command to open the native project:
   ```bash
   npx cap open android
   ```
2. Android Studio will open the `frontend/android` folder. Let the Gradle project sync complete.
3. To build a signed release APK:
   - Click **Build** > **Generate Signed Bundle / APK...** in the top navigation bar.
   - Choose **APK** and click **Next**.
   - Create a keystore path or select your active upload keystore, enter password options, and click **Next**.
   - Choose the **release** variant and click **Finish**.
4. To run on a connected USB device or virtual device emulator:
   - Select your active device in the device dropdown list.
   - Click the green **Run (Play button)** icon.
