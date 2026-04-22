import AssetsAssignmentForm from './_components/AssetsAssignmentForm';

export const metadata = {
  title: 'Asset-Assignment',
  description: 'Welcome to my website',
};

export default function AssetAssignmentPage() {
  return (
    <div className="px-5">
      <h1 className="text-2xl font-semibold mb-4">Asset Assignment</h1>
      <AssetsAssignmentForm />
    </div>
  );
}
