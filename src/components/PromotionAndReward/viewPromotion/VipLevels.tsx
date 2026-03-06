import { capitalizeFirst } from '@/utils/textFormattingUtil';

interface VipLevelsProps {
    levels: string[];
}

const VipLevels = ({ levels }: VipLevelsProps) => {
    return (
        <div className="space-y-3.5">
            <p className="text-sm font-medium text-gray-600">VIP Levels</p>
            <div className="flex flex-wrap items-center gap-3">
                {levels.map((level) => (
                    <div
                        key={level}
                        className="bg-primary/10 border-primary/20 rounded-lg border p-3"
                    >
                        <p className="text-primary text-sm font-medium">
                            {capitalizeFirst(level)} VIP
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VipLevels;
