
import React, { useRef } from 'react';
import { Meal, Gender } from '../types';
import { MealCard } from './MealCard';

interface MealCarouselProps {
  title: string;
  meals: Meal[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  color: 'pink' | 'yellow' | 'orange';
  icon: React.ReactNode;
  gender?: Gender;
}

export const MealCarousel: React.FC<MealCarouselProps> = ({ 
  title, 
  meals, 
  selectedIndex, 
  onSelect, 
  color, 
  icon, 
  gender = Gender.FEMALE
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isMale = gender === Gender.MALE;

  if (!meals || meals.length === 0) return null;

  const handleSelect = (index: number) => {
    onSelect(index);
    // Smooth scroll to center the selected item
    if (itemRefs.current[index]) {
      itemRefs.current[index]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  };

  // Badge color for the selected checkmark
  const checkColorClass = isMale ? 'bg-blue-500' : 'bg-mochi-pink-dark';

  return (
    <div className="mb-10">
       {/* Header */}
       <div className="flex items-center justify-between px-4 mb-4">
           <h3 className="font-bold text-xl flex items-center gap-2 text-gray-700 tracking-tight">
              {icon} {title}
           </h3>
           <div className="text-[10px] font-bold bg-gray-100 text-gray-400 px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
              <span>Option {selectedIndex + 1} of {meals.length}</span>
           </div>
       </div>
       
       {/* Horizontal Scroll Container */}
       <div 
         ref={scrollContainerRef}
         className="flex overflow-x-auto pb-10 pt-4 gap-5 snap-x snap-mandatory hide-scrollbar px-6"
         style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
       >
          {meals.map((meal, index) => {
              const isSelected = index === selectedIndex;
              
              // We only handle Scale and Opacity here. Border/Shadow is inside MealCard.
              const transformClass = isSelected 
                  ? "scale-100 opacity-100 z-10" 
                  : "scale-[0.95] opacity-60 hover:opacity-80 z-0";

              return (
                  <div 
                    key={index} 
                    ref={el => itemRefs.current[index] = el}
                    className={`flex-shrink-0 w-[85%] md:w-[45%] snap-center transition-all duration-500 ease-out relative ${transformClass}`}
                    onClick={() => handleSelect(index)}
                  >
                      {/* Floating Checkmark Badge - Only visible when selected */}
                      <div 
                        className={`absolute -top-3 -right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transform transition-all duration-500 z-30 border-2 border-white ${checkColorClass} ${isSelected ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                      >
                         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                      
                      {/* The Card */}
                      <MealCard 
                          title={`Option ${index + 1}`} 
                          meal={meal} 
                          color={color} 
                          icon={null} 
                          gender={gender} 
                          isSelected={isSelected}
                      />
                  </div>
              );
          })}
          {/* Spacer for end of list */}
          <div className="w-4 flex-shrink-0" />
       </div>
    </div>
  );
};
