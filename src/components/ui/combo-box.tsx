import { FC } from 'react';

const COMBO_TYPES = {
  danger: {
    textColor: 'text-red-600',
    bgColor: 'bg-red-600/20',
    rounded: 'rounded-[55px]'
  },
  hero: {
    textColor: 'text-blue-600',
    bgColor: 'bg-blue-600/20',
    rounded: 'rounded-[55px]'
  },
  pending: {
    textColor: 'text-yellow-600',
    bgColor: 'bg-yellow-600/20',
    rounded: 'rounded-[55px]'
  },
  confirm: {
    textColor: 'text-green-600',
    bgColor: 'bg-green-600/20',
    rounded: 'rounded-[55px]'
  },
  purple: {
    textColor: 'text-[#AF52DE]',
    bgColor: 'bg-[#AF52DE1A]',
    rounded: 'rounded-[55px]'
  },
  allGames: {
    textColor: 'text-[#00C7BE]',
    bgColor: 'bg-[#00C7BE1A]',
    rounded: 'rounded-[55px]'
  },
  popup: {
    textColor: 'text-blue-600',
    bgColor: 'bg-blue-100',
    rounded: 'rounded-md'
  },
  banner: {
    textColor: 'text-pink-500',
    bgColor: 'bg-pink-100',
    rounded: 'rounded-md'
  },
  notice: {
    textColor: 'text-purple-700',
    bgColor: 'bg-purple-200',
    rounded: 'rounded-md'
  },
  type_4: {
    textColor: 'text-green-700',
    bgColor: 'bg-green-200',
    rounded: 'rounded-md',
  },
} as const;

type ComboType = keyof typeof COMBO_TYPES;

interface ComboBoxProps {
  type: ComboType;
  label: string;
}

const ComboBox: FC<ComboBoxProps> = ({ type = 'hero', label }) => {
  const { textColor, bgColor, rounded } = COMBO_TYPES[type];

  return (
    <span
      className={`inline-block min-w-[90px] px-3 py-1.5 text-xs font-medium ${textColor} ${bgColor} ${rounded}`}
    >
      {label}
    </span>
  );
};

export default ComboBox;
