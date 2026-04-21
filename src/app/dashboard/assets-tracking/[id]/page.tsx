import { fetchAssetsHistoryAction } from '@/action/AssestAction';
import { redirect } from 'next/navigation';
import AssetHistoryClient from './_components/AssetHistoryClient';

export const metadata = {
  title: 'Asset History',
  description: 'Welcome to my website',
};

export default async function AssetHistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  console.log('id: ', id);

  if (!id) {
    redirect('/dashboard/assets-tracking');
  }

  try {
    const historyData = await fetchAssetsHistoryAction(id);
    console.log('historyData: ', historyData);
    if (!historyData) {
      throw new Error('No history found');
    }

    return <AssetHistoryClient initialHistory={historyData} />;
  } catch (error) {
    console.error('History Fetch Error:', error);
    return (
      <div className="flex flex-col items-center justify-center h-[400px] space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Unable to load history</h2>
        <p className="text-slate-500">There was a problem communicating with the server.</p>
        <a href="/dashboard/assets-tracking" className="text-blue-600 hover:underline">
          Return to Assets Tracking
        </a>
      </div>
    );
  }
}
