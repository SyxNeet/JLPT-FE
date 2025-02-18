import { useEffect } from 'react';

export function useHeaderClass(className) {
  useEffect(() => {
    const header = document.querySelector('.navbar');
    if (header) {
      header.classList.add(className);
    }

    return () => {
      if (header) {
        header.classList.remove(className);
      }
    };
  }, [className]);
}
