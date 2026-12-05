import {
  formatPackagePrice,
  getMinPackagePrice,
  isHtmlContent,
  processPackagesData,
  getImageUrl,
} from '../src/utils/packageUtils';
import {
  mockPackagesLegacy,
  mockPackagesWithGroups,
  mockPackageGroups,
  mockSingleGroup,
  mockSingleGroupPackages,
} from '../src/__mocks__/packagesMockData';

describe('formatPackagePrice', () => {
  it('formats fixed price correctly', () => {
    expect(formatPackagePrice(45000, 'fixed')).toBe('Rs 45,000');
  });

  it('formats starting_from price correctly', () => {
    expect(formatPackagePrice(8000, 'starting_from')).toBe('From Rs 8,000');
  });

  it('formats per_head price correctly', () => {
    expect(formatPackagePrice(2500, 'per_head')).toBe('Rs 2,500 / head');
  });

  it('formats range price correctly', () => {
    expect(formatPackagePrice(30000, 'range', 40000)).toBe('Rs 30,000 – 40,000');
  });

  it('returns contact for price when price is 0', () => {
    expect(formatPackagePrice(0)).toBe('Contact for price');
  });

  it('returns contact for price when price is undefined', () => {
    expect(formatPackagePrice(undefined)).toBe('Contact for price');
  });

  it('defaults to fixed format when price_type is undefined', () => {
    expect(formatPackagePrice(50000)).toBe('Rs 50,000');
  });
});

describe('getMinPackagePrice', () => {
  it('returns minimum price from packages', () => {
    const packages = [
      {price: 50000, name: 'A', details: '', booking_price: 0, createdAt: ''},
      {price: 25000, name: 'B', details: '', booking_price: 0, createdAt: ''},
      {price: 75000, name: 'C', details: '', booking_price: 0, createdAt: ''},
    ];
    expect(getMinPackagePrice(packages)).toBe(25000);
  });

  it('ignores zero prices', () => {
    const packages = [
      {price: 0, name: 'A', details: '', booking_price: 0, createdAt: ''},
      {price: 30000, name: 'B', details: '', booking_price: 0, createdAt: ''},
    ];
    expect(getMinPackagePrice(packages)).toBe(30000);
  });

  it('returns 0 when all prices are 0', () => {
    const packages = [
      {price: 0, name: 'A', details: '', booking_price: 0, createdAt: ''},
    ];
    expect(getMinPackagePrice(packages)).toBe(0);
  });
});

describe('isHtmlContent', () => {
  it('detects HTML content', () => {
    expect(isHtmlContent('<p>Hello</p>')).toBe(true);
    expect(isHtmlContent('<h1>Title</h1>')).toBe(true);
    expect(isHtmlContent('<ul><li>Item</li></ul>')).toBe(true);
    expect(isHtmlContent('<strong>Bold</strong>')).toBe(true);
  });

  it('returns false for plain text', () => {
    expect(isHtmlContent('Hello world')).toBe(false);
    expect(isHtmlContent('No HTML here')).toBe(false);
  });

  it('handles empty content', () => {
    expect(isHtmlContent('')).toBe(false);
  });
});

describe('processPackagesData', () => {
  it('handles legacy API response (no groups)', () => {
    const result = processPackagesData(mockPackagesLegacy, undefined);
    expect(result.ungroupedPackages).toHaveLength(2);
    expect(result.groups).toHaveLength(0);
    expect(result.shouldShowGroupsDirectly).toBe(false);
  });

  it('handles new API with package groups', () => {
    const result = processPackagesData(mockPackagesWithGroups, mockPackageGroups);
    expect(result.groups).toHaveLength(2);
    expect(result.ungroupedPackages).toHaveLength(1);
  });

  it('shows single group packages directly when <= 3 packages', () => {
    const result = processPackagesData(mockSingleGroupPackages, mockSingleGroup);
    expect(result.groups).toHaveLength(1);
    expect(result.shouldShowGroupsDirectly).toBe(true);
  });

  it('deduplicates packages that appear in both flat list and groups', () => {
    const result = processPackagesData(mockPackagesWithGroups, mockPackageGroups);
    const allPackageIds = new Set([
      ...result.ungroupedPackages.map(p => p.id),
      ...result.groups.flatMap(g => g.packages.map(p => p.id)),
    ]);
    expect(allPackageIds.size).toBe(6);
  });
});

describe('getImageUrl', () => {
  it('returns full URL as-is', () => {
    expect(getImageUrl('https://example.com/image.jpg')).toBe(
      'https://example.com/image.jpg',
    );
  });

  it('prepends base URL to relative paths', () => {
    expect(getImageUrl('vendor/photo.jpg')).toBe(
      'https://images.wedeasyapp.com/vendor/photo.jpg',
    );
  });

  it('handles empty string', () => {
    expect(getImageUrl('')).toBe('');
  });
});
