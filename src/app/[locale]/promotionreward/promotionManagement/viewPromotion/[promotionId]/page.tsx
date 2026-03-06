'use client';

import StatCard from '@/components/Tables/PromotionAndReward/StatCard';
import ComboBox from '@/components/ui/combo-box';
import { Card } from 'primereact/card';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
    getPromotionDetails,
    getPromotionTargetDetails,
    getPromotionBonusDetails,
    getPromotionUsage,
} from '@/data/api/PromotionAndReward/viewPromotion';
import {
    GetPromotionDetailResponse,
    GetPromotionTargetDetailsResponse,
    GetPromotionBonusDetailsResponse,
    GetPromotionsUsageResponse,
} from '@/types/promotionManagementTypes';
import { FaChartLine, FaGift, FaMoneyBills } from 'react-icons/fa6';
import { HiMiniUserGroup } from 'react-icons/hi2';
import { RiVerifiedBadgeFill } from 'react-icons/ri';
import { BiSolidAlarmExclamation } from 'react-icons/bi';
import PromotionSidebar from '@/components/PromotionAndReward/PromotionSidebar';
import PromotionConfiguration from '@/components/PromotionAndReward/viewPromotion/Sections/PromotionConfiguration';
import { toast } from 'react-toastify';
import TargetConfiguration from '@/components/PromotionAndReward/viewPromotion/Sections/TargetConfiguration';
import GameConfiguration from '@/components/PromotionAndReward/viewPromotion/Sections/GameConfiguration';
import BonusConfiguration from '@/components/PromotionAndReward/viewPromotion/Sections/BonusConfiguration';

type Section = 'promotion' | 'bonus' | 'target' | 'game';

export default function ViewPromotionPage() {
    const { promotionId } = useParams<{ promotionId: string }>();
    const [currentSection, setCurrentSection] = useState<Section>('promotion');
    const [promotionData, setPromotionData] = useState<GetPromotionDetailResponse | null>(null);
    const [targetData, setTargetData] = useState<GetPromotionTargetDetailsResponse | null>(null);
    const [bonusData, setBonusData] = useState<GetPromotionBonusDetailsResponse | null>(null);
    const [usageData, setUsageData] = useState<GetPromotionsUsageResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPromotionData = async () => {
            try {
                setIsLoading(true);
                // FIXME: Remove hardcoded ID override once API is ready
                const id = 'promo-uuid-12345';
                const [details, target, bonus, usage] = await Promise.all([
                    getPromotionDetails(id),
                    getPromotionTargetDetails(id),
                    getPromotionBonusDetails(id),
                    getPromotionUsage(id),
                ]);
                setPromotionData(details);
                setTargetData(target);
                setBonusData(bonus);
                setUsageData(usage);
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : 'Failed to fetch promotion details',
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchPromotionData();
    }, [promotionId]);

    const stats = usageData
        ? [
              {
                  label: 'unique user claims',
                  value: usageData.unique_user_claims.toString(),
                  icon: <HiMiniUserGroup className="size-full" />,
              },
              {
                  label: 'active bonus count',
                  value: usageData.active_bonuses.toString(),
                  icon: <FaGift className="size-full" />,
              },
              {
                  label: 'total completed',
                  value: usageData.total_completed.toString(),
                  icon: <RiVerifiedBadgeFill className="size-full" />,
              },
              {
                  label: 'conversion rate',
                  value: `${usageData.conversion.toFixed(2)}%`,
                  icon: <FaChartLine className="size-full" />,
              },
              {
                  label: 'expired',
                  value: usageData.expired.toString(),
                  icon: <BiSolidAlarmExclamation className="size-full" />,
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
                  label: 'total turnover',
                  children: (
                      <div className="flex items-center gap-2.5">
                          {usageData.total_turnover.map((item, index) => (
                              <ComboBox
                                  key={index}
                                  type="hero"
                                  label={`${item.currency} ${item.total_amount.toLocaleString()}`}
                              />
                          ))}
                      </div>
                  ),
                  icon: <FaMoneyBills className="size-full" />,
              },
          ]
        : [];

    return (
        <Card className="mx-8 my-7 rounded-xl bg-white p-5 shadow-md">
            {isLoading ? (
                <div className="flex items-center justify-center p-10">
                    <p className="text-gray-500">Loading promotion details...</p>
                </div>
            ) : !promotionData ? (
                <div className="flex items-center justify-center p-10">
                    <p className="text-gray-500">Promotion not found</p>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {/* Title */}
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-semibold">{promotionData.name}</h1>
                        <span className="rounded bg-[#E9F5FF] px-2 py-1 text-xs">
                            {promotionData.code}
                        </span>
                    </div>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-2">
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

                    <div className="bg-stroke h-px w-full rounded-full" />

                    <div className="flex gap-5">
                        <PromotionSidebar
                            currentSection={currentSection}
                            onSectionChange={setCurrentSection}
                        />

                        <div className="flex-1">
                            {currentSection === 'promotion' && (
                                <PromotionConfiguration promotionData={promotionData} />
                            )}
                            {currentSection === 'bonus' && (
                                <BonusConfiguration bonusData={bonusData} />
                            )}
                            {currentSection === 'target' && (
                                <TargetConfiguration targetData={targetData} />
                            )}
                            {currentSection === 'game' && <GameConfiguration />}
                        </div>
                    </div>
                </div>
            )}
        </Card>
    );
}
