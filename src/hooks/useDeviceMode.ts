import { useState, useEffect } from 'react';

export interface DeviceMode {
  isMobile: boolean;
  isDesktop: boolean;
  isTouch: boolean;
}

const getDeviceState = (): DeviceMode => {
  if (typeof window === 'undefined') {
    return { isMobile: false, isDesktop: true, isTouch: false };
  }

  const width = window.innerWidth;
  const isTouch =
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  const isMobile = width < 768 || (isTouch && width < 1024);

  return {
    isMobile,
    isDesktop: !isMobile,
    isTouch
  };
};

export const useDeviceMode = (): DeviceMode => {
  const [device, setDevice] = useState<DeviceMode>(getDeviceState);

  useEffect(() => {
    const update = () => {
      const next = getDeviceState();
      setDevice(next);
      document.documentElement.setAttribute(
        'data-device',
        next.isMobile ? 'mobile' : 'desktop'
      );
    };

    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return device;
};
