import {Package, PackageGroup, PriceType} from '../models/VendorDetailsType';

export const formatPackagePrice = (
  price: number | undefined | null,
  priceType?: PriceType,
  priceMax?: number,
): string => {
  if (!price || price <= 0) {
    return 'Contact for price';
  }

  const formattedPrice = price.toLocaleString('en-IN');

  switch (priceType) {
    case 'starting_from':
      return `From Rs ${formattedPrice}`;
    case 'per_head':
      return `Rs ${formattedPrice} / head`;
    case 'range':
      if (priceMax && priceMax > price) {
        return `Rs ${formattedPrice} – ${priceMax.toLocaleString('en-IN')}`;
      }
      return `Rs ${formattedPrice}`;
    case 'fixed':
    default:
      return `Rs ${formattedPrice}`;
  }
};

export const getMinPackagePrice = (packages: Package[]): number => {
  const prices = packages
    .map(p => p.price)
    .filter((p): p is number => p !== undefined && p !== null && p > 0);
  return prices.length > 0 ? Math.min(...prices) : 0;
};

export const isHtmlContent = (content: string): boolean => {
  if (!content) {
    return false;
  }
  const htmlPattern = /<\/?[a-z][\s\S]*>/i;
  return htmlPattern.test(content);
};

export interface ProcessedPackageData {
  ungroupedPackages: Package[];
  groups: PackageGroup[];
  shouldShowGroupsDirectly: boolean;
}

export const processPackagesData = (
  packages: Package[],
  packageGroups?: PackageGroup[],
): ProcessedPackageData => {
  const seenIds = new Set<string | number>();
  const ungroupedPackages: Package[] = [];
  const groups: PackageGroup[] = [];

  if (packageGroups && packageGroups.length > 0) {
    const sortedGroups = [...packageGroups].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );

    for (const group of sortedGroups) {
      const sortedGroupPackages = [...group.packages].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      );
      groups.push({...group, packages: sortedGroupPackages});
      for (const pkg of group.packages) {
        if (pkg.id !== undefined) {
          seenIds.add(pkg.id);
        }
      }
    }
  }

  for (const pkg of packages) {
    if (pkg.id !== undefined && seenIds.has(pkg.id)) {
      continue;
    }
    if (pkg.group_id === null || pkg.group_id === undefined) {
      ungroupedPackages.push(pkg);
    }
  }

  const sortedUngrouped = ungroupedPackages.sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );

  const shouldShowGroupsDirectly =
    groups.length === 1 && groups[0].packages.length <= 3 && sortedUngrouped.length === 0;

  return {
    ungroupedPackages: sortedUngrouped,
    groups,
    shouldShowGroupsDirectly,
  };
};

export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) {
    return '';
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `https://images.wedeasyapp.com/${imagePath}`;
};
