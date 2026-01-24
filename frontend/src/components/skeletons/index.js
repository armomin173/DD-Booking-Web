/**
 * Skeleton Loaders Index
 * Export all skeleton components for easy imports
 */

// Base components
export { default as BaseSkeleton, SkeletonText, SkeletonCircle, SkeletonButton, SkeletonCard, SkeletonBadge } from './BaseSkeleton';

// Spinner components
export { default as Spinner, FullPageSpinner, InlineSpinner } from './Spinner';

// Page-specific skeletons
export { default as BusListSkeleton } from './BusListSkeleton';
export { default as DashboardSkeleton } from './DashboardSkeleton';
export { default as BusGridSkeleton, RouteGridSkeleton, TripGridSkeleton } from './CardGridSkeleton';
export { default as BookingListSkeleton, MyBookingsSkeleton } from './TableSkeleton';
