'use client';

export default function ThankYouPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md w-full">
        {/* ✅ Success Icon */}
        <div className="text-green-500 text-5xl mb-4">✔</div>

        {/* ✅ Title */}
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Password Set Successfully!</h1>

        {/* ✅ Message */}
        <p className="text-gray-600 mb-6">
          Your account is now ready.
          <br />
          <span className="font-semibold text-blue-600">Please login in the app to continue.</span>
        </p>

        {/* ✅ Button */}

        {/* ✅ Optional note */}
        <p className="text-xs text-gray-400 mt-4">Now, open the app and login there.</p>
      </div>
    </div>
  );
}
