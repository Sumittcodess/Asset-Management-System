import React from 'react'
import DashBoard from './_components/DashBoard'
import { cookies } from 'next/headers'

async function page() {
  const cookieStore = await cookies();
  const AccessToken = cookieStore.get('Access_token')?.value;

  return (
    <div>
      {AccessToken ? <DashBoard /> : <p>Unauthorized access</p>}
    </div>
  )
}

export default page
