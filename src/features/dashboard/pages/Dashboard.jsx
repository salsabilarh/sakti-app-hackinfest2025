/**
 * @file features/dashboard/pages/Dashboard.jsx
 * @description Halaman utama setelah login. Menampilkan banner sambutan dan
 *   asisten virtual Botpress yang disematkan (embedded webchat).
 *
 *   Seluruh logika Botpress ada di hooks/useBotpressWebchat.js.
 */

import React from 'react';
import { Helmet }       from 'react-helmet';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { useAuth }       from '@/store/AuthContext';
import WelcomeBanner     from '../components/WelcomeBanner';
import { BOTPRESS } from '@/constants';
import { useBotpressWebchat } from '../hooks/useBotpressWebchat';

function Dashboard() {
  const { user } = useAuth();
  useBotpressWebchat();

  return (
    <>
      <Helmet><title>Dashboard | SAKTI Platform</title></Helmet>

      <div className="space-y-6">
        <WelcomeBanner userName={user?.full_name} />

        <Card className="border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Asisten Virtual SAKTI</CardTitle>
            <CardDescription>Tanyakan apa saja tentang layanan dan dokumentasi SUCOFINDO.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-[60vh] w-full overflow-hidden rounded-xl border sm:h-[65vh] lg:h-[70vh]">
              {/* Botpress menempelkan webchat ke elemen ber-id HOST_ID */}
              <div id={BOTPRESS.HOST_ID} className="absolute inset-0" />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default Dashboard;
