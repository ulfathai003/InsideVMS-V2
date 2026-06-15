import React from 'react';
import logo from '../assets/logo.png';

export const VmsLogo = ({ className = "" }: { className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img 
    src={logo} 
    alt="VMS Group Logo" 
    className={className} 
    style={{ objectFit: 'contain' }}
  />
);

