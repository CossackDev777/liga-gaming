import ColorPicker from 'react-best-gradient-color-picker';

interface CustomColorPickerProps {
    id: string;
    color: string;
    setColor: (color: string) => void;
}

export const CustomColorPicker: React.FC<CustomColorPickerProps> = ({ id, color, setColor }) => {
    return (
        <div
            id={id}
            className="relative isolate z-0 mr-5 inline-flex rounded-lg border border-gray-300 bg-white p-2"
        >
            <ColorPicker
                idSuffix={`${id}_color_picker`}
                value={color}
                onChange={setColor}
                hideAdvancedSliders={true}
                hideEyeDrop
                hideColorGuide
                hidePresets
                disableDarkMode
                width={230}
                height={230}
            />
        </div>
    );
};
