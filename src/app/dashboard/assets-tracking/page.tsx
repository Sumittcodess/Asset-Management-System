import React from 'react';
import AssetsPage from './_components/AssetPage';

export const metadata = {
  title: 'Asset',
  description: 'Welcome to my website',
};

function page() {
  return (
    <div>
      <AssetsPage />
    </div>
  );
}

export default page;
