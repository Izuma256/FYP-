import { API_URL } from "@/constants/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { ArrowLeft, Send } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Chatbot() {
    const router = useRouter();
    const [messages, setMessages] = useState<{role: string, text: string}[]>([{ role: "model", text: "Hi there! I'm your AI fitness coach. How can I help you reach your goals today?" }]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = input.trim();
        setInput("");
        setMessages(prev => [...prev, { role: "user", text: userMsg }]);
        setLoading(true);

        try {
            const token = await AsyncStorage.getItem("token");
            const res = await axios.post(`${API_URL}/chatbot/chat`, {
                message: userMsg,
                history: messages.slice(1) // Send all previous messages except the initial greeting
            }, {
                headers: { Authorization: token }
            });

            if (res.data.status === "ok") {
                setMessages(prev => [...prev, { role: "model", text: res.data.data.text }]);
            }
        } catch (error) {
            console.error("Chat API error:", error);
            setMessages(prev => [...prev, { role: "model", text: "Sorry, I'm having trouble connecting right now. Please try again later!" }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView 
            style={styles.container} 
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
            {/* Header */}
            <LinearGradient colors={['#14B8A6', '#0F766E']} style={styles.headerGradient}>
                <SafeAreaView edges={['top']} style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ArrowLeft color="#fff" size={24} />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>AI Fitness Coach</Text>
                        <Text style={styles.headerSubtitle}>Online</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Chat Area */}
            <ScrollView 
                ref={scrollViewRef}
                style={styles.chatArea} 
                contentContainerStyle={{ padding: 15 }}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map((msg, idx) => (
                    <View key={idx}>
                        {msg.role === "user" ? (
                            <LinearGradient colors={['#14B8A6', '#0F766E']} style={[styles.messageBubble, styles.userBubble]}>
                                <Text style={[styles.messageText, styles.userText]}>
                                    {msg.text}
                                </Text>
                            </LinearGradient>
                        ) : (
                            <View style={[styles.messageBubble, styles.modelBubble]}>
                                <Text style={[styles.messageText, styles.modelText]}>
                                    {msg.text}
                                </Text>
                            </View>
                        )}
                    </View>
                ))}
                {loading && (
                    <View style={[styles.messageBubble, styles.modelBubble, { width: 60, alignItems: 'center' }]}>
                        <ActivityIndicator size="small" color="#0F766E" />
                    </View>
                )}
            </ScrollView>

            {/* Input Area */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Ask about workouts, diet..."
                    placeholderTextColor="#4B5563"
                    value={input}
                    onChangeText={setInput}
                    onSubmitEditing={sendMessage}
                    returnKeyType="send"
                />
                <TouchableOpacity onPress={sendMessage} disabled={loading || !input.trim()}>
                    <LinearGradient colors={['#14B8A6', '#0F766E']} style={[styles.sendButton, (loading || !input.trim()) && {opacity: 0.6}]}>
                        <Send size={20} color="#fff" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5", 
    },
    headerGradient: {
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 15,
        paddingHorizontal: 20,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20,
        zIndex: 10,
    },
    headerTitle: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "800",
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
        marginTop: 2,
        opacity: 0.8,
    },
    chatArea: {
        flex: 1,
    },
    messageBubble: {
        maxWidth: "82%",
        padding: 14,
        borderRadius: 22,
        marginBottom: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    userBubble: {
        alignSelf: "flex-end",
        borderBottomRightRadius: 6,
    },
    modelBubble: {
        alignSelf: "flex-start",
        backgroundColor: "#fff",
        borderBottomLeftRadius: 6,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    messageText: {
        fontSize: 15.5,
        lineHeight: 23,
    },
    userText: {
        color: "#fff",
        fontWeight: "500",
    },
    modelText: {
        color: "#1F2937",
    },
    inputContainer: {
        flexDirection: "row",
        padding: 12,
        paddingBottom: Platform.OS === 'ios' ? 20 : 12,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 10,
        alignItems: "center",
    },
    input: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 25,
        fontSize: 16,
        color: "#111827",
    },
    sendButton: {
        width: 46,
        height: 46,
        borderRadius: 23,
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 12,
        elevation: 3,
        shadowColor: "#0F766E",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
});
