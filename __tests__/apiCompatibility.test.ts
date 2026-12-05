import {processPackagesData} from '../src/utils/packageUtils';
import {Package, PackageGroup} from '../src/models/VendorDetailsType';

describe('API Backward Compatibility', () => {
  describe('Current API Shape (no groups, no new fields)', () => {
    const currentApiPackages: Package[] = [
      {
        name: 'Basic Photography',
        details: 'Full day coverage',
        price: 45000,
        booking_price: 10000,
        createdAt: '2024-01-15T10:00:00Z',
      },
      {
        name: 'Video Package',
        details: 'Cinematic video',
        price: 85000,
        booking_price: 20000,
        createdAt: '2024-01-16T10:00:00Z',
      },
    ];

    it('processes packages correctly without crashing', () => {
      const result = processPackagesData(currentApiPackages, undefined);
      expect(result.ungroupedPackages).toHaveLength(2);
      expect(result.groups).toHaveLength(0);
      expect(result.shouldShowGroupsDirectly).toBe(false);
    });

    it('handles undefined packageGroups gracefully', () => {
      const result = processPackagesData(currentApiPackages);
      expect(result.ungroupedPackages).toHaveLength(2);
    });

    it('handles empty packages array', () => {
      const result = processPackagesData([], undefined);
      expect(result.ungroupedPackages).toHaveLength(0);
      expect(result.groups).toHaveLength(0);
    });

    it('handles packages without optional fields', () => {
      const pkg = currentApiPackages[0];
      expect(pkg.id).toBeUndefined();
      expect(pkg.group_id).toBeUndefined();
      expect(pkg.price_type).toBeUndefined();
      expect(pkg.inclusions).toBeUndefined();
      expect(pkg.images).toBeUndefined();
      expect(pkg.is_popular).toBeUndefined();
    });
  });

  describe('New API Shape (with groups and new fields)', () => {
    const newApiPackages: Package[] = [
      {
        id: 'pkg-1',
        name: 'Silver',
        details: '<p>HTML content</p>',
        price: 25000,
        booking_price: 5000,
        createdAt: '2024-01-15T10:00:00Z',
        group_id: 'grp-1',
        price_type: 'fixed',
        inclusions: ['4 hours', '100 photos'],
        is_popular: false,
        sort_order: 1,
      },
      {
        id: 'pkg-2',
        name: 'Gold',
        details: 'Plain text details',
        price: 45000,
        booking_price: 10000,
        createdAt: '2024-01-16T10:00:00Z',
        group_id: 'grp-1',
        price_type: 'starting_from',
        inclusions: ['8 hours', '300 photos', 'Album'],
        addons: [{name: 'Extra hour', price: 5000}],
        images: ['photo1.jpg', 'photo2.jpg'],
        is_popular: true,
        sort_order: 2,
      },
      {
        id: 'pkg-3',
        name: 'Custom',
        details: 'Contact us',
        price: 0,
        booking_price: 0,
        createdAt: '2024-01-17T10:00:00Z',
        group_id: null,
        sort_order: 1,
      },
    ];

    const newApiGroups: PackageGroup[] = [
      {
        id: 'grp-1',
        name: 'Photography',
        description: 'Professional photography services',
        image: 'group-cover.jpg',
        sort_order: 1,
        packages: [newApiPackages[0], newApiPackages[1]],
      },
    ];

    it('processes grouped packages correctly', () => {
      const result = processPackagesData(newApiPackages, newApiGroups);
      expect(result.groups).toHaveLength(1);
      expect(result.groups[0].packages).toHaveLength(2);
    });

    it('separates ungrouped packages (group_id: null)', () => {
      const result = processPackagesData(newApiPackages, newApiGroups);
      expect(result.ungroupedPackages).toHaveLength(1);
      expect(result.ungroupedPackages[0].name).toBe('Custom');
    });

    it('deduplicates packages in both flat list and groups', () => {
      const result = processPackagesData(newApiPackages, newApiGroups);
      const allIds = [
        ...result.ungroupedPackages.map(p => p.id),
        ...result.groups.flatMap(g => g.packages.map(p => p.id)),
      ];
      expect(new Set(allIds).size).toBe(allIds.length);
    });

    it('handles single group with <=3 packages (shows directly)', () => {
      const twoPackages: Package[] = [
        {...newApiPackages[0], group_id: 'grp-single'},
        {...newApiPackages[1], group_id: 'grp-single'},
      ];
      const singleGroup: PackageGroup[] = [
        {
          id: 'grp-single',
          name: 'Single Group',
          sort_order: 1,
          packages: twoPackages,
        },
      ];
      const result = processPackagesData(twoPackages, singleGroup);
      expect(result.shouldShowGroupsDirectly).toBe(true);
    });

    it('handles group with >3 packages (shows group card)', () => {
      const fourPackages: Package[] = Array.from({length: 4}, (_, i) => ({
        id: `pkg-${i}`,
        name: `Package ${i}`,
        details: '',
        price: 10000,
        booking_price: 1000,
        createdAt: '',
        group_id: 'grp-big',
      }));
      const bigGroup: PackageGroup[] = [
        {
          id: 'grp-big',
          name: 'Big Group',
          sort_order: 1,
          packages: fourPackages,
        },
      ];
      const result = processPackagesData(fourPackages, bigGroup);
      expect(result.shouldShowGroupsDirectly).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('handles package with zero price', () => {
      const pkg: Package = {
        name: 'Contact for price',
        details: '',
        price: 0,
        booking_price: 0,
        createdAt: '',
      };
      const result = processPackagesData([pkg], undefined);
      expect(result.ungroupedPackages[0].price).toBe(0);
    });

    it('handles package with range price', () => {
      const pkg: Package = {
        name: 'Range Package',
        details: '',
        price: 30000,
        price_max: 50000,
        price_type: 'range',
        booking_price: 5000,
        createdAt: '',
      };
      const result = processPackagesData([pkg], undefined);
      expect(result.ungroupedPackages[0].price_max).toBe(50000);
    });

    it('handles HTML in details field', () => {
      const pkg: Package = {
        name: 'HTML Package',
        details: '<h1>Title</h1><p>Content with <strong>bold</strong></p>',
        price: 10000,
        booking_price: 1000,
        createdAt: '',
      };
      const result = processPackagesData([pkg], undefined);
      expect(result.ungroupedPackages[0].details).toContain('<h1>');
    });

    it('handles full URLs in images array', () => {
      const pkg: Package = {
        name: 'Full URL Images',
        details: '',
        price: 10000,
        booking_price: 1000,
        createdAt: '',
        images: [
          'https://example.com/image1.jpg',
          'vendor/relative/image2.jpg',
        ],
      };
      const result = processPackagesData([pkg], undefined);
      expect(result.ungroupedPackages[0].images).toHaveLength(2);
    });

    it('handles addons with different price types', () => {
      const pkg: Package = {
        name: 'With Addons',
        details: '',
        price: 10000,
        booking_price: 1000,
        createdAt: '',
        addons: [
          {name: 'Fixed addon', price: 5000, price_type: 'fixed'},
          {name: 'Per head', price: 500, price_type: 'per_head'},
          {name: 'No type', price: 1000},
        ],
      };
      const result = processPackagesData([pkg], undefined);
      expect(result.ungroupedPackages[0].addons).toHaveLength(3);
    });
  });
});
