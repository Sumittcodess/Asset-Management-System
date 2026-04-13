import AssetsAssignmentForm from "./_components/AssetsAssignmentForm";


export default function AssetAssignmentPage() {
  const assetId = "69d37e1144703161fd68a26e";

  return (
    <div className="px-5">
      <h1 className="text-2xl font-semibold mb-4">Asset Assignment</h1>

      <AssetsAssignmentForm />
    </div>
  );
}