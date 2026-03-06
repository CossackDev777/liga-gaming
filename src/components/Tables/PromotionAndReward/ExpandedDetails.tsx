import { FC, useEffect, useState } from 'react';
import ComboBox from '@/components/ui/combo-box';
import StatCard from '@/components/Tables/PromotionAndReward/StatCard';
import MediaGroup from '@/components/Tables/PromotionAndReward/MediaGroup';
import {
    Promotion,
    GetPromotionsUsageResponse,
    GetPromotionThumbnails,
    GetPromotionBanners,
} from '@/types/promotionManagementTypes';
import {
    getPromotionUsage,
    getPromotionThumbnails,
    getPromotionBanners,
} from '@/data/api/PromotionAndReward/viewPromotion';
import { FaChartLine, FaDollarSign, FaGift } from 'react-icons/fa6';
import { HiMiniUserGroup } from 'react-icons/hi2';
import { RiVerifiedBadgeFill } from 'react-icons/ri';

const ExpandedDetails: FC<{ row: Promotion }> = ({ row }) => {
    const [usageData, setUsageData] = useState<GetPromotionsUsageResponse | null>(null);
    const [thumbnails, setThumbnails] = useState<GetPromotionThumbnails[]>([]);
    const [banners, setBanners] = useState<GetPromotionBanners[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setIsLoading(true);
                const [usageResponse, thumbnailsResponse, bannersResponse] = await Promise.all([
                    getPromotionUsage(row.promotionId),
                    getPromotionThumbnails(row.promotionId),
                    getPromotionBanners(row.promotionId),
                ]);
                setUsageData(usageResponse);
                setThumbnails(thumbnailsResponse);
                setBanners(bannersResponse);
            } catch (error) {
                console.error('Failed to fetch promotion data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllData();
    }, [row.promotionId]);

    const stats = usageData
        ? [
              {
                  label: 'total claim',
                  value: usageData.unique_user_claims.toString(),
                  icon: <FaDollarSign className="size-full" />,
              },
              {
                  label: 'active bonuses',
                  value: usageData.active_bonuses.toString(),
                  icon: <FaGift className="size-full" />,
              },
              {
                  label: 'unique user claims',
                  value: usageData.unique_user_claims.toString(),
                  icon: <HiMiniUserGroup className="size-full" />,
              },
              {
                  label: 'total completed',
                  value: usageData.total_completed.toString(),
                  icon: <RiVerifiedBadgeFill className="size-full" />,
              },
              {
                  label: 'bonus issued',
                  children: (
                      <div className="flex items-center gap-2.5">
                          {usageData.bonus_issued.map((item, index) => (
                              <ComboBox
                                  key={index}
                                  type="hero"
                                  label={`${item.currency} ${item.total_amount.toLocaleString()}`}
                              />
                          ))}
                      </div>
                  ),
                  icon: <FaGift className="size-full" />,
              },
              {
                  label: 'conversion rate',
                  value: `${usageData.conversion.toFixed(2)}%`,
                  icon: <FaChartLine className="size-full" />,
              },
          ]
        : [];

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center px-5 pt-5 pb-7">
                <p className="text-sm text-gray-500">Loading usage data...</p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full flex-col items-start justify-end gap-4 px-5 pt-5 pb-7">
            <div className="flex w-full flex-col items-start justify-start gap-2">
                <div className="text-sm font-semibold wrap-break-word text-[#2463EB] capitalize">
                    Usage states
                </div>
                <div className="flex w-full flex-wrap items-start justify-start gap-4">
                    {stats.map((stat) => (
                        <StatCard
                            key={stat.label}
                            label={stat.label}
                            value={stat.value}
                            icon={stat.icon}
                        >
                            {stat.children}
                        </StatCard>
                    ))}
                </div>
            </div>

            <div className="flex w-full flex-col items-start justify-start gap-5">
                <MediaGroup title="Thumbnails" labelPrefix="Thumbnail" mediaData={thumbnails} />
                <div className="h-0.5 w-full rounded-full bg-[#EEEEEE]" />
                <MediaGroup title="Banners" labelPrefix="Banner" mediaData={banners} />
            </div>
        </div>
    );
};

export default ExpandedDetails;
