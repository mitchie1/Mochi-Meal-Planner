
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { UserProfile, Gender, ActivityLevel, CalculationResult, DayPlan, Macronutrients, MealType } from './types';
import { HK_DISTRICTS, SEARCH_RADIUS_OPTIONS, HK_REGIONS, TRANSLATIONS, LOCATION_COORDINATES } from './constants';
import { generateMealPlan } from './services/geminiService';
import { Button } from './components/Button';
import { MealCarousel } from './components/MealCarousel'; 
import { MapPicker } from './components/MapPicker';

// Icons
const MaleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="15" r="6"/><path d="M20 4L13.5 10.5"/><polyline points="15 4 20 4 20 9"/></svg>;
// Corrected Venus Symbol
const FemaleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V21.5"/><path d="M9 18H15"/></svg>;
const SwitchIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
const FlipIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/></svg>;

// --- Pixel Art Components ---

// 8-bit Mochi & Cat Header Icon (Perfectly Aligned)
const PixelHeaderIcon = () => (
  <svg width="64" height="64" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
    {/* ALIGNMENT GUIDES:
        Baseline Y = 26 (Feet)
        Cat Width = 12, Mochi Width = 8
        Spacing = 2px
        Center X = 16
        Cat X Start = 6, Cat X End = 18
        Mochi X Start = 20, Mochi X End = 28
    */}

    {/* --- CAT (Left) --- */}
    {/* Body Main */}
    <rect x="5" y="16" width="10" height="10" fill="#E5E7EB" />
    <rect x="5" y="24" width="10" height="2" fill="#9CA3AF" /> {/* Belly Shadow */}
    
    {/* Legs (Baseline y=26) */}
    <rect x="5" y="26" width="2" height="2" fill="#E5E7EB" />
    <rect x="13" y="26" width="2" height="2" fill="#E5E7EB" />
    
    {/* Head */}
    <rect x="4" y="10" width="12" height="8" fill="#E5E7EB" />
    
    {/* Ears */}
    <rect x="5" y="8" width="2" height="2" fill="#9CA3AF" />
    <rect x="13" y="8" width="2" height="2" fill="#9CA3AF" />
    
    {/* Face */}
    <rect x="6" y="13" width="2" height="2" fill="#374151" /> {/* Eye L */}
    <rect x="12" y="13" width="2" height="2" fill="#374151" /> {/* Eye R */}
    <rect x="9" y="15" width="2" height="1" fill="#FCA5A5" /> {/* Nose */}
    
    {/* Tail (Curled up left) */}
    <rect x="3" y="18" width="2" height="6" fill="#9CA3AF" />

    {/* --- HEART (Center Top) --- */}
    <path d="M15 6 h1 v1 h-1 z" fill="#EC4899"/>
    <path d="M17 6 h1 v1 h-1 z" fill="#EC4899"/>
    <path d="M14 7 h5 v1 h-5 z" fill="#EC4899"/>
    <path d="M15 8 h3 v1 h-3 z" fill="#EC4899"/>
    <path d="M16 9 h1 v1 h-1 z" fill="#EC4899"/>

    {/* --- MOCHI (Right) --- */}
    {/* Body (Aligned bottom with Cat body y=26) */}
    <rect x="19" y="20" width="8" height="6" fill="#FBCFE8" />
    <rect x="20" y="19" width="6" height="1" fill="#FBCFE8" />
    
    {/* Legs (Baseline y=26) */}
    <rect x="20" y="26" width="2" height="2" fill="#FBCFE8" />
    <rect x="24" y="26" width="2" height="2" fill="#FBCFE8" />
    
    {/* Face */}
    <rect x="21" y="22" width="1" height="2" fill="#BE185D" /> {/* Eye L */}
    <rect x="25" y="22" width="1" height="2" fill="#BE185D" /> {/* Eye R */}
    <rect x="22" y="23" width="3" height="1" fill="#BE185D" opacity="0.3" /> {/* Blush */}
  </svg>
);

const PixelCatAnimation = () => (
  <svg viewBox="0 0 32 32" className="w-24 h-24 animate-pixel-run" shapeRendering="crispEdges">
    {/* Cat Body */}
    <rect x="8" y="16" width="16" height="10" fill="#E5E7EB" />
    <rect x="8" y="26" width="4" height="4" fill="#E5E7EB" /> {/* Leg L */}
    <rect x="20" y="26" width="4" height="4" fill="#E5E7EB" /> {/* Leg R */}
    
    {/* Cat Head */}
    <rect x="18" y="10" width="12" height="10" fill="#E5E7EB" />
    <rect x="18" y="8" width="3" height="2" fill="#9CA3AF" /> {/* Ear L */}
    <rect x="27" y="8" width="3" height="2" fill="#9CA3AF" /> {/* Ear R */}
    
    {/* Face */}
    <rect x="22" y="14" width="2" height="2" fill="#374151" /> {/* Eye */}
    <rect x="28" y="14" width="2" height="2" fill="#374151" /> {/* Eye */}
    <rect x="25" y="17" width="2" height="1" fill="#FCA5A5" /> {/* Nose */}
    
    {/* Tail */}
    <rect x="4" y="14" width="4" height="8" fill="#9CA3AF" />
  </svg>
);

const PixelMochiAnimation = () => (
  <svg viewBox="0 0 32 32" className="w-16 h-16 animate-pixel-bounce" shapeRendering="crispEdges">
     <rect x="4" y="12" width="24" height="16" rx="4" fill="#FBCFE8" />
     <rect x="8" y="18" width="4" height="4" fill="#BE185D" /> {/* Eye */}
     <rect x="20" y="18" width="4" height="4" fill="#BE185D" /> {/* Eye */}
     <rect x="24" y="14" width="4" height="4" fill="#60A5FA" opacity="0.8" /> {/* Sweat */}
     {/* Legs */}
     <rect x="8" y="28" width="4" height="4" fill="#F9A8D4" />
     <rect x="20" y="28" width="4" height="4" fill="#F9A8D4" />
  </svg>
);

// New Landscape Loading Component
const LandscapeLoading = ({ progress }: { progress: number }) => {
  return (
    <div className="w-full max-w-md h-64 relative rounded-[30px] overflow-hidden shadow-2xl border-8 border-white">
       {/* 1. SKY */}
       <div className="absolute inset-0 bg-sky-300"></div>

       {/* 2. SUN */}
       <div className="absolute top-4 right-8 w-12 h-12 bg-yellow-300 rounded-full border-4 border-yellow-400 animate-pulse shadow-lg"></div>

       {/* 3. CLOUDS (Moving) */}
       <div className="absolute top-8 left-0 w-full h-full animate-cloud-move opacity-80">
          <svg width="60" height="30" viewBox="0 0 20 10" className="absolute top-2 left-[10%]" fill="white" shapeRendering="crispEdges">
             <rect x="5" y="0" width="10" height="10" />
             <rect x="0" y="5" width="20" height="5" />
          </svg>
          <svg width="80" height="40" viewBox="0 0 20 10" className="absolute top-8 left-[60%]" fill="white" shapeRendering="crispEdges">
             <rect x="4" y="0" width="12" height="10" />
             <rect x="0" y="4" width="20" height="6" />
          </svg>
       </div>

       {/* 4. GROUND (Scrolling Grass) */}
       {/* We use a repeating pattern for the ground logic */}
       <div className="absolute bottom-0 w-[200%] h-16 bg-[#4ade80] border-t-4 border-[#22c55e] flex animate-bg-scroll">
          {/* Pixel Texture for Grass */}
          <div className="w-full h-full opacity-20" style={{ 
              backgroundImage: 'radial-gradient(#15803d 2px, transparent 2px)', 
              backgroundSize: '20px 20px' 
          }}></div>
       </div>

       {/* 5. CHARACTERS (Running in place) */}
       <div className="absolute bottom-6 left-1/4 transform -translate-x-1/2 z-10 flex gap-4 items-end">
           {/* Cat follows Mochi */}
           <div className="transform translate-y-2">
              <PixelCatAnimation />
           </div>
           {/* Mochi leads */}
           <div className="mb-2">
              <PixelMochiAnimation />
           </div>
       </div>
       
       {/* Loading Text Overlay */}
       <div className="absolute top-4 left-4 bg-white/80 px-3 py-1 rounded-lg font-pixel text-xl text-gray-600 shadow-sm">
          LOADING {Math.round(progress)}%
       </div>
    </div>
  );
};


const NutrientBar: React.FC<{ label: string; value: number; goal: number; color: string; unit?: string }> = ({ label, value, goal, color, unit = 'g' }) => {
  const roundedValue = Math.round(value);
  const roundedGoal = Math.round(goal);
  const percentage = Math.min((roundedValue / roundedGoal) * 100, 100);
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex justify-between text-xs font-bold mb-1 text-gray-600">
        <span>{label}</span>
        <span>{roundedValue}{unit} / {roundedGoal}{unit}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden relative">
        {roundedValue > roundedGoal && (
           <div className="absolute top-0 bottom-0 bg-red-400 w-1 z-10" style={{ left: `${(roundedGoal/roundedValue)*100}%` }} />
        )}
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${color}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  
  const [showNutrition, setShowNutrition] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  
  const [profile, setProfile] = useState<UserProfile>({
    gender: Gender.FEMALE,
    age: 25,
    height: 160,
    weight: 55,
    activityLevel: ActivityLevel.LIGHT,
    district: '東區 (Eastern)',
    specificLocation: HK_REGIONS['東區 (Eastern)'][0] || '',
    latitude: 22.2879, 
    longitude: 114.2103,
    searchRadius: '200m',
    budget: 200,
    customCalories: null,
    language: 'zh',
    mealType: MealType.ALL_DAY,
  });

  const [calories, setCalories] = useState<CalculationResult>({ bmr: 0, tdee: 0 });
  const [targetMacros, setTargetMacros] = useState<Macronutrients>({ protein: 0, carbs: 0, fat: 0, fiber: 0 });
  const [dayPlan, setDayPlan] = useState<DayPlan | null>(null);
  
  const [selectedIndices, setSelectedIndices] = useState({
      breakfast: 0,
      lunch: 0,
      dinner: 0
  });

  const [effectiveTargetCalories, setEffectiveTargetCalories] = useState(0);
  
  const t = TRANSLATIONS[profile.language];
  const isMale = profile.gender === Gender.MALE;

  const theme = {
    bg: isMale ? "bg-gradient-to-br from-slate-100 via-blue-50 to-slate-100" : "bg-gradient-to-br from-pink-100 via-yellow-50 to-pink-100",
    text: isMale ? "text-slate-700" : "text-mochi-text",
    titleColor: isMale ? "text-blue-600" : "text-gray-700",
    subtitleColor: isMale ? "text-slate-500" : "text-mochi-pink-dark",
    card: isMale ? "bg-white/90 border-slate-100 shadow-xl" : "bg-white/80 border-white shadow-xl",
    radius: isMale ? "rounded-3xl" : "rounded-[2rem]",
    input: isMale 
      ? "bg-white border-2 border-slate-200 focus:border-blue-400 rounded-xl text-slate-700" 
      : "bg-mochi-yellow/30 border-2 border-transparent focus:border-mochi-yellow-dark rounded-xl text-gray-700",
    sectionTitle: isMale ? "text-blue-500" : "text-pink-400",
    sectionBg: isMale ? "bg-slate-50/80 border-slate-200" : "bg-pink-50/50 border-pink-100",
    accentText: isMale ? "text-blue-600" : "text-mochi-pink-dark",
    progressFill: isMale ? "bg-blue-500" : "bg-mochi-pink-dark", // Solid color for pixel style
    progressBg: isMale ? "bg-slate-200" : "bg-pink-100",
  };

  const calculateCalories = (p: UserProfile): CalculationResult => {
    let bmr = (10 * p.weight) + (6.25 * p.height) - (5 * p.age);
    if (p.gender === Gender.MALE) {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    const multipliers = {
      [ActivityLevel.SEDENTARY]: 1.2,
      [ActivityLevel.LIGHT]: 1.375,
      [ActivityLevel.MODERATE]: 1.55,
      [ActivityLevel.ACTIVE]: 1.725,
    };

    const tdee = bmr * multipliers[p.activityLevel];
    return { bmr: Math.round(bmr), tdee: Math.round(tdee) };
  };

  useEffect(() => {
    const result = calculateCalories(profile);
    setCalories(result);
  }, [profile.weight, profile.height, profile.age, profile.gender, profile.activityLevel]);

  useEffect(() => {
    const coords = LOCATION_COORDINATES[profile.specificLocation];
    if (coords) {
      setProfile(p => ({ ...p, latitude: coords.lat, longitude: coords.lng }));
    }
  }, [profile.specificLocation]);

  useEffect(() => {
    let interval: any;
    if (step === 'loading') {
      setProgress(0);
      interval = setInterval(() => {
        setProgress(prev => {
          const increment = prev < 40 ? 2 : prev < 80 ? 0.5 : 0.1;
          return Math.min(prev + increment, 95);
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [step]);

  const currentTotals = useMemo(() => {
      if (!dayPlan) return { calories: 0, price: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } };
      
      const b = dayPlan.breakfast?.[selectedIndices.breakfast];
      const l = dayPlan.lunch?.[selectedIndices.lunch];
      const d = dayPlan.dinner?.[selectedIndices.dinner];
      
      const items = [b, l, d].filter(Boolean);
      
      const totalCals = items.reduce((acc, item) => acc + (item?.calories || 0), 0);
      const totalPrice = items.reduce((acc, item) => acc + (item?.price || 0), 0);
      const totalMacros = items.reduce((acc, item) => ({
          protein: acc.protein + (item?.macros?.protein || 0),
          carbs: acc.carbs + (item?.macros?.carbs || 0),
          fat: acc.fat + (item?.macros?.fat || 0),
          fiber: acc.fiber + (item?.macros?.fiber || 0),
      }), { protein: 0, carbs: 0, fat: 0, fiber: 0 });

      return { calories: totalCals, price: totalPrice, macros: totalMacros };
  }, [dayPlan, selectedIndices]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: name === 'age' || name === 'height' || name === 'weight' || name === 'budget' || name === 'customCalories' 
        ? (value === '' ? null : Number(value)) 
        : value,
    }));
  };

  const handleLanguageToggle = () => {
    setProfile(prev => ({ ...prev, language: prev.language === 'zh' ? 'en' : 'zh' }));
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDistrict = e.target.value;
    const newLocations = HK_REGIONS[newDistrict] || [];
    setProfile(prev => ({
      ...prev,
      district: newDistrict,
      specificLocation: newLocations[0] || ''
    }));
  };

  const handleMealTypeSelect = (newType: MealType) => {
    let newBudget = 200;
    let calorieRatio = 1.0;

    switch (newType) {
      case MealType.BREAKFAST:
        newBudget = 40;
        calorieRatio = 0.25;
        break;
      case MealType.LUNCH:
        newBudget = 60;
        calorieRatio = 0.40;
        break;
      case MealType.DINNER:
        newBudget = 90;
        calorieRatio = 0.35;
        break;
      case MealType.ALL_DAY:
      default:
        newBudget = 200;
        calorieRatio = 1.0;
        break;
    }

    const baseTdee = calories.tdee > 0 ? calories.tdee : calculateCalories(profile).tdee;
    const newTargetCalories = Math.round(baseTdee * calorieRatio);

    setProfile(prev => ({
      ...prev,
      mealType: newType,
      budget: newBudget,
      customCalories: newTargetCalories
    }));
  };

  const handleFlip = () => {
    if (profile.mealType !== MealType.ALL_DAY) return;
    setIsFlipping(true);
    setTimeout(() => {
      setShowNutrition(prev => !prev);
      setIsFlipping(false);
    }, 200);
  };

  const calculateTargetMacros = (tdee: number): Macronutrients => {
      return {
          protein: Math.round((tdee * 0.20) / 4),
          carbs: Math.round((tdee * 0.50) / 4),
          fat: Math.round((tdee * 0.30) / 9),
          fiber: Math.round((tdee / 1000) * 14)
      };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!profile.specificLocation.trim()) {
      setError(t.error_location);
      return;
    }

    const result = calculateCalories(profile);
    setCalories(result);
    
    const dailyCalories = profile.customCalories || result.tdee;
    setEffectiveTargetCalories(Math.round(dailyCalories));
    setTargetMacros(calculateTargetMacros(dailyCalories)); 

    setStep('loading');

    try {
      const plan = await generateMealPlan(profile, result.tdee);
      setProgress(100); 
      
      setTimeout(() => {
          setDayPlan(plan);
          setSelectedIndices({ breakfast: 0, lunch: 0, dinner: 0 });
          setShowNutrition(false);
          setStep('result');
      }, 500);
    } catch (err) {
      console.error(err);
      setError(t.error_general);
      setStep('input');
    }
  };

  const handleRetry = useCallback(() => {
    setStep('input');
    setDayPlan(null);
    setProgress(0);
  }, []);

  const getLoadingText = () => {
    if (progress < 30) return t.loading_stage_1;
    if (progress < 60) return t.loading_stage_2;
    if (progress < 90) return t.loading_stage_3;
    return t.loading_stage_4;
  };

  const renderMealButtons = () => {
    const types = [
      { id: MealType.ALL_DAY, label: t.meal_all_day, icon: '🍱' },
      { id: MealType.BREAKFAST, label: t.meal_breakfast_only, icon: '🍳' },
      { id: MealType.LUNCH, label: t.meal_lunch_only, icon: '🍗' },
      { id: MealType.DINNER, label: t.meal_dinner_only, icon: '🥗' },
    ];

    return (
      <div className="grid grid-cols-2 gap-2">
        {types.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => handleMealTypeSelect(type.id)}
            className={`flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold border-2 transition-all ${
              profile.mealType === type.id
                ? (isMale ? 'bg-blue-500 border-blue-600 text-white shadow-md' : 'bg-mochi-pink border-mochi-pink-dark text-mochi-text shadow-md')
                : (isMale ? 'bg-white border-slate-200 text-gray-400 hover:bg-slate-50' : 'bg-white border-pink-100 text-gray-400 hover:bg-pink-50')
            }`}
          >
            <span>{type.icon}</span>
            <span>{type.label}</span>
          </button>
        ))}
      </div>
    );
  };

  const renderHeaderIcon = () => {
    if (step === 'input') {
      return isMale ? (
         <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
           <circle cx="9" cy="15" r="6"/>
           <path d="M20 4L13.5 10.5"/>
           <polyline points="15 4 20 4 20 9"/>
         </svg>
      ) : (
         <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-mochi-pink-dark">
           <circle cx="12" cy="9" r="5.5"/>
           <path d="M12 14.5V21.5"/>
           <path d="M9 18H15"/>
         </svg>
      );
    } else {
      // Loading or Result -> Show Pixel Mochi Icon
      return <PixelHeaderIcon />;
    }
  };

  return (
    <div className={`${theme.bg} ${theme.text} min-h-screen flex flex-col transition-colors duration-500`}>
      <div className="max-w-md mx-auto w-full p-6 flex flex-col items-center min-h-screen relative pb-4">
        
        <button 
          onClick={handleLanguageToggle}
          className={`absolute top-6 right-6 z-50 flex items-center gap-2 px-3 py-2 bg-white rounded-full shadow-sm border border-gray-200 text-sm font-bold text-gray-500 hover:${theme.accentText} transition-colors`}
        >
          <SwitchIcon />
          {profile.language === 'zh' ? 'EN' : '中'}
        </button>

        <div className="mb-8 text-center mt-10 w-full">
          <div className={`inline-block p-4 bg-white rounded-full shadow-lg mb-4 border-4 ${isMale ? 'border-blue-400' : 'border-mochi-pink'}`}>
             {renderHeaderIcon()}
          </div>
          <h1 className={`text-3xl font-bold tracking-tight ${theme.titleColor}`}>{t.app_title}</h1>
          <p className={`font-medium ${theme.subtitleColor}`}>{t.subtitle}</p>
        </div>

        {step === 'input' && (
          <form onSubmit={handleSubmit} className={`w-full ${theme.card} backdrop-blur-md p-8 ${theme.radius} my-auto transition-all`}>
            <div className="flex gap-4 mb-6">
              <label className={`flex-1 cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${profile.gender === Gender.MALE ? 'border-blue-500 bg-blue-50 text-blue-600 ring-1 ring-blue-300' : 'border-gray-200 text-gray-400 hover:bg-gray-50'}`}>
                <input type="radio" name="gender" value={Gender.MALE} checked={profile.gender === Gender.MALE} onChange={handleInputChange} className="hidden" />
                <MaleIcon />
                <span className="font-bold text-sm">{t.gender_male}</span>
              </label>
              <label className={`flex-1 cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${profile.gender === Gender.FEMALE ? 'border-pink-400 bg-pink-50 text-pink-600 ring-1 ring-pink-200' : 'border-gray-200 text-gray-400 hover:bg-gray-50'}`}>
                <input type="radio" name="gender" value={Gender.FEMALE} checked={profile.gender === Gender.FEMALE} onChange={handleInputChange} className="hidden" />
                <FemaleIcon />
                <span className="font-bold text-sm">{t.gender_female}</span>
              </label>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex gap-3">
                <div className="w-1/3">
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.age}</label>
                  <input type="number" name="age" required min="1" max="120" value={profile.age} onChange={handleInputChange} className={`w-full outline-none font-bold text-lg text-center px-3 py-3 ${theme.input}`} />
                </div>
                <div className="w-1/3">
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.height}</label>
                  <input type="number" name="height" required min="50" max="250" value={profile.height} onChange={handleInputChange} className={`w-full outline-none font-bold text-lg text-center px-3 py-3 ${theme.input}`} />
                </div>
                <div className="w-1/3">
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.weight}</label>
                  <input type="number" name="weight" required min="20" max="300" value={profile.weight} onChange={handleInputChange} className={`w-full outline-none font-bold text-lg text-center px-3 py-3 ${theme.input}`} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.activity_level}</label>
                <select name="activityLevel" value={profile.activityLevel} onChange={handleInputChange} className={`w-full outline-none font-bold text-sm appearance-none cursor-pointer px-4 py-3 ${theme.input}`}>
                  <option value={ActivityLevel.SEDENTARY}>{t.activity_sedentary}</option>
                  <option value={ActivityLevel.LIGHT}>{t.activity_light}</option>
                  <option value={ActivityLevel.MODERATE}>{t.activity_moderate}</option>
                  <option value={ActivityLevel.ACTIVE}>{t.activity_active}</option>
                </select>
              </div>

              <div className={`p-4 rounded-2xl border-2 space-y-3 ${theme.sectionBg}`}>
                <h3 className={`text-sm font-bold flex items-center gap-1 mb-2 ${theme.sectionTitle}`}>{t.meal_type_title}</h3>
                {renderMealButtons()}
              </div>

              <div className={`p-4 rounded-2xl border-2 space-y-3 ${theme.sectionBg}`}>
                <h3 className={`text-sm font-bold flex items-center gap-1 mb-2 ${theme.sectionTitle}`}>{t.location_title}</h3>
                <div>
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.select_district}</label>
                  <select name="district" value={profile.district} onChange={handleDistrictChange} className={`w-full border-2 rounded-xl px-4 py-2 outline-none font-bold text-sm ${isMale ? 'bg-white border-slate-200 focus:border-blue-300 text-slate-700' : 'bg-white border-pink-100 focus:border-pink-300 text-gray-700'}`}>
                    {Object.entries(HK_DISTRICTS).map(([region, districts]) => (
                      <optgroup key={region} label={region}>
                        {districts.map(d => (<option key={d} value={d}>{d}</option>))}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.select_location}</label>
                  <select name="specificLocation" value={profile.specificLocation} onChange={handleInputChange} className={`w-full border-2 rounded-xl px-4 py-2 outline-none font-bold text-sm ${isMale ? 'bg-white border-slate-200 focus:border-blue-300 text-slate-700' : 'bg-white border-pink-100 focus:border-pink-300 text-gray-700'}`}>
                    {(HK_REGIONS[profile.district] || []).map(loc => (<option key={loc} value={loc}>{loc}</option>))}
                  </select>
                </div>
                {profile.latitude && profile.longitude && (
                  <div className="animate-fade-in">
                      <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.tap_map}</label>
                      <MapPicker latitude={profile.latitude} longitude={profile.longitude} onLocationSelect={(lat, lng) => setProfile(p => ({...p, latitude: lat, longitude: lng}))} gender={profile.gender} />
                  </div>
                )}
                <div className="animate-fade-in">
                  <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.select_radius}</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SEARCH_RADIUS_OPTIONS.map((opt) => (
                      <button key={opt.value} type="button" onClick={() => setProfile(p => ({...p, searchRadius: opt.value}))} className={`py-3 px-2 rounded-xl text-xs font-bold border-2 transition-all ${profile.searchRadius === opt.value ? (isMale ? 'bg-blue-500 border-blue-600 text-white shadow-md' : 'bg-pink-400 border-pink-500 text-white shadow-md') : (isMale ? 'bg-white border-slate-200 text-gray-400 hover:bg-slate-50' : 'bg-white border-pink-100 text-gray-400 hover:bg-pink-50')}`}>
                        {/* @ts-ignore */}
                        {t[opt.labelKey] || opt.value}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border-2 space-y-3 ${isMale ? 'bg-emerald-50/50 border-emerald-100' : 'bg-yellow-50/50 border-yellow-100'}`}>
                <h3 className={`text-sm font-bold flex items-center gap-1 ${isMale ? 'text-emerald-600' : 'text-yellow-500'}`}>{t.goals_title}</h3>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.budget}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                      <input type="number" name="budget" value={profile.budget || ''} onChange={handleInputChange} className={`w-full border-2 rounded-xl pl-6 pr-3 py-2 outline-none font-bold text-sm ${isMale ? 'bg-white border-emerald-100 focus:border-emerald-300 text-slate-700' : 'bg-white border-yellow-100 focus:border-yellow-300 text-gray-700'}`} placeholder="200" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-500 ml-2 mb-1 block">{t.target_calories}</label>
                    <input type="number" name="customCalories" value={profile.customCalories || ''} onChange={handleInputChange} className={`w-full border-2 rounded-xl px-4 py-2 outline-none font-bold text-sm placeholder-gray-300 ${isMale ? 'bg-white border-emerald-100 focus:border-emerald-300 text-slate-700' : 'bg-white border-yellow-100 focus:border-yellow-300 text-gray-700'}`} placeholder={`${t.suggested}: ${calories.tdee}`} />
                  </div>
                </div>
              </div>
            </div>
            {error && <div className="mb-4 p-3 bg-red-100 text-red-500 text-center rounded-xl text-sm font-bold animate-bounce">{error}</div>}
            <Button type="submit" className={`w-full py-4 text-lg shadow-lg ${isMale ? 'shadow-blue-200' : 'shadow-pink-200'}`} gender={profile.gender}>{t.submit_live}</Button>
          </form>
        )}

        {step === 'loading' && (
          <div className={`w-full max-w-sm mx-auto my-auto flex flex-col items-center justify-center`}>
            
            {/* NEW: Colorful Landscape Loading */}
            <LandscapeLoading progress={progress} />

            <div className="h-8 flex items-center justify-center overflow-hidden mt-6">
               <p className="text-lg font-bold text-gray-500 animate-fade-in-up font-pixel">
                 {getLoadingText()}
               </p>
            </div>

            {/* Retro Health Bar */}
            <div className="w-full px-4 mt-4">
               <div className={`w-full h-6 border-2 border-black/20 rounded-md bg-white overflow-hidden shadow-sm`}>
                  <div 
                    className={`h-full transition-all duration-200 ${isMale ? 'bg-blue-400' : 'bg-pink-400'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
               </div>
            </div>

            <p className="text-[10px] text-gray-400 font-mono mt-4 bg-white/60 backdrop-blur px-3 py-1 rounded-full shadow-sm border border-white">
               Searching near: {profile.latitude?.toFixed(4)}, {profile.longitude?.toFixed(4)}
            </p>
          </div>
        )}

        {step === 'result' && dayPlan && (
          <div className="w-full space-y-6 animate-fade-in-up">
            
            <div 
              onClick={handleFlip}
              className={`relative w-full ${theme.radius} shadow-lg border border-white overflow-hidden transition-all duration-500 transform ${isFlipping ? 'rotate-x-90 opacity-50 scale-95' : 'rotate-x-0 opacity-100 scale-100'} ${profile.mealType === MealType.ALL_DAY ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {!showNutrition ? (
                <div className="bg-white/90 backdrop-blur-md p-6 text-center relative">
                  {profile.mealType === MealType.ALL_DAY && (
                      <div className="absolute top-4 right-4 text-gray-300 animate-pulse"><FlipIcon /></div>
                  )}
                  <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${isMale ? 'from-blue-300 via-indigo-200 to-blue-300' : 'from-yellow-200 via-pink-200 to-yellow-200'}`}></div>
                  <h2 className="text-2xl font-bold text-gray-700 mb-1">{profile.mealType === MealType.ALL_DAY ? t.summary_title : t.summary_title_single}</h2>
                  <p className="text-gray-400 text-sm mb-4">{new Date().toLocaleDateString()}</p>
                  
                  <div className="flex justify-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-400 uppercase">{t.total_calories}</span>
                      <span className={`text-3xl font-black ${currentTotals.calories > effectiveTargetCalories * 1.1 ? 'text-red-400' : 'text-green-500'}`}>
                        {Math.round(currentTotals.calories)}
                      </span>
                      <span className="text-xs text-gray-400">{t.goal}: {Math.round(effectiveTargetCalories)}</span>
                    </div>
                    <div className="w-px bg-gray-200"></div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-400 uppercase">{t.total_price}</span>
                      <span className={`text-3xl font-black ${currentTotals.price > profile.budget ? 'text-red-400' : theme.accentText}`}>
                        ${Math.round(currentTotals.price)}*
                      </span>
                      <span className="text-xs text-gray-400">{t.goal}: ${profile.budget}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 italic">{t.price_disclaimer}</p>
                  {profile.mealType === MealType.ALL_DAY && (
                      <p className={`text-[10px] mt-2 font-bold flex items-center justify-center gap-1 ${theme.accentText}`}><FlipIcon /> 點擊查看詳細營養分析</p>
                  )}
                </div>
              ) : (
                <div className={`bg-white/90 backdrop-blur-md p-6 border-2 min-h-[240px] ${isMale ? 'border-blue-50' : 'border-pink-50'}`}>
                  <div className="absolute top-4 right-4 text-gray-300"><span className="text-xl bg-gray-50 rounded-full p-1 hover:bg-gray-100 transition-colors">↩️</span></div>
                  <h3 className={`text-sm font-bold flex items-center gap-1 mb-4 uppercase tracking-wider justify-center ${isMale ? 'text-blue-500' : 'text-blue-400'}`}>📊 {t.nutrition_analysis}</h3>
                  <div className="space-y-2">
                      <NutrientBar label={t.protein} value={currentTotals.macros.protein} goal={targetMacros.protein} color={isMale ? "bg-blue-500" : "bg-rose-400"} />
                      <NutrientBar label={t.carbs} value={currentTotals.macros.carbs} goal={targetMacros.carbs} color={isMale ? "bg-indigo-400" : "bg-amber-300"} />
                      <NutrientBar label={t.fat} value={currentTotals.macros.fat} goal={targetMacros.fat} color={isMale ? "bg-slate-400" : "bg-orange-300"} />
                      <NutrientBar label={t.fiber} value={currentTotals.macros.fiber} goal={targetMacros.fiber} color="bg-emerald-400" />
                  </div>
                  <p className="text-[10px] text-gray-400 italic mt-4 text-center">{t.nutrition_disclaimer}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              {dayPlan.breakfast && dayPlan.breakfast.length > 0 && (
                  <MealCarousel 
                    title={t.breakfast} 
                    meals={dayPlan.breakfast} 
                    selectedIndex={selectedIndices.breakfast}
                    onSelect={(idx) => setSelectedIndices(prev => ({ ...prev, breakfast: idx }))}
                    color="yellow" 
                    icon={<span className="text-6xl">🍳</span>} 
                    gender={profile.gender} 
                  />
              )}
              {dayPlan.lunch && dayPlan.lunch.length > 0 && (
                  <MealCarousel 
                    title={t.lunch} 
                    meals={dayPlan.lunch} 
                    selectedIndex={selectedIndices.lunch}
                    onSelect={(idx) => setSelectedIndices(prev => ({ ...prev, lunch: idx }))}
                    color="pink" 
                    icon={<span className="text-6xl">🍱</span>} 
                    gender={profile.gender} 
                  />
              )}
              {dayPlan.dinner && dayPlan.dinner.length > 0 && (
                  <MealCarousel 
                    title={t.dinner} 
                    meals={dayPlan.dinner} 
                    selectedIndex={selectedIndices.dinner}
                    onSelect={(idx) => setSelectedIndices(prev => ({ ...prev, dinner: idx }))}
                    color="orange" 
                    icon={<span className="text-6xl">🥗</span>} 
                    gender={profile.gender} 
                  />
              )}
            </div>

            <div className={`p-6 border-2 shadow-sm ${theme.radius} ${isMale ? 'bg-amber-50/50 border-amber-200' : 'bg-mochi-yellow/50 border-mochi-yellow'}`}>
              <h3 className={`font-bold mb-2 flex items-center gap-2 ${isMale ? 'text-amber-700' : 'text-yellow-700'}`}>💡 {t.tips_title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{dayPlan.tips}</p>
            </div>

            <div className="pb-4">
              <Button onClick={handleRetry} variant="secondary" className="w-full" gender={profile.gender}>{t.retry}</Button>
            </div>
          </div>
        )}

        <div className="mt-auto pt-10 pb-6 text-center space-y-3">
          <p className="text-[10px] text-gray-400/80 px-6 leading-relaxed">{t.ai_general_disclaimer}</p>
          <p className={`text-xs font-bold font-mono tracking-wide ${theme.accentText} opacity-80`}>{t.vibe_coder}</p>
        </div>

      </div>
    </div>
  );
};
