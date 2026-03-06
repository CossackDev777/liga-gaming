import * as React from 'react';

import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

interface InputFieldProps extends React.ComponentProps<'input'> {
    label?: string;
}

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
    ({ className, type, label, ...props }, ref) => {
        return (
            <div className={`space-y-2 ${className}`}>
                <div className="flex items-center justify-between">
                    <Label className="font-medium text-[#757575]">{label}</Label>
                </div>
                <input
                    type={type}
                    className={cn(
                        'bg-background ring-offset-background file:text-foreground placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border border-[#d3d3d3] px-3 py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                        className,
                    )}
                    ref={ref}
                    {...props}
                />
            </div>
        );
    },
);
InputField.displayName = 'InputField';

export { InputField };
