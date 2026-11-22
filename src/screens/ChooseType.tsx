'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Card, H3, Page, Sub, Top } from '@/components/ui';

export default function ChooseType() {
  const router = useRouter();
  const back = () => router.back();
  return (
    <>
      <Top title="Add Visit" back={back} />
      <Page>
        <H3>Which school are you visiting?</H3>
        <Card className="mb-3 flex items-center gap-3" onClick={() => router.push('/visits/new/select')}>
          <Avatar>🏛</Avatar><div><b>Existing School</b><Sub>Add a visit / follow-up for a school already in your system</Sub></div>
        </Card>
        <Card className="flex items-center gap-3" onClick={() => router.push('/schools/new')}>
          <Avatar>＋</Avatar><div><b>New School</b><Sub>Add a new school and record your first visit</Sub></div>
        </Card>
      </Page>
    </>
  );
}
