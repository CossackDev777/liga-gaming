'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import ModalWrapper from '../ModalWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useDispatch } from 'react-redux';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import { closeModal, setIsDirty } from '@/lib/store/slices/modalSlices/Tenant/agentAddModalSlice';
import { addAgent } from '@/lib/store/slices/tableSlices/Tenant/agentManagementTableSlice';
import { Form, Formik, FormikHelpers } from 'formik';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { BalanceInputFormGroup } from '@/components/Forms/FormFields/BalanceInputFormGroup';
import { useTranslations } from 'next-intl';
import IpTagInputFormGroup from '@/components/Forms/FormFields/IpTagInputFormgroup';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { PtManagementTableDataType } from '@/types/ptTypes';
import { fetchCurrencyOptions, fetchPtTemplate } from '@/data/api/Tenant/tenantManagementTable';
import * as Yup from 'yup';
import { AgentAddDataType, AgentDataType } from '@/types/agentTypes';
import { toast } from 'react-toastify';
import { submitAgent } from '@/data/api/Tenant/agentManagementTable';
import { Check } from 'lucide-react';

const AgentAddModal = () => {
    const t = useTranslations('agentManagement');
    const { isOpen, isDirty, agentData } = useSelector((state: RootState) => state.agentAddModal);
    const dispatch = useDispatch();
    const [ptOptions, setPtOptions] = useState<PtManagementTableDataType[]>([]);
    const [currencyOptions, setCurrencyOptions] = useState<string[]>([]);
    const [isWhiteListIp, setIpWhiteListIp] = useState<boolean>(false);
    const lastDirtyRef = useRef<boolean | null>(null);
    const handleDirtyChange = useCallback(
        (dirty: boolean) => {
            if (lastDirtyRef.current === dirty) return;
            if (dirty === isDirty) {
                lastDirtyRef.current = dirty;
                return;
            }
            lastDirtyRef.current = dirty;
            dispatch(setIsDirty(dirty));
        },
        [dispatch, isDirty],
    );
    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('agentAddModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };
    const handleSubmit = async (
        values: Partial<AgentAddDataType>,
        { setSubmitting, resetForm }: FormikHelpers<Partial<AgentAddDataType>>,
    ) => {
        try {
            const response = await submitAgent(values);
            if (response.data && response.success) {
                toast.success(t('toast.agentAddSuccess'));
                const newAgent: AgentDataType = {
                    id: response.data?.id,
                    code: response.data?.code,
                    name: response.data?.name,
                    type: 'credit_agent',
                    status: 'pending',
                    parent: {
                        id: '880e8400-e29b-41d4-a716-446655440002',
                        name: 'Whitelabel Partner 1',
                        type: 'whitelabel',
                    },
                    contact: {
                        email: values.contact?.email || '',
                        phone: values.contact?.phone || '',
                    },
                    balance: response.data?.balance,
                    balance_currency: response.data?.balance_currency,
                    total_players: 450,
                    pt_template_name: 'Template B',
                    created_at: 1731503883,
                    last_login: 1731503883,
                };
                dispatch(addAgent(newAgent));
                dispatch(closeModal());
                resetForm();
            } else {
                toast.error(t('toast.agentAddFailed'));
                dispatch(closeModal());
                resetForm();
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                toast.error(error.message || t('toast.agentAddFailed'));
            } else {
                toast.error(String(error) || t('toast.agentAddFailed'));
            }
        } finally {
            setSubmitting(false);
        }
    };

    const loadData = async () => {
        try {
            const updatedPtOptions = await fetchPtTemplate();
            setPtOptions(updatedPtOptions);
            const currencies = await fetchCurrencyOptions();
            setCurrencyOptions(currencies);
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const ipRegex = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;

    const validationSchema = Yup.object({
        code: Yup.string().trim().required(t('inputfield.error.agentCodeRequired')),
        name: Yup.string().trim().required(t('inputfield.error.agentNameRequired')),
        contact: Yup.object({
            email: Yup.string()
                .email(t('inputfield.error.agentEmailInvalid'))
                .required(t('inputfield.error.agentEmailRequired')),
            phone: Yup.string()
                .matches(phoneRegex, t('inputfield.error.agentPhoneInvalid'))
                .required(t('inputfield.error.agentPhoneRequired')),
        }),
        initial_credit_transfer: Yup.number()
            .transform((value, originalValue) => (originalValue === '' ? null : value))
            .typeError(t('inputfield.error.initialBalanceType'))
            .moreThan(0, t('inputfield.error.initialBalanceMin'))
            .required(t('inputfield.error.initialBalanceRequired')),
        initial_balance_currency: Yup.string()
            .trim()
            .required(t('inputfield.error.initialCurrencyRequired')),
        pt_template_id: Yup.string().trim().required(t('inputfield.error.ptTemplateRequired')),
        agent_username: Yup.string().required(t('inputfield.error.agentUsernameRequired')),
        agent_password: Yup.string().required(t('inputfield.error.agentPasswordRequired')),
        whitelist_ips: Yup.array()
            .of(Yup.string().matches(ipRegex, 'Invalid IP address'))
            .when([], {
                is: () => isWhiteListIp,
                then: (schema) => schema.min(1, 'At least one IP is required'),
                otherwise: (schema) => schema,
            }),
    });

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            addClass="w-[720px]"
            modalLocationClass="items-center justify-center"
        >
            <Formik
                initialValues={agentData}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
                enableReinitialize
            >
                {({ isSubmitting }) => (
                    <Form className="flex flex-col gap-5">
                        <FormikDirtyTracker onDirtyChange={handleDirtyChange} />
                        <h2 className="mb-4 text-2xl font-bold text-[#212121]">
                            {t('modal.addAgent.title')}
                        </h2>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-5">
                                <InputTextFormGroup
                                    name="code"
                                    label={t('inputfield.title.agentCode')}
                                    placeholder={t('inputfield.placeholder.agentCode')}
                                    required
                                />
                                <InputTextFormGroup
                                    name="contact.email"
                                    label={t('inputfield.title.emailAddress')}
                                    placeholder={t('inputfield.placeholder.emailAddress')}
                                    required
                                />
                                <BalanceInputFormGroup
                                    balanceName="initial_credit_transfer"
                                    currencyName="initial_balance_currency"
                                    label={t('inputfield.title.initialBalance')}
                                    options={currencyOptions.map((currencyOption) => ({
                                        label: `${currencyOption}`,
                                        value: currencyOption,
                                    }))}
                                    placeholder={t('inputfield.placeholder.initialBalance')}
                                    currencyPlaceholder="Select Currency"
                                    required
                                />
                                <InputTextFormGroup
                                    name="agent_username"
                                    label={t('inputfield.title.agentUsername')}
                                    placeholder={t('inputfield.placeholder.agentUsername')}
                                    required
                                    addClassName="w-full"
                                />
                                <div className="flex h-[30px] items-center gap-5 py-2.5">
                                    <div
                                        className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded border-2 transition-colors ${
                                            isWhiteListIp
                                                ? 'border-[#2463eb] bg-[#2463eb]'
                                                : 'border-[#e0e0e0] bg-[#fafafa] hover:border-[#2463eb]'
                                        }`}
                                        onClick={() => setIpWhiteListIp(!isWhiteListIp)}
                                    >
                                        <Check className="h-3 w-3 stroke-[3] text-white" />
                                    </div>
                                    <label className="cursor-pointer text-sm text-[#212121]">
                                        Whitelist IP
                                    </label>
                                </div>
                                {isWhiteListIp && (
                                    <IpTagInputFormGroup
                                        name="whitelist_ips"
                                        label={t('inputfield.title.whitelistIps')}
                                        placeholder={t('inputfield.title.whitelistIps')}
                                        required
                                    />
                                )}
                            </div>
                            <div className="space-y-5">
                                <InputTextFormGroup
                                    name="name"
                                    label={t('inputfield.title.agentName')}
                                    placeholder={t('inputfield.placeholder.agentName')}
                                    required
                                />
                                <InputTextFormGroup
                                    name="contact.phone"
                                    label={t('inputfield.title.contactNumber')}
                                    placeholder={t('inputfield.placeholder.contactNumber')}
                                    required
                                />
                                <SelectFormGroup
                                    name="pt_template_id"
                                    label={t('inputfield.title.ptTemplate')}
                                    options={ptOptions.map((ptOption) => ({
                                        label: ptOption.name,
                                        value: ptOption.id,
                                    }))}
                                    required
                                />
                                <InputTextFormGroup
                                    name="agent_password"
                                    type="password"
                                    label={t('inputfield.title.agentPassword')}
                                    placeholder={t('inputfield.placeholder.agentPassword')}
                                    required
                                    addClassName="w-full"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-4 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                            >
                                {t('modal.discard_btn')}
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? t('modal.submitting') : t('modal.create_btn')}
                            </button>
                        </div>
                    </Form>
                )}
            </Formik>
        </ModalWrapper>
    );
};

export default AgentAddModal;
