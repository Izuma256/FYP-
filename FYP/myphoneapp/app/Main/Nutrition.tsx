import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { API_URL, CLOUDINARY_CLOUD_NAME } from "../../constants/config";
import cloudinaryMap from "../../constants/cloudinary_map.json";

const { width } = Dimensions.get("window");

const FOOD_FALLBACKS: Record<string, string> = {
    // Vegetarian fallbacks
    'veg_breakfast': 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=800&q=80',
    'veg_mid_morning_snack': 'https://images.unsplash.com/photo-1596560548464-f01068e61a57?w=800&q=80',
    'veg_lunch': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
    'veg_evening_snack': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
    'veg_dinner': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
    'veg_before_bed': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&q=80',

    // Non-vegetarian fallbacks
    'non_veg_breakfast': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',
    'non_veg_mid_morning_snack': 'https://images.unsplash.com/photo-1610970881699-44a5587caaec?w=800&q=80',
    'non_veg_lunch': 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=800&q=80',
    'non_veg_evening_snack': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
    'non_veg_dinner': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80',
    'non_veg_before_bed': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&q=80',

    // Universal fallback
    'default': 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=80',
};

const getCloudinaryFoodUrl = (dietType: string, mealKey: string) => {
    const formattedDiet = (dietType || 'veg').toLowerCase().replace('-', '_');
    const formattedMeal = mealKey.toLowerCase().trim();
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/foods/${formattedDiet}_${formattedMeal}.jpg`;
};

const getDynamicFoodUrl = (foodName: string) => {
    if (!foodName) return null;
    
    let lowerName = foodName.toLowerCase().trim();
    
    // Smart overrides for food names
    if (lowerName.includes('milk') && !lowerName.includes('oats')) {
        return (cloudinaryMap as any).foods['milk'];
    } else if (lowerName.includes('paneer')) {
        lowerName = 'paneer';
    } else if (lowerName.includes('smoothie')) {
        lowerName = 'smoothie';
    }
    
    // 1. Try exact matches first
    for (const key of Object.keys((cloudinaryMap as any).foods || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (lowerName === cleanKey) {
            return (cloudinaryMap as any).foods[key];
        }
    }
    for (const key of Object.keys((cloudinaryMap as any).workouts || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (lowerName === cleanKey) {
            return (cloudinaryMap as any).workouts[key];
        }
    }
    
    // 2. Try subset matches (e.g., "low fat milk" contains "milk")
    for (const key of Object.keys((cloudinaryMap as any).foods || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (lowerName.includes(cleanKey)) {
            return (cloudinaryMap as any).foods[key];
        }
    }
    for (const key of Object.keys((cloudinaryMap as any).workouts || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (lowerName.includes(cleanKey)) {
            return (cloudinaryMap as any).workouts[key];
        }
    }
    
    // 3. Fallback: Bidirectional matches
    for (const key of Object.keys((cloudinaryMap as any).foods || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (cleanKey.includes(lowerName)) {
            return (cloudinaryMap as any).foods[key];
        }
    }
    for (const key of Object.keys((cloudinaryMap as any).workouts || {})) {
        const cleanKey = key.replace(/_/g, ' ');
        if (cleanKey.includes(lowerName)) {
            return (cloudinaryMap as any).workouts[key];
        }
    }
    
    return null;
};

interface NutritionImageProps {
  dietType: string;
  mealKey: string;
  foodItemName?: string;
  style: any;
}

const NutritionImage: React.FC<NutritionImageProps> = ({ dietType, mealKey, foodItemName, style }) => {
  const dynamicUrl = foodItemName ? getDynamicFoodUrl(foodItemName) : null;
  const primaryUrl = dynamicUrl || getCloudinaryFoodUrl(dietType, mealKey);
  const [imageSrc, setImageSrc] = useState<string>(primaryUrl);
  const [hasError, setHasError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setImageSrc(primaryUrl);
    setHasError(false);
    setLoading(true);
  }, [primaryUrl]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      const diet = (dietType || 'veg').toLowerCase().replace('-', '_');
      const meal = mealKey.toLowerCase();
      const lookupKey = `${diet}_${meal}`;
      const fallbackUrl = FOOD_FALLBACKS[lookupKey] || FOOD_FALLBACKS.default;
      setImageSrc(fallbackUrl);
    }
  };

  return (
    <View style={[style, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#fed7aa', overflow: 'hidden' }]}>
      <Image
        source={{ uri: imageSrc }}
        style={[StyleSheet.absoluteFill, { resizeMode: 'cover' }]}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={handleError}
      />
      {loading && (
        <ActivityIndicator size="small" color="#0F766E" />
      )}
    </View>
  );
};




export default function NutritionPage() {
    const navigation = useNavigation();
    const router = useRouter();

    const [foodInput, setFoodInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [analyzedFood, setAnalyzedFood] = useState<any>(null);
    const [addingFood, setAddingFood] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    const [nutritionPlan, setNutritionPlan] = useState<any>(null);

    const fetchNutritionPlan = useCallback(async () => {
        const token = await AsyncStorage.getItem("token") || "guest";
        if (token !== "guest") {
            try {
                const res = await fetch(`${API_URL}/user/nutrition`, {
                    headers: { Authorization: token }
                });

                const text = await res.text();

                try {
                    const data = JSON.parse(text);
                    if (data.status === "ok") {
                        setNutritionPlan(data.data);
                    }
                } catch (parseErr) {
                    console.error("Not JSON! URL was:", `${API_URL}/user/nutrition`, "Response:", text.substring(0, 50));
                }
            } catch (err) {
                console.error("Failed to fetch nutrition plan network:", err);
            }
        }
    }, []);

    const fetchHistory = useCallback(async () => {
        const token = await AsyncStorage.getItem("token");
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/nutrition/history`, {
                headers: { Authorization: token },
            });
            const text = await res.text();
            const data = JSON.parse(text);
            if (data.status === "ok") {
                setHistory(data.data);
            }
        } catch (err) {
            console.error("Failed to fetch nutrition history:", err);
        }
    }, []);

    useEffect(() => {
        fetchNutritionPlan();
    }, [fetchNutritionPlan]);

    useFocusEffect(
        useCallback(() => {
            fetchHistory();
        }, [fetchHistory])
    );

    const handleAnalyzeFood = async () => {
        if (!foodInput.trim()) {
            router.push("/Main/FoodScanner" as any);
            return;
        }
        setLoading(true);
        setAnalyzedFood(null);
        const token = await AsyncStorage.getItem("token");
        if (!token) {
            Alert.alert("Sign in required", "Please log in to search for food.");
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`${API_URL}/nutrition/analyze`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token,
                },
                body: JSON.stringify({ foodInput: foodInput.trim() }),
            });
            const text = await res.text();
            let data: { status?: string; error?: string; data?: any };
            try {
                data = JSON.parse(text);
            } catch {
                Alert.alert("Server error", "Could not read the server response. Is the backend running?");
                return;
            }
            if (res.ok && data.status === "ok") {
                setAnalyzedFood(data.data);
            } else {
                Alert.alert("Could not analyze food", data.error || "Please try a different name.");
            }
        } catch (err: any) {
            Alert.alert("Error", err.message || "Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmAdd = async () => {
        if (!analyzedFood) return;
        setAddingFood(true);
        const token = await AsyncStorage.getItem("token");
        if (!token) {
            Alert.alert("Sign in required", "Please log in to add food to your daily intake.");
            setAddingFood(false);
            return;
        }
        try {
            const res = await fetch(`${API_URL}/nutrition/log-meal`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token,
                },
                body: JSON.stringify({
                    foodName: analyzedFood.foodName,
                    calories: analyzedFood.calories,
                    protein: analyzedFood.protein,
                    carbs: analyzedFood.carbs,
                    fats: analyzedFood.fats,
                    fiber: analyzedFood.fiber,
                    sugar: analyzedFood.sugar,
                }),
            });
            const text = await res.text();
            let data: { status?: string; error?: string; data?: any };
            try {
                data = JSON.parse(text);
            } catch {
                Alert.alert("Server error", "Could not read the server response.");
                return;
            }
            if (res.ok && data.status === "ok") {
                setHistory([data.data, ...history]);
                setAnalyzedFood(null);
                setFoodInput("");
            } else {
                Alert.alert("Could not add food", data.error || "Please try again.");
            }
        } catch (err: any) {
            Alert.alert("Error", err.message || "Could not connect to the server.");
        } finally {
            setAddingFood(false);
        }
    };

    const handleDismissResult = () => {
        setAnalyzedFood(null);
    };

    // Dynamic Computations
    const calculateTotal = (key: string) => {
        return history.reduce((sum, item) => {
            const val = parseFloat(item[key]);
            if (!isNaN(val)) return sum + val;

            // For mock string cases like "20g"
            if (typeof item[key] === 'string') {
                const parsed = parseFloat(item[key].replace(/[^0-9.]/g, ''));
                if (!isNaN(parsed)) return sum + parsed;
            }
            return sum;
        }, 0).toFixed(0);
    };

    const totalCalories = calculateTotal('calories') || '0';
    const totalProtein = calculateTotal('protein') || '0';
    const totalCarbs = calculateTotal('carbs') || '0';

    let maxTargetCalories = 0;
    if (nutritionPlan && nutritionPlan.daily_calories_range) {
        const parts = nutritionPlan.daily_calories_range.split("-");
        maxTargetCalories = parseInt(parts[parts.length - 1], 10) || 0;
    }

    const remainingCalories = maxTargetCalories > 0 ? (maxTargetCalories - parseInt(totalCalories, 10)) : 0;


    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ position: "absolute", top: 60, left: 20, zIndex: 10 }}>
                    <Feather name="arrow-left" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Daily Nutrition</Text>
                <Text style={styles.headerSubtitle}>
                    Realtime metrics for a healthier you
                </Text>
            </View>

            {/* Stats Summary */}
            <View style={styles.statsContainer}>
                <View style={styles.statBox}>
                    <Text style={[styles.statValue, { color: '#F59E0B' }]}>{maxTargetCalories || "--"}</Text>
                    <Text style={styles.statLabel}>Target</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>{totalCalories}</Text>
                    <Text style={styles.statLabel}>Consumed</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statBox}>
                    <Text style={[styles.statValue, { color: remainingCalories < 0 ? '#ff4444' : '#16A34A' }]}>
                        {maxTargetCalories > 0 ? remainingCalories : "--"}
                    </Text>
                    <Text style={styles.statLabel}>Remaining</Text>
                </View>
            </View>

            {/* Meal List */}
            <View style={styles.listContainer}>
                {nutritionPlan && nutritionPlan.meal_plan ? (
                    <>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' }}>Your Custom Plan</Text>
                        {Object.keys(nutritionPlan.meal_plan).map((mealKey, index) => (
                            <View key={index} style={styles.card}>
                                <NutritionImage 
                                    dietType={nutritionPlan.diet_type} 
                                    mealKey={mealKey} 
                                    foodItemName={nutritionPlan.meal_plan[mealKey] && nutritionPlan.meal_plan[mealKey].length > 0 ? nutritionPlan.meal_plan[mealKey][0] : undefined}
                                    style={styles.image} 
                                />
                                <View style={styles.mealTag}>
                                    <Text style={styles.mealTagText}>{mealKey.replace(/_/g, ' ').toUpperCase()}</Text>
                                </View>
                                <View style={styles.cardContent}>
                                    {nutritionPlan.meal_plan[mealKey].map((foodItem: string, i: number) => (
                                        <Text key={i} style={[styles.description, { marginBottom: 5, color: '#444' }]}>• {foodItem}</Text>
                                    ))}
                                </View>
                            </View>
                        ))}
                    </>
                ) : (
                    <Text style={{ textAlign: "center", color: "#666", marginTop: 20 }}>Loading your personalized meal plan...</Text>
                )}
            </View>

            <View style={{ marginHorizontal: 20, marginBottom: 20 }}>
                <TextInput
                    style={{ backgroundColor: '#fff', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#eee', color: '#111827' }}
                    placeholder="Enter food name to analyze..."
                    placeholderTextColor="#4B5563"
                    value={foodInput}
                    onChangeText={setFoodInput}
                    editable={!loading && !addingFood}
                />
            </View>

            <TouchableOpacity
                style={styles.analyzeButton}
                onPress={handleAnalyzeFood}
                disabled={loading || addingFood}
            >
                <Text style={styles.analyzeText}>
                    {loading ? "Analyzing..." : "Analyze / Scan Food"}
                </Text>
            </TouchableOpacity>

            {loading && (
                <ActivityIndicator size="large" color="#0F766E" style={{ marginTop: 20, marginBottom: 20 }} />
            )}

            {analyzedFood && (
                <>
                    <View style={[styles.card, { marginHorizontal: 20, marginBottom: 16, padding: 20 }]}>
                        <Text style={styles.mealTitle}>Analysis: {analyzedFood.foodName}</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>🔥 Calories: {analyzedFood.calories} kcal</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>💪 Protein: {analyzedFood.protein} g</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>🍞 Carbs: {analyzedFood.carbs} g</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>🥑 Fats: {analyzedFood.fats} g</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>🌾 Fiber: {analyzedFood.fiber} g</Text>
                        <Text style={{ marginBottom: 5, color: '#333' }}>🍬 Sugar: {analyzedFood.sugar} g</Text>
                        <Text style={styles.disclaimerText}>
                            *Estimated values — tap Add to include in your daily intake.
                        </Text>
                    </View>

                    <View style={styles.postSearchActions}>
                        <TouchableOpacity
                            style={styles.goBackButton}
                            onPress={handleDismissResult}
                            disabled={addingFood}
                        >
                            <Text style={styles.goBackButtonText}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.addFoodButton, addingFood && styles.addFoodButtonDisabled]}
                            onPress={handleConfirmAdd}
                            disabled={addingFood}
                        >
                            {addingFood ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.addFoodButtonText}>Add</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            )}


        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8f9fa",
    },
    header: {
        backgroundColor: "#0F766E", // Soothing Teal header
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
        backgroundColor: "#E0F2FE", // Soft blue-teal badge
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
        marginRight: 10,
    },
    proteinBadge: {
        backgroundColor: "#CCFBF1", // Soft teal badge
    },
    badgeText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#0F766E",
    },
    proteinText: {
        color: "#0D9488",
    },
    description: {
        fontSize: 14,
        color: "#666",
        lineHeight: 20,
    },
    analyzeButton: {
        backgroundColor: "#0F766E",
        marginHorizontal: 40,
        marginBottom: 20,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: "center",
        shadowColor: "#0F766E",
        shadowOpacity: 0.4,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 10,
    },
    analyzeText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
    disclaimerText: {
        fontSize: 11,
        color: "#999",
        fontStyle: "italic",
        marginTop: 10,
    },
    postSearchActions: {
        flexDirection: "row",
        marginHorizontal: 20,
        marginBottom: 40,
        gap: 12,
    },
    goBackButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#ddd",
        backgroundColor: "#fff",
    },
    goBackButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#555",
    },
    addFoodButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: "#4CAF50",
    },
    addFoodButtonDisabled: {
        opacity: 0.7,
    },
    addFoodButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});
