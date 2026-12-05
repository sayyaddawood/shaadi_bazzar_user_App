import React, {useMemo} from 'react';
import {StyleSheet, ScrollView} from 'react-native';
import {Spacer, TextView} from '../../core';
import {Colors} from '../../../theme';
import Line from '../../Line';
import {Package, PackageGroup} from '../../../models/VendorDetailsType';
import {processPackagesData} from '../../../utils/packageUtils';
import PackageCard from './PackageCard';
import GroupCard from './GroupCard';
import PackagesSkeleton from './PackagesSkeleton';
import {useNavigationHook} from '../../../hooks';

interface PackagesSectionProps {
  packages: Package[];
  packageGroups?: PackageGroup[];
  vendorName?: string;
  vendorId?: string;
  vendorPhone?: string;
  isLoading?: boolean;
}

const PackagesSection: React.FC<PackagesSectionProps> = ({
  packages,
  packageGroups,
  vendorName,
  vendorId,
  vendorPhone,
  isLoading = false,
}) => {
  const {navigation} = useNavigationHook();

  const {ungroupedPackages, groups, shouldShowGroupsDirectly} = useMemo(
    () => processPackagesData(packages, packageGroups),
    [packages, packageGroups],
  );

  const handlePackagePress = (pkg: Package, groupName?: string) => {
    navigation.navigate('PackageDetail', {
      package: pkg,
      groupName,
      vendorName,
      vendorId,
      vendorPhone,
    });
  };

  const handleGroupPress = (group: PackageGroup) => {
    navigation.navigate('PackageGroupScreen', {
      group,
      vendorName,
      vendorId,
      vendorPhone,
    });
  };

  if (isLoading) {
    return <PackagesSkeleton />;
  }

  if ((!packages || packages.length === 0) && (!groups || groups.length === 0)) {
    return null;
  }

  const hasContent =
    ungroupedPackages.length > 0 ||
    groups.length > 0;

  if (!hasContent) {
    return null;
  }

  const renderCards = () => {
    const cards: React.ReactNode[] = [];

    for (const pkg of ungroupedPackages) {
      cards.push(
        <PackageCard
          key={`pkg-${pkg.id || pkg.name}`}
          pkg={pkg}
          onPress={() => handlePackagePress(pkg)}
        />,
      );
    }

    if (shouldShowGroupsDirectly && groups.length === 1) {
      const singleGroup = groups[0];
      for (const pkg of singleGroup.packages) {
        cards.push(
          <PackageCard
            key={`grp-pkg-${pkg.id || pkg.name}`}
            pkg={pkg}
            onPress={() => handlePackagePress(pkg, singleGroup.name)}
          />,
        );
      }
    } else {
      for (const group of groups) {
        cards.push(
          <GroupCard
            key={`grp-${group.id}`}
            group={group}
            onPress={() => handleGroupPress(group)}
          />,
        );
      }
    }

    return cards;
  };

  return (
    <>
      <TextView position="left" type="h5">
        Packages
      </TextView>

      <Spacer height={10} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}>
        {renderCards()}
      </ScrollView>

      <Line style={styles.line} />
    </>
  );
};

export default PackagesSection;

const styles = StyleSheet.create({
  scrollView: {
    marginLeft: -20,
  },
  scrollContent: {
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 8,
  },
  line: {
    height: 5,
    backgroundColor: Colors.Halfwit,
    marginLeft: -20,
    marginVertical: 15,
  },
});
