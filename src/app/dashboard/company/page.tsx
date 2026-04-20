import React from 'react'
import CompanyForm from './_component/CompanyForm'

export const metadata = {
  title: "Company",
  description: "Welcome to my website",
}

function page() {
  return (
    <div>
        <CompanyForm />
    </div>
  )
}

export default page
