module.exports = {
  name: "Predio",
  slug: "predio-app",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "predio",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: {
    image: "./assets/images/splash-icon.png", // Logotipo Secundario Vertical Blanco
    imageWidth: 240,
    resizeMode: "contain",
    backgroundColor: "#00ac69" // ✅ ACTUALIZADO: Go Green (color primario de Predio)
  },
  updates: {
    enabled: false
  },
  runtimeVersion: {
    policy: "appVersion"
  },
  assetBundlePatterns: [
    "**/*"
  ],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.predio.app",
    infoPlist: {
      LSApplicationQueriesSchemes: ["tel", "whatsapp"]
    }
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#ffffff"
    },
    config: {
      googleMaps: {
        apiKey: "AIzaSyCYh6vajhul46JfKRY5fj4ZHWNyYTyBw_0"
      }
    },
    package: "com.predio.app",
    permissions: [
      "android.permission.CALL_PHONE",
      "android.permission.INTERNET"
    ]
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/images/favicon.png"
  },
  plugins: [
    "expo-router",
    "@react-native-google-signin/google-signin",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png", // Logotipo Secundario Vertical Blanco
        imageWidth: 240,
        resizeMode: "contain",
        backgroundColor: "#00ac69" // ✅ ACTUALIZADO: Go Green (color primario de Predio)
      }
    ],
    // ⚡ AÑADIDO: Plugin de fuentes personalizadas Predio (Outfit + Inter)
    [
      "expo-font",
      {
        fonts: [
          // Outfit - Tipografía primaria
          "./assets/fonts/Outfit-Bold.ttf",
          "./assets/fonts/Outfit-Semibold.ttf",
          "./assets/fonts/Outfit-Regular.ttf",
          // Inter - Tipografía secundaria
          "./assets/fonts/Inter-Bold.ttf",
          "./assets/fonts/Inter-Semibold.ttf",
          "./assets/fonts/Inter-Medium.ttf",
          "./assets/fonts/Inter-Regular.ttf",
        ],
      },
    ],
  ],
  experiments: {
    typedRoutes: true
  },
  owner: "predio-org",
  extra: {
    eas: {
      projectId: "66f6584e-4d62-412c-9223-f50a375ace7a"
    },
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,

    EXPO_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    
    EXPO_PUBLIC_FACEBOOK_APP_ID: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID
  }
}; 