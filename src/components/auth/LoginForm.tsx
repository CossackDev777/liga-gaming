'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { Lock, User } from 'lucide-react';
import { useAuth } from '@/components/Providers/AuthProvider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const schema = yup.object({
    username: yup
        .string()
        .required('Username is required')
        .min(3, 'At least 3 characters')
        .max(30, 'Less than 30 characters'),
    password: yup
        .string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters')
        .max(20, 'Password must not exceed 20 characters'),
});

interface LoginFormData {
    username: string;
    password: string;
}

export default function AdminLoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (formData: LoginFormData) => {
        try {
            setIsSubmitting(true);

            const payload = {
                login_type: 'username_password',
                credentials: {
                    username: formData.username,
                    password: formData.password,
                },
            };

            const result = await login(payload);

            if (result.success) {
                toast.success('Login successful!');
                reset();
                router.push('/');
            } else {
                toast.error(result.error || 'Invalid username or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            toast.error('Login failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-gray-100">
            <div className="w-full max-w-md rounded-2xl bg-white px-10 py-8 shadow-xl">
                <Image
                    src="/logo.svg"
                    alt="LIGAGAMING"
                    width={150}
                    height={40}
                    className="mx-auto mb-6"
                    priority
                />

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                    {/* Username */}
                    <div>
                        <Label htmlFor="username" className="mb-1 block text-sm text-gray-500">
                            Username
                        </Label>
                        <div className="relative flex items-center">
                            <User
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                                size={18}
                            />
                            <Input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                {...register('username')}
                                className="focus-visible:ring-primary h-11 border-gray-300 bg-gray-100 pl-9"
                            />
                        </div>
                        {errors.username && (
                            <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <Label htmlFor="password" className="mb-1 block text-sm text-gray-500">
                            Password
                        </Label>
                        <div className="relative flex items-center">
                            <Lock
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                                size={18}
                            />
                            <Input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                {...register('password')}
                                className="focus-visible:ring-primary h-11 border-gray-300 bg-gray-100 pl-9"
                            />
                        </div>
                        {errors.password && (
                            <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-center pt-2">
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-primary hover:bg-primary mt-2 w-22 text-white"
                        >
                            {isSubmitting ? 'Logging in...' : 'LOGIN'}
                        </Button>
                    </div>
                </form>
            </div>

            <div className="mt-6 flex flex-col items-center text-center text-sm text-gray-500">
                <span>Powered by</span>
                <Image src="/logo.svg" alt="LIGAGAMING" width={120} height={32} className="mt-2" />
            </div>
        </div>
    );
}
