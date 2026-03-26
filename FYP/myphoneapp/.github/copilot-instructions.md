# Copilot Instructions for MyPhoneApp

## Project Overview
MyPhoneApp is an Expo-based React Native application with a tabbed bottom navigation interface and user authentication system. Built with React Native 0.81.5, TypeScript 5.9, and Expo Router v6 for file-based routing.

**Key Stack:**
- **Runtime:** Expo 54.0.23 (universal iOS/Android/web)
- **Language:** TypeScript with strict mode enabled
- **Navigation:** Expo Router (file-based, similar to Next.js)
- **UI Framework:** React Native with React Navigation v7
- **Authentication:** Firebase/custom backend via Axios (endpoints at `http://192.168.1.30:5001`)
- **Storage:** AsyncStorage for persisting auth tokens

## Architecture Patterns

### 1. File-Based Routing (Expo Router)
The `app/` directory uses file-based routing:
- **Root layout:** `app/_layout.tsx` - Wraps app with ThemeProvider and Stack navigator
- **Tab navigator:** `app/(tabs)/_layout.tsx` - Defines bottom tab navigation (Home, Explore)
- **Route files:** `app/(tabs)/index.tsx`, `login.tsx`, `signup.tsx` automatically become routes
- **Convention:** Use folder grouping with parentheses `(tabs)` to organize routes without adding URL segments

**Pattern example:** Navigation uses `Link` component from `expo-router`:
```tsx
<Link href="/login" asChild>
  <TouchableOpacity>
    <Text>Go to Login</Text>
  </TouchableOpacity>
</Link>
```

### 2. Theme System
**Source:** `constants/theme.ts` defines all theming
- Centralized `Colors` object with `light` and `dark` mode variants
- Fonts configured per-platform (iOS, Android, web use different font stacks)
- **Usage:** Import from theme, use `useColorScheme()` hook to detect active theme
- All text should use `ThemedText` component; all containers use `ThemedView` component

### 3. Component Hierarchy
- **Base themed components** (`components/themed-text.tsx`, `components/themed-view.tsx`): Accept lightColor/darkColor props, automatically inherit from theme
- **Custom components** (`components/parallax-scroll-view.tsx`, `components/haptic-tab.tsx`): Build on React Native primitives
- **UI components** (`components/ui/`): Platform-specific exports (e.g., `icon-symbol.ios.tsx` for iOS, `icon-symbol.tsx` fallback)

### 4. Authentication Flow
- **Login** (`app/(tabs)/login.tsx`): Takes email/password, POSTs to `http://192.168.1.30:5001/login-user`
- **Signup** (`app/(tabs)/signup.tsx`): Supports two user types (User/Admin). Admin signup requires secret text `"Text1243"`
- **Storage:** Token saved to AsyncStorage with key `"token"`, flag `"isLoggedIn"` set to `"true"`
- **Backend:** Node.js/Express server on port 5001 (hardcoded IP—change for production)

## Critical Developer Workflows

### Running the App
```bash
npm install              # Install dependencies
npm start                # Start Expo dev server (choose platform via terminal prompt)
npm run ios              # Open iOS simulator directly
npm run android          # Open Android emulator directly
npm run web              # Run in web browser
npm run lint             # Run ESLint (expo config)
```

### Project Reset
```bash
npm run reset-project    # Clears app/ directory to blank state, backs up to app-example/
```

### Environment Configuration
- **TypeScript config:** `tsconfig.json` has strict mode enabled and path alias `@/*` pointing to workspace root
- **ESLint:** Uses `eslint-config-expo/flat` (flat config format)
- **Expo config:** `app.json` and `expo-env.d.ts` auto-generated—do not edit directly

## Project-Specific Conventions

### 1. Styling
- Use `StyleSheet.create()` directly in component files (no CSS-in-JS library)
- All interactive elements use `TouchableOpacity` wrapper from React Native
- Responsive spacing: Use flexbox with `flexDirection`, `gap`, `justifyContent`, `alignItems`
- **No Tailwind/Nativewind:** This project uses inline StyleSheet; avoid suggesting TailwindCSS

### 2. State Management
- **No Redux/Zustand:** Uses React hooks (`useState`, `useContext`) exclusively
- `useColorScheme()` hook from React Native (not custom implementation)
- `useNavigation()` hook from React Navigation for programmatic navigation

### 3. API Communication
- **HTTP Client:** Axios (v1.13.2)
- **Hardcoded IP:** Backend at `http://192.168.1.30:5001` (change for production/CI)
- **Pattern:** POST requests with JSON payload, expect `{ status: "ok", data: "token" }` response
- **Error handling:** Alert dialogs for errors (example in login.tsx)

### 4. Icons
- Use `expo-vector-icons` (FontAwesome, Feather, MaterialIcons, Fontisto available)
- Platform-specific icons via `components/ui/icon-symbol.tsx`
- SFSymbols on iOS (e.g., `"house.fill"`, `"paperplane.fill"`)

## Key Files & Their Responsibilities

| File | Purpose |
|------|---------|
| `app/_layout.tsx` | Root layout, theme provider, stack navigation setup |
| `app/(tabs)/_layout.tsx` | Bottom tab navigator configuration |
| `app/(tabs)/index.tsx` | Home screen (displays auth buttons, parallax header) |
| `app/(tabs)/login.tsx` | Login form, AsyncStorage token persistence |
| `app/(tabs)/signup.tsx` | Registration with User/Admin distinction |
| `constants/theme.ts` | Centralized colors and fonts for both themes |
| `hooks/use-color-scheme.ts` | Re-exports React Native's useColorScheme |
| `components/themed-*.tsx` | Wrapped Text/View that auto-apply theme colors |

## Integration Points & Dependencies

### Cross-Component Communication
- **Navigation:** Use `Link` component or `useNavigation().navigate()` for routing
- **Theme:** `useColorScheme()` hook + `useThemeColor()` custom hook (in components)
- **Async operations:** AsyncStorage for persisted state (tokens, login flags)

### External APIs
- **Backend server:** `http://192.168.1.30:5001` (login-user, register endpoints)
- **Expo services:** Device fonts, icons, haptics, splash screen auto-configured

## Guidelines for New Code

- **New components:** Extend `ThemedView`/`ThemedText` for automatic dark mode support
- **New screens:** Place in `app/(tabs)/` and add route to `app/(tabs)/_layout.tsx` Tabs configuration
- **New styles:** Use StyleSheet in component file, reference theme colors from `constants/theme.ts`
- **Form validation:** See `signup.tsx` for pattern (state + onChange handlers)
- **API calls:** Use Axios, store sensitive data in AsyncStorage, use Alert for user feedback
