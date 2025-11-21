
import React from 'react';
import { Meal, Gender } from '../types';

interface MealCardProps {
  title: string;
  meal: Meal;
  color: 'pink' | 'yellow' | 'orange';
  icon: React.ReactNode;
  gender?: Gender;
  isSelected?: boolean;
  onClick?: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({ 
  title, 
  meal, 
  color, 
  icon, 
  gender = Gender.FEMALE,
  isSelected = false,
  onClick
}) => {
  const isMale = gender === Gender.MALE;
  
  // --- Theme Logic ---
  // We determine the base colors (bg/text) and the "Active Glow" styles
  const getThemeStyles = () => {
    const base = {
      card: "", badge: "", price: "", footer: "", highlight: "", glow: "", border: ""
    };

    if (isMale) {
      // Male Theme (Cooler colors)
      switch(color) {
        case 'pink': // Maps to Blue
          base.card = isSelected ? "bg-blue-50" : "bg-white";
          base.badge = "bg-blue-100 text-blue-800";
          base.price = "text-blue-600";
          base.footer = "bg-blue-100 text-blue-700";
          base.highlight = "group-hover:text-blue-600";
          base.glow = "shadow-[0_0_20px_rgba(59,130,246,0.5)]"; // Blue Glow
          base.border = isSelected ? "border-blue-400" : "border-slate-200";
          break;
        case 'yellow': // Maps to Slate
          base.card = isSelected ? "bg-slate-50" : "bg-white";
          base.badge = "bg-slate-200 text-slate-800";
          base.price = "text-slate-600";
          base.footer = "bg-slate-200 text-slate-700";
          base.highlight = "group-hover:text-slate-600";
          base.glow = "shadow-[0_0_20px_rgba(148,163,184,0.5)]"; // Slate Glow
          base.border = isSelected ? "border-slate-400" : "border-slate-200";
          break;
        case 'orange': // Maps to Emerald
          base.card = isSelected ? "bg-emerald-50" : "bg-white";
          base.badge = "bg-emerald-100 text-emerald-800";
          base.price = "text-emerald-600";
          base.footer = "bg-emerald-100 text-emerald-700";
          base.highlight = "group-hover:text-emerald-600";
          base.glow = "shadow-[0_0_20px_rgba(16,185,129,0.5)]"; // Emerald Glow
          base.border = isSelected ? "border-emerald-400" : "border-slate-200";
          break;
      }
    } else {
      // Female Theme (Warm colors)
      switch(color) {
        case 'pink':
          base.card = isSelected ? "bg-pink-50" : "bg-white";
          base.badge = "bg-pink-100 text-pink-700";
          base.price = "text-mochi-pink-dark";
          base.footer = "bg-pink-100 text-pink-600";
          base.highlight = "group-hover:text-mochi-pink-dark";
          base.glow = "shadow-[0_0_20px_rgba(244,114,182,0.6)]"; // Pink Glow
          base.border = isSelected ? "border-pink-300" : "border-pink-100";
          break;
        case 'yellow':
          base.card = isSelected ? "bg-yellow-50" : "bg-white";
          base.badge = "bg-yellow-100 text-yellow-700";
          base.price = "text-yellow-600";
          base.footer = "bg-yellow-100 text-yellow-600";
          base.highlight = "group-hover:text-yellow-600";
          base.glow = "shadow-[0_0_20px_rgba(250,204,21,0.5)]"; // Yellow Glow
          base.border = isSelected ? "border-yellow-300" : "border-yellow-100";
          break;
        case 'orange':
          base.card = isSelected ? "bg-orange-50" : "bg-white";
          base.badge = "bg-orange-100 text-orange-700";
          base.price = "text-orange-600";
          base.footer = "bg-orange-100 text-orange-600";
          base.highlight = "group-hover:text-orange-600";
          base.glow = "shadow-[0_0_20px_rgba(251,146,60,0.5)]"; // Orange Glow
          base.border = isSelected ? "border-orange-300" : "border-orange-100";
          break;
      }
    }
    return base;
  };

  const theme = getThemeStyles();
  
  const hasUrl = meal.url && meal.url.trim().length > 0;
  const ctaText = "OpenRice / Maps ↗";
  const roundedClass = isMale ? 'rounded-2xl' : 'rounded-3xl';

  // Logic: If selected, show strong border and glow. If not, show thin border and small/no shadow.
  const containerShadow = isSelected ? theme.glow : "shadow-sm";
  const containerBorder = `border-[3px] ${theme.border}`;
  
  // Interaction classes for the card itself
  const cardClasses = `
    w-full h-full 
    flex flex-col 
    relative overflow-hidden 
    ${roundedClass} 
    ${containerBorder} 
    ${theme.card} 
    ${containerShadow} 
    transition-all duration-300 ease-out
    ${hasUrl ? 'group' : ''}
  `;

  // We render a div that handles the selection click, 
  // and inside it, if there is a URL, we can either wrap inner content or just use the whole thing.
  // To keep selection logic simple: The whole card click selects it. 
  // The "Link" action is secondary or handled if it's already selected?
  // Requirement: "Clicking" the slider selects it. "Clicking" the link goes to maps.
  // Conflict: If I click to select, I don't want to open new tab immediately.
  // Solution: The card itself selects. The Footer or Title is the link.
  // OR: We stick to "Whole card is link". If I click a link in a slider, it opens.
  // User UX: User clicks card to "Choose" it for calculation. User clicks "Footer" to go to maps.
  
  return (
    <div className={cardClasses} onClick={onClick}>
      
      {/* Main Content Area */}
      <div className="p-5 pb-2 flex-grow relative">
        {/* Floating Icon (Decorative) */}
        <div className="absolute -right-4 -top-4 opacity-20 transform rotate-12 transition-transform duration-500">
          {icon}
        </div>
        
        {/* Header: Tag & Price */}
        <div className="flex items-center gap-2 mb-3 relative z-10">
          <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-widest ${theme.badge}`}>
            {title}
          </span>
          <div className="ml-auto flex items-center gap-2">
             <span className={`font-bold bg-white/90 px-2 py-1 rounded-lg text-xs shadow-sm ${theme.price}`}>
               HK${meal.price}
             </span>
             <span className="text-gray-400 text-[10px] font-bold">
               {meal.calories} kcal
             </span>
          </div>
        </div>

        {/* Title */}
        <h3 className={`text-lg font-bold text-gray-700 mb-1 leading-tight ${hasUrl ? theme.highlight : ''}`}>
          {meal.name}
        </h3>
        
        {/* Restaurant & Address */}
        <div className="flex flex-col gap-0.5 mb-3">
          <p className="text-xs font-bold text-gray-500 flex items-center gap-1">
             🍽️ {meal.restaurant || 'Restaurant'}
          </p>
          {meal.address && (
            <p className="text-[10px] text-gray-400 flex items-start gap-1 truncate">
              📍 {meal.address}
            </p>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-500 text-xs mb-3 italic border-l-2 border-black/5 pl-2 line-clamp-2">
          {meal.description}
        </p>
        
        {/* Ingredients Tags */}
        <div className="flex flex-wrap gap-1 mb-2">
          {(meal.ingredients || []).slice(0, 4).map((ing, idx) => {
             let text = typeof ing === 'object' ? (ing as any).item || (ing as any).name : ing;
             if (!text) return null;
             return (
              <span key={idx} className="bg-white/50 border border-black/5 text-gray-500 text-[10px] px-2 py-0.5 rounded-md">
                {String(text)}
              </span>
             );
          })}
        </div>
      </div>

      {/* Footer / CTA */}
      {/* Only show CTA if URL exists. If selected, it's more prominent. */}
      {hasUrl && (
        <a 
          href={meal.url} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()} // Prevent selecting when clicking link? No, we want select too.
          className={`py-3 px-5 text-xs font-bold text-center transition-colors border-t border-black/5 flex items-center justify-center gap-1 hover:brightness-95 ${theme.footer}`}
        >
           {ctaText}
        </a>
      )}
      {!hasUrl && (
         <div className={`h-2 w-full ${theme.footer.split(' ')[0]} opacity-30`}></div>
      )}
    </div>
  );
};
