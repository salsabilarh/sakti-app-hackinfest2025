/**
 * @file features/profile/pages/EditProfilePage.jsx
 * @description Profil Saya: ubah nama, ubah password, dan ajukan perubahan role/unit.
 */

import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { ArrowRightLeft, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/common/PageHeader';
import { useAuth } from '@/store/AuthContext';
import { isAdmin } from '@/utils/permissions';
import ProfileInfoCard from '../components/ProfileInfoCard';
import ChangePasswordCard from '../components/ChangePasswordCard';
import ChangeRequestDialog from '../components/ChangeRequestDialog';

function EditProfilePage() {
  const { user } = useAuth();
  const [requestOpen, setRequestOpen] = useState(false);

  return (
    <>
      <Helmet><title>Profil Saya | SAKTI Platform</title></Helmet>

      <PageHeader
        icon={UserCircle}
        title="Profil Saya"
        description="Kelola data akun dan keamanan password Anda."
        actions={!isAdmin(user) && (
          <Button variant="secondary" onClick={() => setRequestOpen(true)}>
            <ArrowRightLeft className="mr-2 size-4" aria-hidden="true" />
            Ajukan Perubahan Role/Unit
          </Button>
        )}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileInfoCard />
        <ChangePasswordCard />
      </div>

      {!isAdmin(user) && <ChangeRequestDialog open={requestOpen} onOpenChange={setRequestOpen} />}
    </>
  );
}

export default EditProfilePage;
