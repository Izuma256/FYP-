import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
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

const meals = [
    {
        id: 1,
        name: "Breakfast",
        title: "Oatmeal with Fruits",
        image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=600&q=80",
        calories: "350 kcal",
        protein: "10g Protein",
        desc: "50g of rolled oats cooked in milk or water, topped with sliced banana and a teaspoon of honey for long-lasting energy.",
    },
    {
        id: 2,
        name: "Lunch",
        title: "Grilled Chicken with Rice",
        image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80",
        calories: "550 kcal",
        protein: "40g Protein",
        desc: "150g seasoned grilled chicken breast served with one cup of cooked rice. A protein-rich meal for muscle recovery.",
    },
    {
        id: 3,
        name: "Snack",
        title: "Greek Yogurt & Nuts",
        image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80",
        calories: "200 kcal",
        protein: "15g Protein",
        desc: "150g of Greek yogurt topped with 20g of mixed nuts. A perfect snack offering healthy fats and probiotics.",
    },
    {
        id: 4,
        name: "Dinner",
        title: "Vegetable Stir-fry",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
        calories: "300 kcal",
        protein: "8g Protein",
        desc: "Mixed vegetables sautéed in olive oil with a small amount of soy sauce. Light, vitamin-rich, and easy to digest.",
    },
];

export default function NutritionPage() {
    const navigation = useNavigation();

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: "absolute", top: 60, left: 20, zIndex: 10 }}>
                    <Feather name="arrow-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Daily Nutrition</Text>
                <Text style={styles.headerSubtitle}>
                    Balanced meals for a healthier you
                </Text>
            </View>

            {/* Stats Summary */}
            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>1,400</Text>
                    <Text style={styles.statLabel}>Calories</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>73g</Text>
                    <Text style={styles.statLabel}>Protein</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>160g</Text>
                    <Text style={styles.statLabel}>Carbs</Text>
                </View>
            </View>

            {/* Meal List */}
            <View style={styles.listContainer}>
                {meals.map((item) => (
                    <View key={item.id} style={styles.card}>
                        {/* Image */}
                        <Image source={{ uri: item.image }} style={styles.image} />

                        {/* Tag */}
                        <View style={styles.mealTag}>
                            <Text style={styles.mealTagText}>{item.name}</Text>
                        </View>

                        {/* Content */}
                        <View style={styles.cardContent}>
                            <Text style={styles.mealTitle}>{item.title}</Text>

                            <View style={styles.metaContainer}>
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>🔥 {item.calories}</Text>
                                </View>
                                <View style={[styles.badge, styles.proteinBadge]}>
                                    <Text style={[styles.badgeText, styles.proteinText]}>💪 {item.protein}</Text>
                                </View>
                            </View>

                            <Text style={styles.description}>{item.desc}</Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Back Button */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.backText}>Back to Home</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8f9fa",
    },
    header: {
        backgroundColor: "#FFA726", // Orange for food theme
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
        color: "#fff",
        fontSize: 16,
        marginTop: 5,
        fontWeight: "600",
        opacity: 0.9,
    },
    statsContainer: {
        flexDirection: "row",
        backgroundColor: "#fff",
        marginHorizontal: 20,
        marginTop: -25,
        borderRadius: 15,
        paddingVertical: 15,
        justifyContent: "space-evenly",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
        elevation: 5,
    },
    statBox: {
        alignItems: "center",
    },
    statValue: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
    },
    statLabel: {
        fontSize: 12,
        color: "#777",
        marginTop: 2,
    },
    divider: {
        width: 1,
        height: 30,
        backgroundColor: "#eee",
    },
    listContainer: {
        padding: 20,
        paddingTop: 30,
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
    mealTag: {
        position: "absolute",
        top: 15,
        left: 15,
        backgroundColor: "rgba(0,0,0,0.7)",
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 8,
    },
    mealTagText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 12,
        textTransform: "uppercase",
    },
    cardContent: {
        padding: 20,
    },
    mealTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 10,
    },
    metaContainer: {
        flexDirection: "row",
        marginBottom: 12,
    },
    badge: {
        backgroundColor: "#FFF3E0",
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginRight: 10,
    },
    proteinBadge: {
        backgroundColor: "#E3F2FD",
    },
    badgeText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#E65100",
    },
    proteinText: {
        color: "#1565C0",
    },
    description: {
        fontSize: 14,
        color: "#666",
        lineHeight: 20,
    },
    backButton: {
        backgroundColor: "#FFA726",
        marginHorizontal: 40,
        marginBottom: 40,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: "center",
        shadowColor: "#FFA726",
        shadowOpacity: 0.4,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
    },
    backText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});
