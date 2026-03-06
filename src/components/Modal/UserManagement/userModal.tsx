'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Formik, Form, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import { TagsSelectFormGroup } from '@/components/Forms/FormFields/TagsSelectFormGroup';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/User/userModalSlice';
import { addUser, updateUser } from '@/lib/store/slices/tableSlices/User/userManagementTableSlice';
import { createUser, updateUser as updateUserAPI } from '@/data/api/User/userManagementTable';
import { RootState, AppDispatch } from '@/lib/store';

interface UserTag {
    tag_name: string;
    tag_color: string;
}

interface FormValues {
    username: string;
    bankName: string;
    bankAccountName: string;
    bankAccountNumber: string;
    vipLevel: string;
    currency: string;
    riskLevel: string;
    phone: string;
    email: string;
    address: string;
    remarks: string;
    tags: string[];
}

const VIP_LEVELS = [
    { label: 'VIP A', value: 'A' },
    { label: 'VIP B', value: 'B' },
    { label: 'VIP C', value: 'C' },
    { label: 'VIP D', value: 'D' },
    { label: 'VIP E', value: 'E' },
];

const RISK_LEVELS = [
    { label: 'Low Risk', value: 'LOW' },
    { label: 'Medium Risk', value: 'MEDIUM' },
    { label: 'High Risk', value: 'HIGH' },
    { label: 'Critical Risk', value: 'CRITICAL' },
];

const CURRENCIES = [
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'GBP', value: 'GBP' },
    { label: 'JPY', value: 'JPY' },
    { label: 'AUD', value: 'AUD' },
];

const TAG_OPTIONS = [
    { label: 'VIP', value: 'VIP', color: '#FFD700' },
    { label: 'High Roller', value: 'HIGH_ROLLER', color: '#FF6B35' },
    { label: 'Frequent Player', value: 'FREQUENT_PLAYER', color: '#4CAF50' },
    { label: 'New Player', value: 'NEW_PLAYER', color: '#2196F3' },
    { label: 'Bonus Hunter', value: 'BONUS_HUNTER', color: '#FF9800' },
    { label: 'Whale', value: 'WHALE', color: '#9C27B0' },
];

const validationSchema = Yup.object({
    username: Yup.string().required('Username is required'),
    bankName: Yup.string().required('Bank Name is required'),
    bankAccountName: Yup.string().required('Bank Account Name is required'),
    bankAccountNumber: Yup.string().required('Bank Account Number is required'),
    vipLevel: Yup.string().required('VIP Level is required'),
    currency: Yup.string().required('Currency is required'),
    riskLevel: Yup.string().required('Risk Level is required'),
    phone: Yup.string().required('Phone is required'),
    email: Yup.string().email('Invalid email format').required('Email is required'),
    address: Yup.string().required('Address is required'),
    remarks: Yup.string().required('Remarks is required'),
    tags: Yup.array().min(1, 'At least one tag is required').required('Tags are required'),
});

interface UserModalProps {
    onUserCreated?: () => void;
    onUserUpdated?: () => void;
}

export default function UserModal({ onUserCreated, onUserUpdated }: UserModalProps) {
    const dispatch = useDispatch<AppDispatch>();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { isOpen, isDirty, mode, userData, userId } = useSelector(
        (state: RootState) => state.userModal,
    );

    const initialValues: FormValues = {
        username: userData.username || '',
        bankName: userData.bank_info?.bank_name || '',
        bankAccountName: userData.bank_info?.bank_account_name || '',
        bankAccountNumber: userData.bank_info?.bank_account_number || '',
        vipLevel: userData.vip_level || '',
        currency: userData.currency || '',
        riskLevel: userData.risk_level || '',
        phone: userData.phone || '',
        email: userData.email || '',
        address: userData.address || '',
        remarks: userData.remarks || '',
        tags: userData.tags?.map((tag: UserTag) => tag.tag_name) || [],
    };

    const handleSubmit = async (
        values: FormValues,
        { setFieldError, resetForm }: FormikHelpers<FormValues>,
    ) => {
        setLoading(true);
        setError(null);

        try {
            const userDataToSubmit = {
                username: values.username,
                bank_info: {
                    bank_name: values.bankName,
                    bank_account_name: values.bankAccountName,
                    bank_account_number: values.bankAccountNumber,
                },
                vip_level: values.vipLevel,
                currency: values.currency,
                risk_level: values.riskLevel,
                phone: values.phone,
                email: values.email,
                address: values.address,
                remarks: values.remarks,
                tags: values.tags.map((tagValue: string) => {
                    const tagOption = TAG_OPTIONS.find((opt) => opt.value === tagValue);
                    return {
                        tag_name: tagValue,
                        tag_color: tagOption?.color || '#2463EB',
                    };
                }),
                status: userData.status || 'ACTIVE',
                kyc_status: userData.kyc_status || 'PENDING',
            };

            if (mode === 'edit' && userId) {
                const updatedUser = await updateUserAPI(userId, userDataToSubmit);
                dispatch(updateUser(updatedUser));
                toast.success('User updated successfully!');
                onUserUpdated?.();
            } else {
                const newUser = await createUser(userDataToSubmit);
                dispatch(addUser(newUser));
                toast.success('User created successfully!');
                onUserCreated?.();
            }

            resetForm();
            dispatch(setIsDirty(false));
            dispatch(closeModal());
        } catch (err) {
            console.error('Error saving user:', err);
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : `Failed to ${mode === 'edit' ? 'update' : 'create'} user`;
            setError(errorMessage);
            toast.error(errorMessage);

            if (err instanceof Error && 'field' in err) {
                setFieldError((err as Error & { field: string }).field, err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('userManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
    };

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose}>
            <div className="max-h-[80vh] w-full !max-w-none overflow-y-auto p-1">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                        {mode === 'edit' ? 'Edit User' : 'Create User'}
                    </h2>
                    <button onClick={handleClose}>
                        <X className="h-5 w-5 text-gray-500 hover:text-black" />
                    </button>
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ errors, touched }) => (
                        <Form>
                            <FormikDirtyTracker
                                onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                            />

                            <div className="space-y-[22px]">
                                <div>
                                    <InputTextFormGroup
                                        name="username"
                                        label="Username"
                                        placeholder="Enter name"
                                        required
                                        disabled={mode === 'edit'}
                                    />
                                </div>

                                <div>
                                    <h3 className="mb-3 text-sm font-medium text-[#757575]">
                                        Bank Information <span className="text-red-500">*</span>
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 rounded-md border border-[#e0e0e0] p-4">
                                        <InputTextFormGroup
                                            name="bankName"
                                            label="Bank Name"
                                            placeholder="Bank name"
                                        />
                                        <InputTextFormGroup
                                            name="bankAccountName"
                                            label="Bank Account Name"
                                            placeholder="Bank account name"
                                        />
                                        <InputTextFormGroup
                                            name="bankAccountNumber"
                                            label="Bank Account Number"
                                            placeholder="Bank account number"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <SelectFormGroup
                                        name="vipLevel"
                                        label="VIP Level"
                                        options={VIP_LEVELS}
                                        placeholder="Select level"
                                        required
                                    />
                                    <TagsSelectFormGroup
                                        name="tags"
                                        label="Tags"
                                        placeholder="Select tag"
                                        options={TAG_OPTIONS}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <SelectFormGroup
                                        name="currency"
                                        label="Currency"
                                        options={CURRENCIES}
                                        placeholder="Select currency"
                                        required
                                    />
                                    <SelectFormGroup
                                        name="riskLevel"
                                        label="Risk Level"
                                        options={RISK_LEVELS}
                                        placeholder="Select risk level"
                                        required
                                    />
                                </div>

                                <div>
                                    <h3 className="mb-3 text-sm font-medium text-[#757575]">
                                        Contact Information <span className="text-red-500">*</span>
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 rounded-md border border-[#e0e0e0] p-4">
                                        <InputTextFormGroup
                                            name="phone"
                                            label="Phone Number"
                                            placeholder="Phone number"
                                            required
                                        />
                                        <InputTextFormGroup
                                            name="email"
                                            label="Email Address"
                                            placeholder="Email"
                                            type="email"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <InputTextFormGroup
                                        name="address"
                                        label="Address"
                                        placeholder="Enter address"
                                        required
                                    />
                                    <InputTextFormGroup
                                        name="remarks"
                                        label="Remarks"
                                        placeholder="Enter remark"
                                        required
                                    />
                                </div>
                            </div>

                            {((Object.keys(errors).length > 0 && Object.keys(touched).length > 0) ||
                                error) && (
                                <div className="mt-4">
                                    {Object.keys(errors).length > 0 &&
                                        Object.keys(touched).length > 0 && (
                                            <p className="text-sm text-red-600">
                                                Please correct the errors above.
                                            </p>
                                        )}
                                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                                </div>
                            )}

                            <div className="mt-5 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                                >
                                    {loading ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </ModalWrapper>
    );
}
