import React from 'react';
import { Gender } from '../types';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
  gender?: Gender;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading = false, 
  className = '',
  disabled,
  gender = Gender.FEMALE,
  ...props 
}) => {
  const isMale = gender === Gender.MALE;

  // Base styles: Male is sharper (rounded-xl), Female is rounder (rounded-full)
  const baseStyles = `px-6 py-3 font-bold transition-all transform active:scale-95 shadow-md flex items-center justify-center gap-2 ${isMale ? 'rounded-xl' : 'rounded-full'}`;
  
  // Variant Maps
  const variants = {
    primary: isMale 
      ? "bg-blue-600 text-white hover:bg-blue-700 border-2 border-blue-500 shadow-blue-200"
      : "bg-mochi-pink-dark text-white hover:bg-pink-400 border-2 border-pink-200",
    secondary: isMale
      ? "bg-slate-200 text-slate-700 hover:bg-slate-300 border-2 border-slate-300"
      : "bg-mochi-yellow-dark text-yellow-800 hover:bg-yellow-300 border-2 border-yellow-200",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className} ${disabled || isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};