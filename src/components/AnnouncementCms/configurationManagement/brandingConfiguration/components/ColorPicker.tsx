import React from 'react';
import GradientColorPicker from 'react-best-gradient-color-picker';

interface ColorPickerProps {
    label: string;
    value: string;
    onChange?: (color: string) => void;
    readOnly?: boolean;
    allowGradient?: boolean;
}

const rgbToHex = (rgbString: string): string | null => {
    const rgbMatch = rgbString.match(/\d+/g);
    if (!rgbMatch || rgbMatch.length < 3) return null;
    const [r, g, b] = rgbMatch.slice(0, 3).map(Number);

    const hex = [r, g, b]
        .map((x) => {
            const hexValue = x.toString(16);
            return hexValue.length === 1 ? '0' + hexValue : hexValue;
        })
        .join('')
        .toUpperCase();

    return `#${hex}`;
};

const ColorPicker: React.FC<ColorPickerProps> = ({ label, value, onChange, readOnly }) => {
    const isViewMode = readOnly || !onChange;

    const handleColorChange = (newColor: string) => {
        if (!onChange) return;

        if (/^#([0-9A-Fa-f]{6})$/i.test(newColor)) {
            onChange(newColor.toUpperCase());
            return;
        }

        if (
            newColor.length > 7 &&
            (newColor.includes('rgb') || newColor.includes('gradient') || newColor.includes('hsl'))
        ) {
            try {
                const tempEl = document.createElement('div');
                document.body.appendChild(tempEl);
                tempEl.style.color = newColor;

                const computedColor = window.getComputedStyle(tempEl).color;
                tempEl.remove();

                const hexColor = rgbToHex(computedColor);

                if (hexColor && hexColor.length === 7) {
                    onChange(hexColor);
                    return;
                }
            } catch (e) {
                console.error('Failed to parse color via DOM manipulation:', e);
                return;
            }
        }
    };

    return (
        <div className="flex w-full flex-col items-start">
            <label className="mb-2 text-sm font-medium text-gray-700">{label}</label>

            {isViewMode ? (
                <div className="flex w-full flex-col items-start">
                    <div
                        className="mb-2 h-20 w-20 cursor-pointer rounded-lg border border-gray-200 shadow-sm"
                        style={{ backgroundColor: value }}
                        onClick={() =>
                            alert(
                                `Opening advanced color picker for ${label}. Current value: ${value}`,
                            )
                        }
                    />
                    <div className="w-full p-1 text-start text-xs text-gray-700">
                        {value.toUpperCase()}
                    </div>
                </div>
            ) : (
                <div className="flex w-full max-w-[250px] flex-col gap-2 rounded-lg border border-gray-300 bg-transparent p-2 shadow-sm">
                    <GradientColorPicker
                        value={value}
                        onChange={handleColorChange}
                        hideControls={false}
                        hidePresets
                        hideAdvancedSliders={true}
                        hideColorTypeBtns={true}
                        hideEyeDrop
                        hideColorGuide
                        hideInputs={false}
                        width={230}
                        height={230}
                    />
                </div>
            )}
        </div>
    );
};

export default ColorPicker;
