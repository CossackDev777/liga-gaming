'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X } from 'lucide-react';
import { useForm, Controller, SubmitHandler, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { TextAreaFormGroup } from '@/components/HookForms/FormFields/TextAreaFormGroup';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/depositModalSlice';
import { addDeposit } from '@/lib/store/slices/tableSlices/Payment/depositRequestTableSlice';
import { RootState } from '@/lib/store';
import { createDeposit } from '@/data/api/Payment/depositTable';
import { CreateDepositParams } from '@/types/paymentTypes';
import { fetchUsers } from '@/data/api/User/userManagementTable';
import { User } from '@/data/mock/User/userTableData';
import { useDebounce } from '@/hooks/useDebounce';

interface DepositFormValues {
    user_id: string;
    username: string;
    email: string;
    phone: string;
    currency: string;
    amount: string;
    remark: string;
    bonus_code: string;
}

const validationSchema: Yup.ObjectSchema<DepositFormValues> = Yup.object({
    user_id: Yup.string().required('User is required'),
    username: Yup.string().required('Username is required'),
    email: Yup.string().default(''),
    phone: Yup.string().default(''),
    currency: Yup.string().required('Currency is required'),
    amount: Yup.string()
        .required('Amount is required')
        .test('is-positive', 'Amount must be positive', (value) => {
            const num = parseFloat(value);
            return !isNaN(num) && num > 0;
        })
        .test('is-valid-number', 'Amount must be a valid number', (value) => {
            const num = parseFloat(value);
            return !isNaN(num);
        }),
    remark: Yup.string()
        .required('Remark is required')
        .max(500, 'Remark must be 500 characters or less')
        .default(''),
    bonus_code: Yup.string().default(''),
}) as Yup.ObjectSchema<DepositFormValues>;

export default function DepositModal() {
    const dispatch = useDispatch();
    const { isOpen, isDirty, tenantId, loading, error } = useSelector(
        (state: RootState) => state.depositModal,
    );

    const [searchTerm, setSearchTerm] = useState('');
    const [userSuggestions, setUserSuggestions] = useState<User[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);

    const methods = useForm<DepositFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            user_id: '',
            username: '',
            email: '',
            phone: '',
            currency: '',
            amount: '',
            remark: '',
            bonus_code: '',
        },
        mode: 'onChange',
    });

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty: formIsDirty },
        reset,
        setValue,
    } = methods;

    useEffect(() => {
        if (isOpen) {
            reset({
                user_id: '',
                username: '',
                email: '',
                phone: '',
                currency: '',
                amount: '',
                remark: '',
                bonus_code: '',
            });
            setSearchTerm('');
            setUserSuggestions([]);
            setSelectedUser(null);
            setShowSuggestions(false);
        }
    }, [isOpen, reset]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const searchUsersCallback = useCallback(
        async (query: string) => {
            if (!query || query.length < 2 || !tenantId) {
                setUserSuggestions([]);
                return;
            }

            setIsSearching(true);
            try {
                const response = await fetchUsers({
                    search: query,
                    pageSize: 10,
                });
                setUserSuggestions(response.items || []);
            } catch (err) {
                console.error('Failed to search users:', err);
                setUserSuggestions([]);
            } finally {
                setIsSearching(false);
            }
        },
        [tenantId],
    );

    const debouncedSearchUsers = useDebounce(searchUsersCallback, 500);

    useEffect(() => {
        if (searchTerm && !selectedUser) {
            debouncedSearchUsers(searchTerm);
        }
    }, [searchTerm, debouncedSearchUsers, selectedUser]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleUserSelect = (user: User) => {
        setSelectedUser(user);
        setValue('user_id', user.user_id, { shouldValidate: true });
        setValue('username', user.username, { shouldValidate: true });
        setValue('email', user.email || '');
        setValue('phone', user.phone || '');
        setValue('currency', user.currency || '', { shouldValidate: true });
        setSearchTerm(user.username);
        setShowSuggestions(false);
    };

    const handleUsernameChange = (value: string) => {
        setSearchTerm(value);
        setValue('username', value, { shouldValidate: true });

        if (selectedUser) {
            setSelectedUser(null);
            setValue('user_id', '');
            setValue('email', '');
            setValue('phone', '');
            setValue('currency', '');
        }

        if (value.length >= 2) {
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const onSubmit: SubmitHandler<DepositFormValues> = async (values) => {
        if (!selectedUser) {
            toast.error('Please select a user from the suggestions');
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const depositPayload: CreateDepositParams = {
                user_id: values.user_id,
                amount: parseFloat(values.amount),
                currency: values.currency,
                remark: values.remark,
            };

            // Add bonus_code if provided
            if (values.bonus_code && values.bonus_code.trim()) {
                depositPayload.bonus_code = values.bonus_code.trim();
            }

            const response = await createDeposit(depositPayload);

            const newDeposit = {
                deposit_id: response.deposit_id,
                user_id: depositPayload.user_id,
                username: selectedUser.username,
                user_tags: [],
                amount: depositPayload.amount,
                currency: depositPayload.currency,
                status: 'pending' as const,
                checking: false,
                deposit_type: 'manual' as const,
                has_bonus: !!depositPayload.bonus_code,
                created_at: Math.floor(Date.now() / 1000),
            };

            dispatch(addDeposit(newDeposit));
            toast.success('Manual deposit created successfully!');
            dispatch(setIsDirty(false));
            dispatch(closeModal());
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create deposit';
            toast.error(errorMessage);
            dispatch(setError(errorMessage));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('depositModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            addClass="w-[486px] max-h-[90vh] flex flex-col"
        >
            <div className="flex h-full flex-col overflow-hidden px-5 pt-[14px] pb-6">
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
                        <div className="mb-6 flex flex-shrink-0 items-center justify-between">
                            <h2 className="text-[16px] font-medium text-[#212121]">
                                Create Manual Deposit
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-2">
                            <div className="relative space-y-2">
                                <label
                                    htmlFor="username"
                                    className="block text-sm font-medium text-[#757575]"
                                >
                                    Username
                                    <span className="ml-1 text-red-500">*</span>
                                </label>
                                <Controller
                                    name="username"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            id="username"
                                            type="text"
                                            placeholder="Search user"
                                            value={searchTerm}
                                            onChange={(e) => {
                                                field.onChange(e.target.value);
                                                handleUsernameChange(e.target.value);
                                            }}
                                            onFocus={() =>
                                                searchTerm.length >= 2 && setShowSuggestions(true)
                                            }
                                            autoComplete="off"
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                    )}
                                />
                                {errors.username && (
                                    <div className="text-sm text-red-500">
                                        {errors.username.message}
                                    </div>
                                )}

                                {showSuggestions && (searchTerm.length >= 2 || isSearching) && (
                                    <div
                                        ref={suggestionsRef}
                                        className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg"
                                    >
                                        {isSearching ? (
                                            <div className="px-4 py-2 text-sm text-gray-500">
                                                Searching...
                                            </div>
                                        ) : userSuggestions.length > 0 ? (
                                            userSuggestions.map((user) => (
                                                <button
                                                    key={user.user_id}
                                                    type="button"
                                                    onClick={() => handleUserSelect(user)}
                                                    className="flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left hover:bg-gray-50"
                                                >
                                                    <div className="flex-1">
                                                        <div className="font-medium text-gray-900">
                                                            {user.username}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {user.email}
                                                        </div>
                                                        <div className="text-xs text-gray-400">
                                                            {user.phone} • {user.currency}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))
                                        ) : (
                                            <div className="px-4 py-2 text-sm text-gray-500">
                                                No users found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <Controller
                                name="email"
                                control={control}
                                render={({ field }) => (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-[#757575]"
                                        >
                                            Email
                                        </label>
                                        <input
                                            {...field}
                                            id="email"
                                            type="text"
                                            value={field.value || ''}
                                            readOnly
                                            disabled
                                            className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                        />
                                    </div>
                                )}
                            />

                            <Controller
                                name="phone"
                                control={control}
                                render={({ field }) => (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="phone"
                                            className="block text-sm font-medium text-[#757575]"
                                        >
                                            Phone Number
                                        </label>
                                        <input
                                            {...field}
                                            id="phone"
                                            type="text"
                                            value={field.value || ''}
                                            readOnly
                                            disabled
                                            className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                        />
                                    </div>
                                )}
                            />

                            <Controller
                                name="currency"
                                control={control}
                                render={({ field }) => (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="currency"
                                            className="block text-sm font-medium text-[#757575]"
                                        >
                                            Currency
                                            <span className="ml-1 text-red-500">*</span>
                                        </label>
                                        <input
                                            {...field}
                                            id="currency"
                                            type="text"
                                            value={field.value || ''}
                                            readOnly
                                            disabled
                                            className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                        />
                                        {errors.currency && (
                                            <div className="text-sm text-red-500">
                                                {errors.currency.message}
                                            </div>
                                        )}
                                    </div>
                                )}
                            />

                            <Controller
                                name="amount"
                                control={control}
                                render={({ field }) => (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="amount"
                                            className="block text-sm font-medium text-[#757575]"
                                        >
                                            Amount
                                            <span className="ml-1 text-red-500">*</span>
                                        </label>
                                        <input
                                            {...field}
                                            id="amount"
                                            type="number"
                                            step="0.01"
                                            placeholder="Enter amount"
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                        {errors.amount && (
                                            <div className="text-sm text-red-500">
                                                {errors.amount.message}
                                            </div>
                                        )}
                                    </div>
                                )}
                            />

                            <Controller
                                name="bonus_code"
                                control={control}
                                render={({ field }) => (
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="bonus_code"
                                            className="block text-sm font-medium text-[#757575]"
                                        >
                                            Bonus Code
                                            <span className="ml-1 text-xs text-gray-400">
                                                (Optional)
                                            </span>
                                        </label>
                                        <input
                                            {...field}
                                            id="bonus_code"
                                            type="text"
                                            placeholder="Enter bonus code"
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                    </div>
                                )}
                            />

                            <TextAreaFormGroup
                                name="remark"
                                label="Remark"
                                placeholder="Enter remark (e.g., Compensation for technical issue #1234)"
                                required
                            />
                        </div>

                        {error && (
                            <div className="mt-4 flex-shrink-0 text-sm text-red-500">{error}</div>
                        )}

                        <div className="mt-6 flex flex-shrink-0 justify-end gap-3 border-t border-gray-100 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                            >
                                Discard
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !selectedUser}
                                className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit'}
                            </button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </ModalWrapper>
    );
}
