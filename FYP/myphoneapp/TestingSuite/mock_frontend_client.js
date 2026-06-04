/**
 * Healthy Mind AI - Frontend Mock API Client Simulator
 * Location: myphoneapp/TestingSuite/mock_frontend_client.js
 * 
 * Purpose: 
 * This file demonstrates and simulates the actual Axios client architecture implemented 
 * in the React Native (Expo) frontend. It mimics how the mobile application securely stores 
 * JWT tokens, appends them to outgoing requests, coordinates guest sessions, and interfaces 
 * with the Express backend.
 * 
 * You can include this code block in your Final Year Project (FYP) Report under:
 * "Section 4.3: Frontend Service Layer & API Integration Architecture"
 */

// Simulated AsyncStorage for React Native environment
const mockAsyncStorage = {
    storage: {},
    async setItem(key, value) {
        this.storage[key] = String(value);
        return null;
    },
    async getItem(key) {
        return this.storage[key] || null;
    },
    async removeItem(key) {
        delete this.storage[key];
        return null;
    },
    async clear() {
        this.storage = {};
        return null;
    }
};

/**
 * Robust mock HTTP client representing an Axios instance
 */
class MockAxiosClient {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.interceptors = {
            request: {
                use: (callback) => {
                    this.requestInterceptor = callback;
                }
            }
        };
        // Register default interceptor
        this.requestInterceptor = (config) => config;
    }

    async request(options) {
        // Apply request interceptor (e.g. inject JWT token from AsyncStorage)
        let config = {
            url: options.url,
            method: options.method || 'GET',
            headers: options.headers || {},
            body: options.body || null
        };
        config = await this.requestInterceptor(config);

        const url = `${this.baseURL}${config.url}`;
        const fetchOptions = {
            method: config.method,
            headers: {
                'Content-Type': 'application/json',
                ...config.headers
            }
        };

        if (config.body && (config.method === 'POST' || config.method === 'PUT')) {
            fetchOptions.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, fetchOptions);
            const data = await response.json();
            
            if (!response.ok) {
                return {
                    status: 'error',
                    statusCode: response.status,
                    error: data.error || 'Network request failed'
                };
            }
            return data;
        } catch (error) {
            return {
                status: 'error',
                error: `Network Error: ${error.message}`
            };
        }
    }

    async get(url, headers = {}) {
        return this.request({ method: 'GET', url, headers });
    }

    async post(url, body, headers = {}) {
        return this.request({ method: 'POST', url, body, headers });
    }
}

// 1. Initialize API Client with Backend URL
const API_URL = 'http://localhost:5001';
const apiClient = new MockAxiosClient(API_URL);

// 2. Setup Request Interceptor for Automatic JWT Token Injection
apiClient.interceptors.request.use(async (config) => {
    const token = await mockAsyncStorage.getItem('userToken');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
});

// 3. Modular API Service Endpoints (Simulating app/services/api.js)
const HealthyMindAPI = {
    // Auth Services
    auth: {
        async signup(name, email, password, mobile) {
            const res = await apiClient.post('/signup', { name, email, password, mobile });
            if (res.status === 'ok' && res.data) {
                await mockAsyncStorage.setItem('userToken', res.data);
            }
            return res;
        },

        async login(email, password) {
            const res = await apiClient.post('/login-user', { email, password });
            if (res.status === 'ok' && res.data) {
                await mockAsyncStorage.setItem('userToken', res.data);
            }
            return res;
        },

        async logout() {
            await mockAsyncStorage.removeItem('userToken');
            return { status: 'ok', message: 'Logged out successfully' };
        }
    },

    // User Services
    user: {
        async getProfile() {
            return await apiClient.get('/userdata');
        },

        async submitOnboarding(profileData) {
            // profileData: { age, gender, height, weight, goal, activityLevel }
            return await apiClient.post('/user/onboarding', profileData);
        }
    },

    // Workout Recommendation Services
    workouts: {
        async getRecommendedWorkouts() {
            return await apiClient.get('/user/workouts');
        },

        async logWorkoutCompletion(date, status = 'completed') {
            // date format: YYYY-MM-DD
            return await apiClient.post('/workout/complete', { date, status });
        },

        async getWorkoutHistory() {
            return await apiClient.get('/workout/history');
        }
    },

    // Food & Nutrition AI Scanner Services
    nutrition: {
        async analyzeTextMeal(foodInput) {
            return await apiClient.post('/nutrition/analyze', { foodInput });
        },

        async logScannedMeal(mealData) {
            // mealData: { foodName, calories, protein, carbs, fats, fiber, sugar }
            return await apiClient.post('/nutrition/log-meal', mealData);
        },

        async getTodayNutritionHistory() {
            return await apiClient.get('/nutrition/history');
        }
    },

    // AI Chatbot Helper Services
    chatbot: {
        async sendMessage(message) {
            return await apiClient.post('/chatbot/chat', { message });
        }
    }
};

module.exports = {
    HealthyMindAPI,
    mockAsyncStorage,
    apiClient
};
