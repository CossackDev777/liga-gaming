import { FC } from 'react';
import { AnnouncementDetail, AnnouncementLanguageKey } from '@/types/announcementTypes';
import { ANNOUNCEMENT_LANGUAGES } from '@/utils/constants/announcement';

const ExpandedDetails: FC<{ row: AnnouncementDetail }> = ({ row }) => {
    const languages = (Object.keys(row.title) as AnnouncementLanguageKey[]).filter(
        (lang): lang is AnnouncementLanguageKey => ['en', 'th', 'ma', 'cn'].includes(lang),
    );

    return (
        <div className="flex w-full flex-col gap-2 px-5 pt-5 pb-7">
            {languages.map((lang) => (
                <div key={lang} className="flex w-full items-center gap-6 border-b pb-4">
                    {/* Language */}
                    <div className="flex w-[130px] flex-col items-start gap-2">
                        <div className="text-sm font-semibold text-gray-500">Language</div>
                        <p className="text-gray-700">{ANNOUNCEMENT_LANGUAGES[lang]}</p>
                    </div>
                    {/* Thumbnail */}
                    <div className="flex w-[200px] flex-col items-start gap-2">
                        <div className="text-sm font-semibold text-gray-500">
                            Thumbnail ({ANNOUNCEMENT_LANGUAGES[lang]})
                        </div>
                        <img
                            src={row.image[lang]}
                            className="h-24 w-40 rounded object-cover"
                            alt=""
                        />
                    </div>

                    {/* Content */}
                    <div className="flex h-full w-[500px] flex-col items-start gap-2">
                        <div className="text-sm font-semibold text-gray-500">Content</div>
                        <p className="text-left text-wrap text-gray-700">{row.content[lang]}</p>
                    </div>

                    {/* Button */}
                    <div className="flex w-[130px] flex-col items-start gap-2">
                        <div className="text-sm font-semibold text-gray-500">Button Text</div>
                        <p className="text-wrap">{row.button[lang].text}</p>
                    </div>
                    <div className="flex w-[400px] flex-col items-start gap-2">
                        <div className="text-sm font-semibold text-gray-500">Button Link</div>
                        <a
                            href={row.button[lang].url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                        >
                            {row.button[lang].url}
                        </a>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ExpandedDetails;
