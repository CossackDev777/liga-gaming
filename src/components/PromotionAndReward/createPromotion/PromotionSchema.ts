import * as Yup from 'yup';

export const PromotionSchema = Yup.object({
    // Promotion Configuration
    name: Yup.string().required('Promotion title is required'),
    promotionCode: Yup.string().required('Promotion Code is required'),
    promotionType: Yup.string().required('Promotion Type is required'),
    description: Yup.string()
        .required('Description is required')
        .min(1, 'Description must be at least 1 character'),
    bannerPosition: Yup.string().required('Banner Position is required'),
    dateRange: Yup.array()
        .of(Yup.date().typeError('Invalid date'))
        .min(2, 'Select start and end dates')
        .required('Date range is required'),
    categories: Yup.array()
        .of(Yup.string().required())
        .min(1, 'At least one category is required')
        .required(),
    languages: Yup.array()
        .of(Yup.string().required())
        .min(1, 'At least one language is required')
        .required(),
    selectedLanguage: Yup.string(),
    bonusData: Yup.lazy((_value, options) => {
        const languages = options.parent?.languages || [];
        const shape: Record<string, Yup.Schema> = {};
        for (const lang of languages) {
            shape[lang] = Yup.object().shape({
                promotionName: Yup.string().required(
                    `Promotion name is required for ${lang} language`,
                ),
                shortDesc: Yup.string().required(
                    `Short description is required for ${lang} language`,
                ),
                fullDesc: Yup.string().required(
                    `Full description is required for ${lang} language`,
                ),
                thumbnail: Yup.mixed().required(`Thumbnail is required for ${lang} language`),
                banner: Yup.mixed().required(`Banner is required for ${lang} language`),
                terms: Yup.string().required(
                    `Terms & Conditions are required for ${lang} language`,
                ),
            });
        }
        return Yup.object().shape(shape);
    }),

    // Bonus Configuration
    bonusType: Yup.mixed<'percentage' | 'fixed' | 'tiered'>().required(),
    bonusPercentage: Yup.string().when('bonusType', {
        is: 'percentage',
        then: (s) => s.required('Bonus percentage is required'),
        otherwise: (s) => s.notRequired(),
    }),
    turnoverMultiplier: Yup.string().required('Turnover multiplier is required'),
    expiryDays: Yup.string()
        .required('Expiry days is required')
        .test('is-valid-date', 'Must be a valid date', (value) => {
            if (!value) return false;
            const date = new Date(value);
            return !isNaN(date.getTime());
        }),
    applyToDeposit: Yup.string().when('bonusType', {
        is: (val: string) => val === 'percentage' || val === 'fixed',
        then: (s) => s.required('Apply to deposit is required'),
        otherwise: (s) => s.notRequired(),
    }),
    bonusMethod: Yup.string().when('bonusType', {
        is: 'tiered',
        then: (s) => s.required('Bonus method is required'),
        otherwise: (s) => s.notRequired(),
    }),
    currency: Yup.lazy((_value, options) => {
        const bonusType = options.parent?.bonusType;
        if (bonusType === 'percentage') {
            return Yup.array()
                .of(
                    Yup.object({
                        bonusAmount: Yup.string().when('status', {
                            is: true,
                            then: (s) => s.required('Maximum bonus amount is required'),
                        }),
                        minimumDeposit: Yup.string().when('status', {
                            is: true,
                            then: (s) => s.required('Minimum deposit is required'),
                        }),
                        maximumDeposit: Yup.string().when('status', {
                            is: true,
                            then: (s) => s.required('Maximum deposit is required'),
                        }),
                        status: Yup.boolean(),
                    }),
                )
                .min(1)
                .required()
                .test('at-least-one-active', 'At least one currency must be active', (currencies) =>
                    currencies.some((c) => (c as { status: boolean }).status),
                );
        } else if (bonusType === 'fixed') {
            return Yup.array()
                .of(
                    Yup.object({
                        bonusAmount: Yup.string().when('status', {
                            is: true,
                            then: (s) => s.required('Bonus amount is required'),
                        }),
                        minimumDeposit: Yup.string().when('status', {
                            is: true,
                            then: (s) => s.required('Minimum deposit is required'),
                        }),
                        status: Yup.boolean(),
                    }),
                )
                .min(1)
                .required()
                .test('at-least-one-active', 'At least one currency must be active', (currencies) =>
                    currencies.some((c) => (c as { status: boolean }).status),
                );
        } else if (bonusType === 'tiered') {
            return Yup.array()
                .of(
                    Yup.object({
                        tiers: Yup.array()
                            .of(
                                Yup.object({
                                    minAmount: Yup.string().required('Min amount is required'),
                                    maxAmount: Yup.string().required('Max amount is required'),
                                    active: Yup.boolean().required(),
                                }),
                            )
                            .test('no-overlap', 'Tier ranges must not overlap', function (tiers) {
                                if (!tiers || tiers.length <= 1) return true;

                                const sorted = [...tiers].sort(
                                    (a, b) =>
                                        parseFloat(a.minAmount || '0') -
                                        parseFloat(b.minAmount || '0'),
                                );

                                for (let i = 0; i < sorted.length - 1; i++) {
                                    const currentMax = parseFloat(sorted[i].maxAmount || '0');
                                    const nextMin = parseFloat(sorted[i + 1].minAmount || '0');
                                    if (currentMax >= nextMin) {
                                        return this.createError({
                                            message: `Tier ranges overlap: ${sorted[i].minAmount}-${sorted[i].maxAmount} and ${sorted[i + 1].minAmount}-${sorted[i + 1].maxAmount}`,
                                        });
                                    }
                                }
                                return true;
                            })
                            .test('no-gaps', 'Tier ranges must not have gaps', function (tiers) {
                                if (!tiers || tiers.length <= 1) return true;

                                const sorted = [...tiers].sort(
                                    (a, b) =>
                                        parseFloat(a.minAmount || '0') -
                                        parseFloat(b.minAmount || '0'),
                                );

                                for (let i = 0; i < sorted.length - 1; i++) {
                                    const currentMax = parseFloat(sorted[i].maxAmount || '0');
                                    const nextMin = parseFloat(sorted[i + 1].minAmount || '0');
                                    if (nextMin - currentMax > 1) {
                                        return this.createError({
                                            message: `Gap detected between tiers: ${sorted[i].minAmount}-${sorted[i].maxAmount} and ${sorted[i + 1].minAmount}-${sorted[i + 1].maxAmount}`,
                                        });
                                    }
                                }
                                return true;
                            }),
                    }),
                )
                .min(1)
                .required()
                .test(
                    'at-least-one-active',
                    'At least one tier must be active',
                    function (currencies) {
                        if (!currencies) return true;

                        for (const currency of currencies) {
                            if (
                                currency.tiers &&
                                currency.tiers.some(
                                    (tier: { active?: boolean }) => tier.active === true,
                                )
                            ) {
                                return true;
                            }
                        }
                        return this.createError({ message: 'At least one tier must be active' });
                    },
                );
        } else {
            return Yup.array().min(1).required();
        }
    }),

    // Target Configuration
    isNewUsersOnly: Yup.boolean(),
    vipLevels: Yup.array()
        .of(Yup.string().required())
        .min(1, 'At least one VIP level is required')
        .required('VIP levels are required'),
    totalClaims: Yup.string().matches(/^(\d+)?$/, 'Must be a valid number or empty for unlimited'),
    claimsPerUser: Yup.string().matches(
        /^(\d+)?$/,
        'Must be a valid number or empty for unlimited',
    ),
    frequency: Yup.string().required('Frequency restriction is required'),

    // Game Configuration
    gameConfig: Yup.object().test(
        'at-least-one-game',
        'At least one game must be selected',
        function (value) {
            if (!value) return false;
            const config = value as Record<string, Record<string, boolean>>;
            for (const category in config) {
                for (const game in config[category]) {
                    if (config[category][game]) return true;
                }
            }
            return false;
        },
    ),
});
