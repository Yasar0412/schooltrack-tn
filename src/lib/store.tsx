
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { usePathname } from 'next/navigation';
import { LoadingScreen } from '@/components/ui';

import {
  getSchoolsWithVisits,
  createSchool,
  createSchoolWithFirstVisit,
  createVisit,
  updateSchool as updateSchoolAction,
} from '@/actions/schools';

import type {
  Filters,
  School,
  Visit,
  SchoolStatus,
} from '@/lib/types';

interface Store {
  schools: School[];
  filters: Filters;

  loading: boolean;

  setFilters: (f: Filters) => void;

  getSchool: (id: string) => School | undefined;

  addVisit: (
    id: string,
    v: Omit<Visit, 'id'>
  ) => Promise<void>;

  // Create school + first visit
  addSchool: (
    s: Omit<School, 'id' | 'visits'>,
    first: Omit<Visit, 'id'>,
    allowDuplicate?: boolean
  ) => Promise<string>;

  // Create school without a visit
  addSchoolWithoutVisit: (
    s: Omit<School, 'id' | 'visits'>,
    allowDuplicate?: boolean
  ) => Promise<string>;

  updateSchool: (
    id: string,
    updates: Partial<Omit<School, 'id' | 'visits'>>,
  ) => Promise<void>;
}

const StoreCtx = createContext<Store | null>(null);

export function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);

  const pathname = usePathname();

  const [filters, setFilters] = useState<Filters>({
    district: 'Krishnagiri',
    town: 'All',
    types: [],
    status: [],
  });

  // Load schools from Neon when the app starts
  useEffect(() => {
    if (pathname === '/login') {
      setLoading(false);
      setSchools([]);
      return;
    }

    async function loadSchools() {
      try {
        // Verify session before calling protected server actions
        const sessionResponse = await fetch('/api/auth/session', {
          cache: 'no-store',
        });

        const sessionData = await sessionResponse.json();

        if (!sessionData.authenticated) {
          setSchools([]);
          return;
        }

        const result = await getSchoolsWithVisits();
        setSchools(result);
      } catch (error) {
        console.error('Failed to load schools:', error);
      } finally {
        setLoading(false);
      }
    }

    setLoading(true);
    loadSchools();
  }, [pathname]);

  // Refresh schools from database
  async function refreshSchools() {
    const result = await getSchoolsWithVisits();
    setSchools(result);
  }

  // Find school
  function getSchool(id: string) {
    return schools.find((school) => school.id === id);
  }

  // Add visit to an existing school
  async function addVisit(
    id: string,
    visit: Omit<Visit, 'id'>
  ) {
    await createVisit(id, {
      date: visit.date,
      person: visit.person ?? '',
      event: visit.event,
      lead: visit.lead,
      followUp: visit.followUp,
      notes: visit.notes,
    });

    await refreshSchools();
  }

  // Create school and its first visit
  async function addSchool(
    school: Omit<School, 'id' | 'visits'>,
    firstVisit: Omit<Visit, 'id'>,
    allowDuplicate = false
  ): Promise<string> {
    const result = await createSchoolWithFirstVisit(
      {
        name: school.name,
        district: school.district,
        town: school.town,
        address: school.address,
        schoolType: school.type,
        contactPerson: school.person,
        phone: school.phone,
        altPhone: school.alt,
      },
      {
        date: firstVisit.date,
        person: school.person,
        event: firstVisit.event,
        lead: firstVisit.lead,
        followUp: firstVisit.followUp,
        notes: firstVisit.notes,
      },
      allowDuplicate
    );

    await refreshSchools();

    return result.school.id;
  }

  // Create school without recording a visit
  async function addSchoolWithoutVisit(
    school: Omit<School, 'id' | 'visits'>,
    allowDuplicate = false
  ): Promise<string> {
    const result = await createSchool(
      {
        name: school.name,
        district: school.district,
        town: school.town,
        address: school.address,
        schoolType: school.type,
        contactPerson: school.person,
        phone: school.phone,
        altPhone: school.alt,
      },
      allowDuplicate
    );

    await refreshSchools();

    return result.id;
  }

  // Edit existing school details and status
  async function updateSchool(
    id: string,
    updates: Partial<Omit<School, 'id' | 'visits'>>
  ) {
    await updateSchoolAction(id, {
      ...(updates.name !== undefined && {
        name: updates.name,
      }),
      ...(updates.district !== undefined && {
        district: updates.district,
      }),
      ...(updates.town !== undefined && {
        town: updates.town,
      }),
      ...(updates.address !== undefined && {
        address: updates.address,
      }),
      ...(updates.type !== undefined && {
        schoolType: updates.type,
      }),
      ...(updates.person !== undefined && {
        contactPerson: updates.person,
      }),
      ...(updates.phone !== undefined && {
        phone: updates.phone,
      }),
      ...(updates.alt !== undefined && {
        altPhone: updates.alt,
      }),
      ...(updates.status !== undefined && {
        status: updates.status as SchoolStatus,
      }),
    });

    await refreshSchools();
  }

  const store: Store = {
    schools,
    filters,
    loading,
    setFilters,
    getSchool,
    addVisit,
    addSchool,
    addSchoolWithoutVisit,
    updateSchool,
  };

  return (
    <StoreCtx.Provider value={store}>
      {pathname !== '/login' && loading ? <LoadingScreen label="Loading your schools..." /> : children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreCtx);

  if (!context) {
    throw new Error(
      'useStore must be used inside StoreProvider'
    );
  }

  return context;
}
