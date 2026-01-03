export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-96 mb-8"></div>

        <div className="space-y-6">
          {/* Card skeleton */}
          {[1, 2, 3].map((i) => (
            <div key={i} className="border rounded-xl p-6 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-40"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
