
import { GoogleGenAI } from "@google/genai";
import { DayPlan, UserProfile, MealType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMealPlan = async (profile: UserProfile, calculatedTdee: number): Promise<DayPlan> => {
  const modelId = "gemini-2.5-flash";
  
  const languageStr = profile.language === 'en' ? 'English' : 'Traditional Chinese';
  const mealType = profile.mealType;

  const dailyTarget = profile.customCalories || calculatedTdee;
  let specificTargetCalories = dailyTarget;
  
  let mealInstruction = "Task: Create a 1-day takeout meal plan (Breakfast, Lunch, Dinner). For EACH meal, provide 3 DISTINCT OPTIONS (Option 1, 2, 3).";
  
  if (mealType === MealType.ALL_DAY) {
      specificTargetCalories = dailyTarget;
  } else {
      specificTargetCalories = dailyTarget;
      if (mealType === MealType.BREAKFAST) mealInstruction = "Task: Create ONLY Breakfast options (3 choices). Lunch and Dinner must be empty arrays.";
      if (mealType === MealType.LUNCH) mealInstruction = "Task: Create ONLY Lunch options (3 choices). Breakfast and Dinner must be empty arrays.";
      if (mealType === MealType.DINNER) mealInstruction = "Task: Create ONLY Dinner options (3 choices). Breakfast and Lunch must be empty arrays.";
  }

  let tools: any[] = [];
  let toolConfig = {};
  let locationContext = "";

  if (profile.latitude && profile.longitude) {
      // Consolidate tools
      tools = [{ googleMaps: {}, googleSearch: {} }]; 
      toolConfig = {
          retrievalConfig: {
              latLng: {
                  latitude: profile.latitude,
                  longitude: profile.longitude
              }
          }
      };
      locationContext = `
        CRITICAL LOCATION RULE (COORDINATE PRIORITY):
        - The user is located EXACTLY at Coordinates: ${profile.latitude}, ${profile.longitude}.
        - SEARCH RADIUS: ${profile.searchRadius}.
        - IGNORE the text district name "${profile.specificLocation}" if it conflicts with the coordinates.
        - YOU MUST find restaurants physically closest to these coordinates.
      `;
  } else {
      tools = [{ googleSearch: {} }];
      locationContext = `Location: "${profile.district} ${profile.specificLocation}" (${profile.searchRadius}).`;
  }

  const priceReference = `
    [2024 HK Takeout Price Reference Table]
    - Chain Fast Food (Cafe de Coral, Fairwood, Maxim's): Baked Rice ($55-68), BBQ Rice ($52-62), Breakfast Set ($38-45).
    - Cha Chaan Teng: Set Meal ($55-65), Fried Noodles/Rice ($62-75), Sandwich/Toast Set ($35-45), Iced Drink (+$3-9).
    - Noodles (TamJai/SamGor): 2 Toppings ($48-58), Small Snacks ($25-38).
    - Western/Cafe: Pasta ($65-95), Salad ($55-85), Coffee ($35-50).
    - Japanese (Yoshinoya/Sushiro): Beef Bowl ($48-58), Sushi Set ($70-120).
    - Thai/Viet: Chicken Rice ($65-78), Pho ($58-68).
    - Local Estates (Cheap Eats): Rice Dishes ($45-55).
  `;

  const prompt = `
    Role: Strict Hong Kong Nutritionist & Local Guide.
    ${mealInstruction}
    Target Total Calories (for the main selection): ~${specificTargetCalories} kcal.
    Language: Output EVERYTHING in ${languageStr}.
    
    CRITICAL CALORIE & PRICE RULES:
    1. "Baked Pork Chop Rice" ~1100+ kcal.
    2. "Dry Fried Beef Noodles" ~1000+ kcal.
    3. "Iced Lemon Tea" ~140 kcal.
    4. USE the following Price Table for estimates. Do NOT underestimate prices.
    ${priceReference}
    
    CRITICAL DIVERSITY RULE (VERY IMPORTANT):
    - For ANY given meal category (e.g., Breakfast), the 3 options MUST come from 3 DIFFERENT RESTAURANTS.
    - Example: Option 1 from "Cafe de Coral", Option 2 from "TamJai", Option 3 from "Local Cha Chaan Teng".
    - DO NOT repeat the same restaurant name for Option 1, 2, and 3.
    
    FALLBACK STRATEGY (NO EMPTY RESULTS):
    - If specific famous restaurants are scarce or closed in the small radius, you MUST recommend GENERIC options located nearby.
    - E.g., "Nearby Cha Chaan Teng", "Local Estate Noodle Shop", "Small Coffee Shop nearby".
    - DO NOT return empty arrays. ALWAYS provide 3 distinct options, even if generic.

    CRITICAL RULES:
    1. ${locationContext}
    2. VERIFY existence via Google Maps.
    3. URL HANDLING: Leave "url" blank. I will generate it algorithmically.
    4. TRANSLATION: Translate dish names/descriptions to English if Language is English.
    
    FORMAT REQUIREMENTS:
    - JSON Object.
    - "ingredients": Array of strings.
    - "breakfast", "lunch", "dinner": MUST BE ARRAYS of 3 objects each.
    - Numbers must be integers (Math.round).
    
    JSON Structure:
    {
      "breakfast": [
         { "name": "...", "restaurant": "...", "calories": 0, "price": 0, "description": "...", "ingredients": ["..."], "macros": { "protein": 0, "carbs": 0, "fat": 0, "fiber": 0 } },
         { ... },
         { ... }
      ],
      "lunch": [ ... ],
      "dinner": [ ... ],
      "tips": "..."
    }
  `;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      tools: tools,
      toolConfig: toolConfig,
    },
  });

  let text = response.text || "{}";
  text = text.replace(/```json/g, '').replace(/```/g, '').trim();

  let parsedData: any = {};
  try {
      parsedData = JSON.parse(text);
  } catch (e) {
      console.error("Failed to parse JSON", e);
      parsedData = { breakfast: [], lunch: [], dinner: [], tips: "Sorry, could not generate plan." };
  }

  const enhanceMeal = (meal: any) => {
      if (!meal) return null;
      const safeRound = (num: any) => Math.round(Number(num) || 0);
      
      let safeIngredients: string[] = [];
      if (Array.isArray(meal.ingredients)) {
          safeIngredients = meal.ingredients.map((i: any) => {
              if (typeof i === 'object') return i.item || i.name || '';
              return String(i);
          }).filter((s: string) => s !== '');
      }

      // Algorithmic URL Generation to prevent Hallucinations
      const locationTerm = profile.specificLocation || profile.district;
      const searchQuery = `${meal.restaurant} ${locationTerm} Hong Kong`;
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
      
      return {
          ...meal,
          calories: safeRound(meal.calories),
          price: safeRound(meal.price),
          ingredients: safeIngredients,
          url: mapsUrl, 
          macros: {
              protein: safeRound(meal.macros?.protein),
              carbs: safeRound(meal.macros?.carbs),
              fat: safeRound(meal.macros?.fat),
              fiber: safeRound(meal.macros?.fiber),
          }
      };
  };

  const processMealArray = (meals: any) => {
      if (!Array.isArray(meals)) return [];
      return meals.map(m => enhanceMeal(m)).filter(Boolean);
  };

  const dayPlan: DayPlan = {
      breakfast: processMealArray(parsedData.breakfast),
      lunch: processMealArray(parsedData.lunch),
      dinner: processMealArray(parsedData.dinner),
      totalCalories: 0, 
      totalPrice: 0,
      totalMacros: { protein: 0, carbs: 0, fat: 0, fiber: 0 },
      tips: parsedData.tips || "",
      sources: [] 
  };

  return dayPlan;
};
