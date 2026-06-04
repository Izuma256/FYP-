const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const chatWithGemini = async (req, res, next) => {
    try {
        const { message, history = [] } = req.body;
        
        if (!message) {
            return res.status(400).send({ status: "error", error: "Message is required." });
        }

        const systemInstruction = "You are a helpful, encouraging fitness and workout expert. Keep your answers relatively concise, focusing on fitness, workouts, diets, and mindfulness. Be motivational.";

        // Construct contents array with history
        const contents = [];
        for (const msg of history) {
            contents.push({
                role: msg.role === "user" ? "user" : "model",
                parts: [{ text: msg.text }]
            });
        }
        
        // Add current user message
        contents.push({
            role: "user",
            parts: [{ text: message }]
        });

        const aiResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        res.send({ status: "ok", data: { text: aiResponse.text } });
    } catch (error) {
        console.error("Chatbot Error:", error);
        next(error);
    }
};

module.exports = { chatWithGemini };
