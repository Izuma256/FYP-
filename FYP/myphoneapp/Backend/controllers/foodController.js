const FoodScanHistory = require("../models/FoodScanHistory");
const FoodHistory = require("../models/FoodHistory");
const { GoogleGenAI, Type } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const foodNutritionSchema = {
    type: Type.OBJECT,
    properties: {
        foodName: { type: Type.STRING },
        calories: { type: Type.INTEGER },
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fats: { type: Type.NUMBER },
        fiber: { type: Type.NUMBER },
        sugar: { type: Type.NUMBER },
    },
};

const analyzeFoodWithGemini = async (foodInput) => {
    const prompt = `Estimate nutritional values for a typical single serving of: "${foodInput}". Return realistic approximate numbers for calories (kcal) and protein, carbs, fats, fiber, and sugar (all in grams except calories).`;

    const aiResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: foodNutritionSchema,
        },
    });

    const result = JSON.parse(aiResponse.text);
    return {
        foodName: result.foodName || foodInput,
        calories: result.calories || 0,
        protein: result.protein || 0,
        carbs: result.carbs || 0,
        fats: result.fats || 0,
        fiber: result.fiber || 0,
        sugar: result.sugar || 0,
    };
};

const scanFood = async (req, res, next) => {
    try {
        const email = req.user ? req.user.email : null;
        let userId = email || "guest";

        if (!req.file) {
            return res.status(400).send({ status: "error", error: "No image provided" });
        }

        const imagePart = {
            inlineData: {
                data: req.file.buffer.toString("base64"),
                mimeType: req.file.mimetype
            }
        };

        const prompt = "Analyze this image of food. Identify the main food item(s) and provide the estimated calories as a number, macros (protein, carbs, fats with 'g' suffix), your confidence level in this assessment (high, medium, low), and a helpful recommendation or feedback about the meal.";

        const aiResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [imagePart, prompt],
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        foodName: { type: Type.STRING },
                        estimatedCalories: { type: Type.INTEGER },
                        macros: {
                            type: Type.OBJECT,
                            properties: {
                                protein: { type: Type.STRING },
                                carbs: { type: Type.STRING },
                                fats: { type: Type.STRING }
                            }
                        },
                        confidence: { type: Type.STRING },
                        recommendation: { type: Type.STRING }
                    }
                }
            }
        });

        const geminiResult = JSON.parse(aiResponse.text);

        const scanEntry = await FoodScanHistory.create({
            userId,
            foodName: geminiResult.foodName || "Unknown Food",
            estimatedCalories: geminiResult.estimatedCalories || 0,
            macros: geminiResult.macros || { protein: "0g", carbs: "0g", fats: "0g" },
            confidence: geminiResult.confidence || "medium",
            recommendation: geminiResult.recommendation || "No recommendation."
        });

        res.send({ status: "ok", data: scanEntry });
    } catch (error) {
        next(error);
    }
};

const analyzeNutrition = async (req, res, next) => {
    try {
        const { foodInput } = req.body;
        if (!foodInput || !foodInput.trim()) {
            return res.status(400).send({ status: "error", error: "Please provide food input." });
        }

        const nutrition = await analyzeFoodWithGemini(foodInput.trim());
        res.send({ status: "ok", data: nutrition });
    } catch (error) {
        next(error);
    }
};

const parseMacroValue = (value) => {
    if (typeof value === "number" && !isNaN(value)) return value;
    if (typeof value === "string") {
        const parsed = parseFloat(value.replace(/[^0-9.]/g, ""));
        return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
};

const logMealFromScan = async (req, res, next) => {
    try {
        const { foodName, calories, protein, carbs, fats, fiber, sugar } = req.body;
        const userId = req.user.email;

        if (!foodName || calories == null) {
            return res.status(400).send({ status: "error", error: "Missing meal data to log." });
        }

        const newHistory = await FoodHistory.create({
            userId,
            foodName,
            calories: Number(calories) || 0,
            protein: parseMacroValue(protein),
            carbs: parseMacroValue(carbs),
            fats: parseMacroValue(fats),
            fiber: parseMacroValue(fiber),
            sugar: parseMacroValue(sugar),
        });

        res.send({ status: "ok", data: newHistory });
    } catch (error) {
        next(error);
    }
};

const getFoodHistory = async (req, res, next) => {
    try {
        const userId = req.user.email;
        
        // Reset calories daily by only fetching today's entries
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const history = await FoodHistory.find({ 
            userId,
            createdAt: { $gte: startOfDay }
        }).sort({ createdAt: -1 });
        
        res.send({ status: "ok", data: history });
    } catch (error) {
        next(error);
    }
};

module.exports = { scanFood, analyzeNutrition, logMealFromScan, getFoodHistory };
