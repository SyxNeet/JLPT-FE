// src/hooks/useSelectData.js
import { useMemo } from 'react';

export default function useSelectData() {
  const genderData = useMemo(() => [
    { label: 'Nam', value: 'male' },
    { label: 'Nữ', value: 'female' },
    { label: 'Khác', value: 'other' }
  ], []);

  const levelData = useMemo(() => [
    { label: 'N1', value: 'N1' },
    { label: 'N2', value: 'N2' },
    { label: 'N3', value: 'N3' },
    { label: 'N4', value: 'N4' },
    { label: 'N5', value: 'N5' }
  ], []);

  const countryData = useMemo(() => [
    { label: 'Việt Nam', value: 'VN' },
    { label: 'Hoa Kỳ', value: 'US' },
    { label: 'Nhật Bản', value: 'JP' },
    { label: 'Hàn Quốc', value: 'KR' },
    { label: 'Trung Quốc', value: 'CN' }
  ], []);

  return { genderData, levelData, countryData };
}