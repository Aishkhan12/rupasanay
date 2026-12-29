'use client';

import JodiPanaChart from '@/components/dashboard/chart/JodiPanaChart';

type PageProps = {
  params: { marketName: string };
  searchParams?: { marketId?: string };
};

export default function JodiChartPage({ params, searchParams }: PageProps) {
  const selectedMarket = {
    _id: searchParams?.marketId || '',
    name: params.marketName,
  };

  return <JodiPanaChart selectedMarket={selectedMarket} />;
}

