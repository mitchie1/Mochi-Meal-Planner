
import React, { useEffect, useRef, useState } from 'react';
import { Gender } from '../types';
import { Button } from './Button';

// Define Leaflet types locally since we are using global script
declare global {
  interface Window {
    L: any;
  }
}

interface MapPickerProps {
  latitude: number;
  longitude: number;
  onLocationSelect: (lat: number, lng: number) => void;
  gender?: Gender;
}

export const MapPicker: React.FC<MapPickerProps> = ({ latitude, longitude, onLocationSelect, gender = Gender.FEMALE }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // We need separate refs for the preview map and the expanded map
  const previewMapRef = useRef<any>(null);
  const expandedMapRef = useRef<any>(null);
  const previewMarkerRef = useRef<any>(null);
  const expandedMarkerRef = useRef<any>(null);
  
  const isMale = gender === Gender.MALE;

  // High-Res CartoDB Voyager Tiles (Beautiful & Clear)
  const TILE_LAYER_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  // Helper to create the custom pin icon
  const createCustomIcon = () => {
    const pinColor = isMale ? '#3B82F6' : '#FF9EAA';
    return window.L.divIcon({
         className: 'custom-pin',
         html: `
           <div style="
             background-color: ${pinColor}; 
             width: 36px; 
             height: 36px; 
             border-radius: 50% 50% 50% 0; 
             transform: rotate(-45deg);
             border: 3px solid white; 
             box-shadow: 2px 2px 6px rgba(0,0,0,0.3); 
             display: flex; 
             align-items: center; 
             justify-content: center;
             margin-top: -18px;
             margin-left: -18px;
           ">
             <div style="
               width: 10px; 
               height: 10px; 
               background-color: white; 
               border-radius: 50%;
               transform: rotate(45deg);
             "></div>
           </div>
         `,
         iconSize: [36, 36],
         iconAnchor: [18, 36], // Point at the bottom tip
         popupAnchor: [0, -40]
      });
  };

  // --- Preview Map Effect ---
  useEffect(() => {
    if (!window.L) return;
    const containerId = 'preview-map-container';
    const container = document.getElementById(containerId);
    if (!container) return;

    // Init Preview Map if needed
    if (!previewMapRef.current) {
      const map = window.L.map(containerId, {
        zoomControl: false, // Hide controls on preview
        dragging: false,    // Static preview
        scrollWheelZoom: false,
        doubleClickZoom: false,
        touchZoom: false, 
      }).setView([latitude, longitude], 16);

      window.L.tileLayer(TILE_LAYER_URL, {
        attribution: TILE_ATTRIBUTION,
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      const marker = window.L.marker([latitude, longitude], { icon: createCustomIcon() }).addTo(map);
      
      previewMapRef.current = map;
      previewMarkerRef.current = marker;
    } else {
      // Update Preview
      previewMapRef.current.setView([latitude, longitude], 16);
      previewMarkerRef.current.setLatLng([latitude, longitude]);
      previewMarkerRef.current.setIcon(createCustomIcon());
    }
    
    // No cleanup for preview to keep it snappy, rely on component unmount if needed usually
  }, [latitude, longitude, isMale]);


  // --- Expanded Map Effect (Only runs when expanded) ---
  useEffect(() => {
    if (!isExpanded || !window.L) return;

    // Small delay to ensure modal DOM is rendered
    const timer = setTimeout(() => {
        const containerId = 'expanded-map-container';
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Clean up previous instance if exists to prevent duplicates
        if (expandedMapRef.current) {
            expandedMapRef.current.remove();
            expandedMapRef.current = null;
        }

        const map = window.L.map(containerId).setView([latitude, longitude], 17); // Zoomed in more by default

        window.L.tileLayer(TILE_LAYER_URL, {
            attribution: TILE_ATTRIBUTION,
            subdomains: 'abcd',
            maxZoom: 20
        }).addTo(map);

        const marker = window.L.marker([latitude, longitude], { 
            icon: createCustomIcon(),
            draggable: true 
        }).addTo(map);

        marker.bindPopup("👆 拖動我或點擊地圖！").openPopup();

        // Click to move
        map.on('click', (e: any) => {
            marker.setLatLng(e.latlng);
            // We don't update parent state immediately to avoid jitter, we wait for "Confirm"
            // But visual marker updates immediately
        });
        
        expandedMapRef.current = map;
        expandedMarkerRef.current = marker;
    }, 100);

    return () => {
        clearTimeout(timer);
        if (expandedMapRef.current) {
            expandedMapRef.current.remove();
            expandedMapRef.current = null;
        }
    };
  }, [isExpanded]); // Re-run when opening modal

  const handleConfirmLocation = () => {
    if (expandedMarkerRef.current) {
        const { lat, lng } = expandedMarkerRef.current.getLatLng();
        onLocationSelect(lat, lng);
    }
    setIsExpanded(false);
  };

  const borderClass = isMale ? 'border-blue-200' : 'border-pink-200';
  const glowClass = isMale ? 'shadow-blue-100' : 'shadow-pink-100';

  return (
    <>
      {/* 1. Small Preview Map */}
      <div 
        className={`relative w-full h-48 rounded-2xl overflow-hidden border-4 ${borderClass} shadow-md group cursor-pointer transition-transform active:scale-95`}
        onClick={() => setIsExpanded(true)}
      >
         <div id="preview-map-container" className="w-full h-full z-0 pointer-events-none"></div>
         
         {/* Overlay "Tap to Edit" */}
         <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors z-10 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg transform translate-y-4 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 font-bold text-xs text-gray-600 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                點擊放大精確定位
            </div>
         </div>

         <div className="absolute bottom-2 right-2 bg-white/90 px-2 py-1 text-[10px] font-mono rounded-md text-gray-400 border border-gray-100 z-20">
           {latitude.toFixed(4)}, {longitude.toFixed(4)}
         </div>
      </div>

      {/* 2. Full Screen Modal */}
      {isExpanded && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <div className={`bg-white w-full h-[90vh] max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col relative animate-fade-in-up`}>
                
                {/* Header */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                        📍 精確定位 Pin Point
                    </h3>
                    <button 
                        onClick={() => setIsExpanded(false)}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                {/* Map Container */}
                <div className="flex-grow relative">
                     <div id="expanded-map-container" className="w-full h-full bg-gray-100"></div>
                     
                     {/* Crosshair for center (optional visual guide) */}
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-30 text-gray-800 z-[400]">
                        +
                     </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 bg-white border-t flex flex-col gap-2 items-center justify-center">
                    <p className="text-xs text-gray-400 mb-2">
                        👆 手指縮放地圖，點擊或拖動 Pin 到最準確的位置
                    </p>
                    <Button 
                        onClick={handleConfirmLocation}
                        className="w-full max-w-xs shadow-xl"
                        gender={gender}
                    >
                        確認位置 (Confirm)
                    </Button>
                </div>
            </div>
        </div>
      )}
    </>
  );
};
