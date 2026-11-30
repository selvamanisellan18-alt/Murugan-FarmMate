import React from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BreedingIcon,
  GoatIcon,
  HealthIcon,
  MilkCanIcon,
  SalesIcon,
} from '../../components/common/FarmIcons';
import SubTabBar from '../../components/layout/SubTabBar';
import CowList from '../dairy/CowList';
import MilkLog from '../dairy/MilkLog';
import BreedingList from '../dairy/BreedingList';
import HealthList from '../dairy/HealthList';
import BatchSaleForm from './BatchSaleForm';

const GOAT_TABS = [
  { id: 'goats', label: 'Goats', icon: GoatIcon },
  { id: 'milk', label: 'Milk', icon: MilkCanIcon },
  { id: 'breeding', label: 'Breeding', icon: BreedingIcon },
  { id: 'health', label: 'Health', icon: HealthIcon },
  { id: 'sales', label: 'Sales', icon: SalesIcon },
];

export default function GoatLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = GOAT_TABS.some((t) => t.id === tabParam) ? tabParam : 'goats';

  return (
    <div className="-mx-3 -mt-3 md:-mx-5">
      <SubTabBar
        tabs={GOAT_TABS}
        activeTab={activeTab}
        onChange={(tab) => setSearchParams({ tab }, { replace: true })}
      />
      <div className="px-3 pt-4 md:px-5">
        {activeTab === 'goats' && <CowList species="Goat" />}
        {activeTab === 'milk' && <MilkLog species="Goat" />}
        {activeTab === 'breeding' && <BreedingList species="Goat" />}
        {activeTab === 'health' && <HealthList species="Goat" />}
        {activeTab === 'sales' && <BatchSaleForm />}
      </div>
    </div>
  );
}
