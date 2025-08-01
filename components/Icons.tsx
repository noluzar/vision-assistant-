import React from 'react';

export const SpinnerIcon: React.FC<{ className?: string }> = ({ className = "h-12 w-12" }) => (
  <svg className={`${className} animate-spin text-white`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,14a4,4,0,1,0-4-4A4,4,0,0,0,12,14Zm0-6a2,2,0,1,1-2,2A2,2,0,0,1,12,8Z"/>
        <path d="M21,6H17.82l-2-4H8.18l-2,4H3A1,1,0,0,0,2,7V19a1,1,0,0,0,1,1H21a1,1,0,0,0,1-1V7A1,1,0,0,0,21,6ZM12,16a5,5,0,1,1,5-5A5,5,0,0,1,12,16Z"/>
    </svg>
);

export const TextIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.5,4H5.5A1.5,1.5,0,0,0,4,5.5v13A1.5,1.5,0,0,0,5.5,20h13A1.5,1.5,0,0,0,20,18.5V5.5A1.5,1.5,0,0,0,18.5,4ZM9,18H7V14H9Zm2-1.5a2.5,2.5,0,0,1-5,0V15.25a.75.75,0,0,1,1.5,0v.25a1,1,0,0,0,2,0V15.25a.75.75,0,0,1,1.5,0Zm6.5-2.5H13V16h4.5v2H13a2,2,0,0,1-2-2V11a2,2,0,0,1,2-2h4.5Z"/>
  </svg>
);

export const SceneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M21.92,20.62,12.5,3.38A1,1,0,0,0,11.5,3.38L2.08,20.62a1,1,0,0,0,.87,1.5H21.05a1,1,0,0,0,.87-1.5M12,5.85,18.57,19.15H5.43ZM9.5,13.15a1.5,1.5,0,1,1,1.5,1.5,1.5,1.5,0,0,1-1.5-1.5m5.45.2-3.1-3.1a.5.5,0,0,0-.7,0l-5.3,5.3a.5.5,0,0,0,0,.7l1.4,1.4a.5.5,0,0,0,.7,0l3.1-3.1a.5.5,0,0,1,.7,0l5.3-5.3a.5.5,0,0,0,0-.7Z"/>
  </svg>
);

export const SoundOnIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,3a1,1,0,0,0-1,1V20a1,1,0,0,0,2,0V4A1,1,0,0,0,12,3M7,9a1,1,0,0,0-1,1v4a1,1,0,0,0,2,0V10A1,1,0,0,0,7,9m10,0a1,1,0,0,0-1,1v4a1,1,0,0,0,2,0V10A1,1,0,0,0,17,9m-5,3a1,1,0,0,0-1,1v2a1,1,0,0,0,2,0V13A1,1,0,0,0,12,12M4,11a1,1,0,0,0-1,1v0a1,1,0,0,0,2,0v0A1,1,0,0,0,4,11m15,0a1,1,0,0,0-1,1v0a1,1,0,0,0,2,0v0A1,1,0,0,0,19,11Z"/>
  </svg>
);

export const BackIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
     <path d="M19,11H7.14l3.63-4.36a1,1,0,1,0-1.54-1.28l-5,6a1.19,1.19,0,0,0-.09.15c0,.05,0,.08-.07.13A1,1,0,0,0,4,12H4a1,1,0,0,0,.07.38c0,.05,0,.08.07.13a1.19,1.19,0,0,0,.09.15l5,6a1,1,0,0,0,1.54-1.28L7.14,13H19a1,1,0,0,0,0-2Z"/>
  </svg>
);

export const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,14a3,3,0,0,0,3-3V5A3,3,0,0,0,9,5v6A3,3,0,0,0,12,14Zm5.71-3a1,1,0,0,0-1.71.71,4,4,0,0,1-8,0,1,1,0,0,0-1.71-.71A6,6,0,0,0,12,15.91,5.77,5.77,0,0,0,18,11a1,1,0,0,0-.29-.71ZM12,18a5,5,0,0,0,5-5h2a7,7,0,0,1-14,0H7a5,5,0,0,0,5,5Z"/>
    </svg>
);