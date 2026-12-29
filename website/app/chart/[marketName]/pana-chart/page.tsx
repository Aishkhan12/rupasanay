'use client';

import PanaChart from '@/components/dashboard/chart/PanaChart';

type PageProps = {
  params: { marketName: string };
  searchParams?: { marketId?: string };
};

export default function PanaChartPage({ params, searchParams }: PageProps) {
  const selectedMarket = {
    _id: searchParams?.marketId || '',
    name: params.marketName,
  };

  return <PanaChart selectedMarket={selectedMarket} />;
}

