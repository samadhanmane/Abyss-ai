export default function BlockSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="skeleton-shimmer w-[100px] h-3" />
        <div className="skeleton-shimmer w-14 h-5 rounded-full" />
      </div>
      <div className="skeleton-shimmer w-[88px] h-[38px] rounded-2xl mt-[14px]" />
      <div className="skeleton-shimmer w-[180px] h-[11px] rounded-full mt-[10px]" />
      <div className="skeleton-shimmer w-[140px] h-[11px] rounded-full mt-[6px]" />
      <div className="skeleton-shimmer w-[72px] h-[11px] rounded-full mt-4" />
    </div>
  );
}
