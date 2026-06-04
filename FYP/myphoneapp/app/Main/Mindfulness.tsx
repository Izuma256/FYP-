import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Brain, Sparkles, Wind } from "lucide-react-native";
import React, { useEffect, useState } from "react";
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
        time: "5 mins",
        icon: <Wind size={20} color="#0F766E" />,
        instructions:
            "Inhale for 4 seconds, hold for 4 seconds, exhale for 4 seconds, and hold empty for 4 seconds. Repeat. This helps clear your mind and reduce stress quickly.",
    },
    {
        id: 2,
        name: "Body Scan Meditation",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=80",
        time: "5 mins",
        icon: <Brain size={20} color="#0F766E" />,
        instructions:
            "Lie down. Focus your attention slowly on each part of your body, starting from your toes and moving up to your head. Notice any tension and consciously relax those areas.",
    },
    {
        id: 3,
        name: "4-7-8 Breathing",
        image: "https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=600&q=80",
        time: "5 mins",
        icon: <Wind size={20} color="#0F766E" />,
        instructions:
            "Breathe in quietly through your nose for 4 seconds. Hold your breath for 7 seconds. Exhale completely through your mouth, making a whoosh sound, for 8 seconds.",
    },
    {
        id: 4,
        name: "Mindful Observation",
        image: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=600&q=80",
        time: "5 mins",
        icon: <Sparkles size={20} color="#0F766E" />,
        instructions:
            "Choose a natural object (a flower, tree, or insect) and focus all your attention on it for one to two minutes. Notice everything you can about it without judging it.",
    },
];

export default function MindfulnessPage() {
    const navigation = useNavigation();

    // Timer and Session States
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [activeTechnique, setActiveTechnique] = useState<any>(null);
    const [timeLeft, setTimeLeft] = useState(300); // 5 mins in seconds (300s)
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        let interval: any;
        if (isFocusMode && isPlaying && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsPlaying(false);
        }
        return () => clearInterval(interval);
    }, [isFocusMode, isPlaying, timeLeft]);

    const startSession = (technique: any) => {
        setActiveTechnique(technique);
        setTimeLeft(300); // Initialize with 5 mins
        setIsPlaying(true);
        setIsFocusMode(true);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    if (isFocusMode && activeTechnique) {
        return (
            <View style={styles.focusContainer}>
                <View style={styles.focusTopBar}>
                    <TouchableOpacity onPress={() => setIsFocusMode(false)} style={styles.focusBackBtn}>
                        <Feather name="arrow-left" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.focusBarTitle}>{activeTechnique.name}</Text>
                    <View style={{ width: 24 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.focusScrollContent}>
                    <Image source={{ uri: activeTechnique.image }} style={styles.focusImage} />

                    <View style={styles.timerCircleContainer}>
                        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
                        <Text style={styles.timerSubText}>Remaining</Text>
                    </View>

                    <View style={styles.controlsRow}>
                        <TouchableOpacity
                            style={styles.resetBtn}
                            onPress={() => {
                                setTimeLeft(300);
                                setIsPlaying(false);
                            }}
                        >
                            <Feather name="refresh-cw" size={20} color="#0F766E" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.playPauseBtn}
                            onPress={() => setIsPlaying(!isPlaying)}
                        >
                            <Feather name={isPlaying ? "pause" : "play"} size={28} color="#fff" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.completeBtn}
                            onPress={() => {
                                setIsFocusMode(false);
                                setIsPlaying(false);
                            }}
                        >
                            <Feather name="check" size={20} color="#0F766E" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.focusCard}>
                        <View style={styles.instructionHeader}>
                            <Feather name="info" size={18} color="#0F766E" style={{ marginRight: 8 }} />
                            <Text style={styles.instructionTitle}>Instructions</Text>
                        </View>
                        <Text style={styles.focusInstructions}>{activeTechnique.instructions}</Text>
                    </View>
                </ScrollView>
            </View>
        );
    }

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

                            {/* Start Session Button */}
                            <TouchableOpacity
                                style={styles.startSessionBtn}
                                onPress={() => startSession(item)}
                            >
                                <Feather name="play" size={16} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.startSessionText}>Start 5 Min Session</Text>
                            </TouchableOpacity>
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
        backgroundColor: "#F8FAFC",
    },
    header: {
        backgroundColor: "#0F766E",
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
        color: "#CCFBF1",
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
        backgroundColor: "#CCFBF1",
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginRight: 10,
    },
    badgeText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0F766E",
    },
    instructionContainer: {
        backgroundColor: "#f8fafc",
        padding: 15,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: "#0F766E",
        marginBottom: 15,
    },
    instructions: {
        fontSize: 15,
        lineHeight: 24,
        color: "#555",
    },
    startSessionBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#14B8A6",
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: "#14B8A6",
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 2,
    },
    startSessionText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
    backButton: {
        backgroundColor: "#0F766E",
        marginHorizontal: 40,
        marginBottom: 40,
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: "center",
        shadowColor: "#0F766E",
        shadowOpacity: 0.4,
        shadowOffset: { width: 0, height: 5 },
        shadowRadius: 10,
    },
    backText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
    // Focus Mode Styles
    focusContainer: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    focusTopBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#0F766E",
        paddingTop: 60,
        paddingBottom: 15,
        paddingHorizontal: 20,
    },
    focusBackBtn: {
        padding: 8,
    },
    focusBarTitle: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "700",
    },
    focusScrollContent: {
        alignItems: "center",
        paddingBottom: 100,
    },
    focusImage: {
        width: "100%",
        height: 220,
        resizeMode: "cover",
    },
    timerCircleContainer: {
        width: 180,
        height: 180,
        borderRadius: 90,
        borderWidth: 4,
        borderColor: "#0F766E",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 30,
        backgroundColor: "#fff",
        shadowColor: "#0F766E",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 12,
        elevation: 4,
    },
    timerText: {
        fontSize: 40,
        fontWeight: "800",
        color: "#0F766E",
    },
    timerSubText: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 4,
        fontWeight: "500",
    },
    controlsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 30,
    },
    playPauseBtn: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#0F766E",
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 20,
        shadowColor: "#0F766E",
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 5,
    },
    resetBtn: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: "#0F766E",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    completeBtn: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: "#0F766E",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    focusCard: {
        width: width * 0.9,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
        elevation: 2,
    },
    instructionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    instructionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },
    focusInstructions: {
        fontSize: 16,
        lineHeight: 24,
        color: "#4B5563",
    },
});
