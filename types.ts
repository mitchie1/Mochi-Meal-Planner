
export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export enum ActivityLevel {
  SEDENTARY = 'SEDENTARY', // Little or no exercise
  LIGHT = 'LIGHT', // Light exercise 1-3 days/week
  MODERATE = 'MODERATE', // Moderate exercise 3-5 days/week
  ACTIVE = 'ACTIVE', // Hard exercise 6-7 days/week
}

export enum MealType {
  ALL_DAY = 'ALL_DAY',
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
}

export type Language = 'zh' | 'en';

export interface UserProfile {
  gender: Gender;
  age: number;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  district: string;
  specificLocation: string;
  latitude?: number;
  longitude?: number;
  searchRadius: string;
  budget: number;
  customCalories: number | null;
  language: Language;
  mealType: MealType;
}

export interface Macronutrients {
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
}

export interface Meal {
  name: string;
  restaurant?: string; // Restaurant name
  calories: number;
  price: number;
  description: string;
  ingredients: string[];
  address?: string; // Restaurant address
  url?: string; // Link to OpenRice or source
  macros?: Macronutrients;
}

export interface Source {
  title: string;
  uri: string;
}

export interface RestaurantItem {
  category: string;
  name: string;
  restaurant: string;
  calories: number;
  price: number;
  description: string;
  ingredients: string[];
  source?: Source;
  macros?: Macronutrients;
}

export interface DayPlan {
  breakfast?: Meal[]; // Changed to Array for 3 options
  lunch?: Meal[];     // Changed to Array for 3 options
  dinner?: Meal[];    // Changed to Array for 3 options
  // Totals here are just initial estimates from AI, actual totals calculated on frontend based on selection
  totalCalories: number;
  totalPrice: number;
  totalMacros: Macronutrients;
  tips: string;
  sources?: Source[];
}

export interface CalculationResult {
  bmr: number;
  tdee: number;
}
