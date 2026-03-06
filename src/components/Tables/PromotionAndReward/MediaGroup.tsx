import { FC } from 'react';
import Image from 'next/image';

interface MediaItem {
    language: string;
    name: string;
    short_description: string;
    thumbnail_image_url?: string;
    banner_image_url?: string;
}

interface MediaGroupProps {
    title: string;
    labelPrefix: string;
    mediaData?: MediaItem[];
}

const MediaGroup: FC<MediaGroupProps> = ({ title, labelPrefix, mediaData = [] }) => {
    if (mediaData.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex text-sm font-semibold wrap-break-word text-[#2463EB] capitalize">
                {title}
            </div>
            <div className="flex gap-4">
                {mediaData.map((item) => (
                    <div key={`${title}-${item.language}`} className="flex flex-col gap-2">
                        <div className="flex text-sm font-medium wrap-break-word text-gray-700 capitalize">
                            {labelPrefix} ({item.language.toUpperCase()})
                        </div>
                        <Image
                            className="h-[100px] w-[214px] rounded-sm object-cover"
                            src={item.thumbnail_image_url || item.banner_image_url || ''}
                            alt={`${item.name} ${item.language}`}
                            width={214}
                            height={100}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MediaGroup;
