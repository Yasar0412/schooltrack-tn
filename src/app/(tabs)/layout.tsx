import Sidebar from '@/components/Sidebar';

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      {children}
     
    </>
  );
}
