'use client';

import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Btn, Card, Item, Page, Sub, Top } from '@/components/ui';
import PushNotificationSetup from '@/components/PushNotificationSetup';

const ROWS = ['👥 Users & Roles', '🗂 Districts & Master Data', '⬇ Export Data (Excel)', '⚙ App Settings', 'ⓘ About'];

export default function Settings() {
  const router = useRouter();
  const back = () => router.back();
  return (
    <>
      <Top title="Settings" back={back} />
      <Page>
        <PushNotificationSetup />
        <Card className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-brand font-bold text-white">Y</div>
          <div><b>Yasar</b><Sub>Admin</Sub></div>
        </Card>
        {ROWS.map((r) => <Item key={r}><span className="flex-1">{r}</span>›</Item>)}
        {/* <Btn variant="danger" className="mt-6" onClick={() => { setAuth(false); router.push('/login'); }}>Logout</Btn> */}
      </Page>
    </>
  );
}
