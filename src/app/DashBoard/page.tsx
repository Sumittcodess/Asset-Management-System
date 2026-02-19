import React from 'react'
import DashBoard from './_components/DashBoard'
import { cookies } from 'next/headers'

async function page() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session_token')?.value;

  return (
    <div>
      {sessionToken ? <DashBoard /> : <p>Unauthorized access</p>}
    </div>
  )
}

export default page
