import * as Yup from 'yup';

type ValidationT = (key: string, values?: Record<string, string | number>) => string;

// Reusable validation rule helpers
const usernameValidation = (t: ValidationT) => Yup.string().required(t('Username.required'));

const typeValidation = (t: ValidationT) => Yup.string().required(t('Type.required'));

const amountValidation = (t: ValidationT) =>
    Yup.number()
        .transform((_value, originalValue) => {
            // Handle empty string or whitespace
            if (originalValue === '' || originalValue === null || originalValue === undefined) {
                return undefined;
            }
            // Remove whitespace and parse
            const trimmed = String(originalValue).trim();
            return trimmed === '' ? undefined : Number(trimmed);
        })
        .typeError(t('Amount.invalid'))
        .required(t('Amount.required'))
        .positive(t('Amount.positive'))
        .test('is-valid-decimal', t('Amount.invalid'), (value) => {
            if (value === undefined || value === null) return true;
            // Allow up to 2 decimal places
            return /^\d+(\.\d{1,2})?$/.test(value.toString());
        });

const currencyNameValidation = (t: ValidationT) =>
    Yup.string().required(t('CurrencyName.required'));

const walletTypeValidation = (t: ValidationT) => Yup.string().required(t('WalletType.required'));

const reasonValidation = (t: ValidationT) =>
    Yup.string().trim().required(t('Reason.required')).min(1, t('Reason.required'));

const currencyCodeValidation = (t: ValidationT) =>
    Yup.string().required(t('CurrencyCode.required'));

const currencySymbolValidation = (t: ValidationT) =>
    Yup.string().required(t('CurrencySymbol.required'));

const decimalPlaceValidation = (t: ValidationT) =>
    Yup.string().required(t('DecimalPlace.required'));

// Schemas
export const walletAdjustmentValidationSchema = (t: ValidationT) =>
    Yup.object({
        userId: usernameValidation(t),
        type: typeValidation(t),
        amount: amountValidation(t),
        currencyName: currencyNameValidation(t),
        walletType: walletTypeValidation(t),
        reason: reasonValidation(t),
    });

export const addCurrencyValidationSchema = (t: ValidationT) =>
    Yup.object({
        currencyCode: currencyCodeValidation(t),
        currencyName: currencyNameValidation(t),
        currencySymbol: currencySymbolValidation(t),
        decimalPlace: decimalPlaceValidation(t),
    });

export const editCurrencyValidationSchema = (t: ValidationT) =>
    Yup.object({
        currencyName: currencyNameValidation(t),
        currencySymbol: currencySymbolValidation(t),
    });
