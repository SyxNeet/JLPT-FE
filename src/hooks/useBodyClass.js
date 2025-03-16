import { useEffect } from "react";

// Custom hook để thêm/xóa class vào body
export function useBodyClass(className) {
  useEffect(() => {
    if (!className) return; // Nếu không có class, không làm gì

    document.body.classList.add(className);
    return () => document.body.classList.remove(className);
  }, [className]);
}