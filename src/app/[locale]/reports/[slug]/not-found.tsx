import { useTranslations } from 'next-intl';

export default function NotFoundPage() {
    const t = useTranslations('NotFoundPage');

    return (
        <section className="mt-4 md:mt-0">
            <div className="container flex h-[calc(100vh-144px)] w-full flex-col items-center justify-center text-center md:mb-0 md:h-[calc(100vh-88px)]">
                <h1 className="mt-4 text-2xl text-[#737373] md:text-4xl">{t('message')}</h1>
            </div>
        </section>
    );
}
