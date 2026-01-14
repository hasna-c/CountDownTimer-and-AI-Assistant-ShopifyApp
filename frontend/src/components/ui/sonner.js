import React from 'react';

export const Toaster = ({ position = 'top-right' }) => {
  return <div id="sonner-toaster" data-position={position} />;
};
