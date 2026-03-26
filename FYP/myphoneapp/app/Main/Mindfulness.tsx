import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Brain, Sparkles, Wind } from "lucide-react-native";
import React from "react";
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

const techniques = [
    {
        id: 1,
        name: "Box Breathing",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80",
        time: "5-10 mins",
        icon: <Wind size={20} color="#0fe53a" />,
        instructions:
            "Inhale for 4 seconds, hold for 4 seconds, exhale for 4 seconds, and hold empty for 4 seconds. Repeat. This helps clear your mind and reduce stress quickly.",
    },
    {
        id: 2,
        name: "Body Scan Meditation",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=80",
        time: "10-15 mins",
        icon: <Brain size={20} color="#0fe53a" />,
        instructions:
            "Lie down. Focus your attention slowly on each part of your body, starting from your toes and moving up to your head. Notice any tension and consciously relax those areas.",
    },
    {
        id: 3,
        name: "4-7-8 Breathing",
        image: "https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=600&q=80",
        time: "5 mins",
        icon: <Wind size={20} color="#0fe53a" />,
        instructions:
            "Breathe in quietly through your nose for 4 seconds. Hold your breath for 7 seconds. Exhale completely through your mouth, making a whoosh sound, for 8 seconds.",
    },
    {
        id: 4,
        name: "Mindful Observation",
        image: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=600&q=80",
        time: "5 mins",
        icon: <Sparkles size={20} color="#0fe53a" />,
        instructions:
            "Choose a natural object (a flower, tree, or insect) and focus all your attention on it for one to two minutes. Notice everything you can about it without judging it.",
    },
];

export default function MindfulnessPage() {
    const navigation = useNavigation();

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: "absolute", top: 60, left: 20, zIndex: 10 }}>
                    <Feather name="arrow-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mindfulness</Text>
                <Text style={styles.headerSubtitle}>
                    Find your inner peace and relax
                </Text>
            </View>

            {/* Techniques List */}
            <View style={styles.listContainer}>
                {techniques.map((item) => (
                    <View key={item.id} style={styles.card}>
                        {/* Image */}
                        <Image source={{ uri: item.image }} style={styles.image} />

                        {/* Content */}
                        <View style={styles.cardContent}>
                            <View style={styles.titleRow}>
                                {item.icon}
                                <Text style={styles.exerciseName}>{item.name}</Text>
                            </View>

                            <View style={styles.metaContainer}>
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>⏳ {item.time}</Text>
                                </View>
                            </View>

                            <View style={styles.instructionContainer}>
                                <Text style={styles.instructions}>{item.instructions}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </View>

            {/* Back Button */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>Return Home</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4fcf5", // Light green tint
    },
    header: {
        backgroundColor: "#4facfe", // Calming blue
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        alignItems: "center",
    },
    headerTitle: {
        color: "#fff",
        fontSize: 28,
        fontWeight: "800",
    },
    headerSubtitle: {
        color: "#e0f2fe",
        fontSize: 16,
        marginTop: 5,
        fontWeight: "600",
    },
    listContainer: {
        padding: 20,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 20,
        marginBottom: 25,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
        elevation: 4,
    },
    image: {
        width: "100%",
        height: 180,
        resizeMode: "cover",
    },
    cardContent: {
        padding: 20,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    exerciseName: {
        fontSize: 22,
        fontWeight: "700",
        color: "#333",
        marginLeft: 10,
    },
    metaContainer: {
        flexDirection: "row",
        marginBottom: 15,
    },
    badge: {
        backgroundColor: "#e0f2fe", // Light blue badge
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginRight: 10,
    },
    badgeText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0284c7",
    },
    instructionContainer: {
        backgroundColor: "#f8fafc",
        padding: 15,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: "#4facfe",
    },
    instructions: {
        fontSize: 15,
        lineHeight: 24,
        color: "#555",
    },
    backButton: {
        backgroundColor: "#4facfe",
        marginHorizontal: 40,
        marginBottom: 40,
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: "center",
        shadowColor: "#4facfe",
        shadowOpacity: 0.4,
        shadowOffset: { width: 0, height: 5 },
        shadowRadius: 10,
    },
    backText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
});
