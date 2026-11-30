import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { BreedingIcon, CowIcon, HealthIcon, MilkCanIcon } from '../../components/common/FarmIcons';
import SubTabBar from '../../components/layout/SubTabBar';
import CowList from './CowList';
import MilkLog from './MilkLog';
import BreedingList from './BreedingList';
import HealthList from './HealthList';

const DAIRY_TABS = [
  { id: 'cows', label: 'Cows', icon: CowIcon },
  { id: 'milk', label: 'Milk', icon: MilkCanIcon },
  { id: 'breeding', label: 'Breeding', icon: BreedingIcon },
  { id: 'health', label: 'Health', icon: HealthIcon },
];

export default function DairyLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = DAIRY_TABS.some((t) => t.id === tabParam) ? tabParam : 'cows';

  return (
    <div className="-mx-3 -mt-3 md:-mx-5">
      <SubTabBar
        tabs={DAIRY_TABS}
        activeTab={activeTab}
        onChange={(tab) => setSearchParams({ tab }, { replace: true })}
      />
      <div className="px-3 pt-4 md:px-5">
        {activeTab === 'cows' && <CowList species="Cow" />}
        {activeTab === 'milk' && <MilkLog species="Cow" />}
        {activeTab === 'breeding' && <BreedingList species="Cow" />}
        {activeTab === 'health' && <HealthList species="Cow" />}
      </div>
    </div>
  );
}
