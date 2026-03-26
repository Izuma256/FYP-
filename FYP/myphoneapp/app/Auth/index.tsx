import { Image } from 'expo-image';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <View style={styles.bodyContainer}>
        <View style={styles.imageContainer}>
          <Image
            source={require("@/assets/images/Myphoto.png")}
            style={styles.myphoto}
          />
        </View>

        <View style={styles.container}>
          <TouchableOpacity style={styles.button} onPress={() => router.push("/Auth/login")}>
            <ThemedText type="subtitle" style={styles.text}>
              Login
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={() => router.push("/Auth/signup")}>
            <ThemedText type="subtitle" style={styles.text}>
              Sign Up
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },

  text: {
    color: "black",
    fontWeight: "600",
    fontSize: 18,
    textAlign: "center",
  },
  container: {
    // Removed flex: 1 to prevent it from filling vertical space
    width: '100%',
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "white",
    gap: 20,
  },
  button: {
    backgroundColor: "#5A2DFF",
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    width: '80%', // Optional: ensure uniformity
    maxWidth: 300,
    alignItems: 'center', // explicit centering of text
  },
  imageContainer: {
    width: '100%',
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40, // Space between image and buttons
  },

  myphoto: {
    width: 200,
    height: 200,
    borderRadius: 10,
    resizeMode: "contain",
  },
  bodyContainer: {
    flex: 1,
    justifyContent: "center", // Center content vertically
    alignItems: "center",
    backgroundColor: '#FFFFFF',
    paddingBottom: 50, // Visual balance
  },




});
