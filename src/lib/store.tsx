'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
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
  refreshSchools: () => Promise<void>;
  addVisit: (id: string, v: Omit<Visit, 'id'>) => Promise<void>;
  addSchool: (
    s: Omit<School, 'id' | 'visits'>,
    first: Omit<Visit, 'id'>,
    allowDuplicate?: boolean
  ) => Promise<string>;
  addSchoolWithoutVisit: (
    s: Omit<School, 'id' | 'visits'>,
    allowDuplicate?: boolean
  ) => Promise<string>;
  updateSchool: (
    id: string,
    updates: Partial<Omit<School, 'id' | 'visits'>>
  ) => Promise<void>;
}

const StoreCtx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const hasLoadedRef = useRef(false);
  const loadingRequestRef = useRef(false);

  const [filters, setFilters] = useState<Filters>({
    district: 'Krishnagiri',
    town: 'All',
    types: [],
    status: [],
  });

  // Keep the in-memory cache for the lifetime of the root provider.
  // Route changes must not trigger another database request or full-screen loader.
  useEffect(() => {
    if (pathname === '/login') {
      hasLoadedRef.current = false;
      setSchools([]);
      setLoading(false);
      return;
    }

    if (hasLoadedRef.current || loadingRequestRef.current) return;

    loadingRequestRef.current = true;
    setLoading(true);

    async function loadSchools() {
      try {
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
        hasLoadedRef.current = true;
        loadingRequestRef.current = false;
        setLoading(false);
      }
    }

    void loadSchools();
  }, [pathname]);

  // Mutations explicitly refresh the shared in-memory cache without blocking navigation.
  async function refreshSchools() {
    const result = await getSchoolsWithVisits();
    setSchools(result);
    hasLoadedRef.current = true;
  }

  function getSchool(id: string) {
    return schools.find((school) => school.id === id);
  }

  async function addVisit(id: string, visit: Omit<Visit, 'id'>) {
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

  async function updateSchool(
    id: string,
    updates: Partial<Omit<School, 'id' | 'visits'>>
  ) {
    await updateSchoolAction(id, {
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.district !== undefined && { district: updates.district }),
      ...(updates.town !== undefined && { town: updates.town }),
      ...(updates.address !== undefined && { address: updates.address }),
      ...(updates.type !== undefined && { schoolType: updates.type }),
      ...(updates.person !== undefined && { contactPerson: updates.person }),
      ...(updates.phone !== undefined && { phone: updates.phone }),
      ...(updates.alt !== undefined && { altPhone: updates.alt }),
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
    refreshSchools,
    addVisit,
    addSchool,
    addSchoolWithoutVisit,
    updateSchool,
  };

  return (
    <StoreCtx.Provider value={store}>
      {pathname !== '/login' && loading ? (
        <LoadingScreen label="Loading your schools..." />
      ) : (
        children
      )}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreCtx);

  if (!context) {
    throw new Error('useStore must be used inside StoreProvider');
  }

  return context;
}
