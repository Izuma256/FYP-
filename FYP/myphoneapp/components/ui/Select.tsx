import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

interface Option {
    label: string;
    value: string;
}

interface SelectProps {
    options: Option[];
    value: string;
    onSelect: (value: string) => void;
    placeholder?: string;
}

export function Select({ options, value, onSelect, placeholder }: SelectProps) {
    const [modalVisible, setModalVisible] = useState(false);

    const selectedOption = options.find((opt) => opt.value === value);

    return (
        <>
            <TouchableOpacity
                style={styles.input}
                onPress={() => setModalVisible(true)}
            >
                <Text style={[styles.text, !selectedOption && styles.placeholder]}>
                    {selectedOption ? selectedOption.label : placeholder}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>{placeholder}</Text>
                            <FlatList
                                data={options}
                                keyExtractor={(item) => item.value}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.option,
                                            item.value === value && styles.selectedOption,
                                        ]}
                                        onPress={() => {
                                            onSelect(item.value);
                                            setModalVisible(false);
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                item.value === value && styles.selectedOptionText,
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                        {item.value === value && (
                                            <Ionicons name="checkmark" size={20} color="white" />
                                        )}
                                    </TouchableOpacity>
                                )}
                            />
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.closeButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 12,
        marginBottom: 15,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "white",
    },
    text: {
        fontSize: 16,
        color: "#000",
    },
    placeholder: {
        color: "#999",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        padding: 20,
    },
    modalContent: {
        backgroundColor: "white",
        borderRadius: 15,
        padding: 20,
        maxHeight: "60%",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 15,
        textAlign: "center",
        color: "#333",
    },
    option: {
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderRadius: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    selectedOption: {
        backgroundColor: "#0fe53a",
    },
    optionText: {
        fontSize: 16,
        color: "#333",
    },
    selectedOptionText: {
        color: "white",
        fontWeight: "bold",
    },
    closeButton: {
        marginTop: 15,
        padding: 15,
        alignItems: "center",
    },
    closeButtonText: {
        color: "#d9534f",
        fontSize: 16,
        fontWeight: "bold",
    },
});
