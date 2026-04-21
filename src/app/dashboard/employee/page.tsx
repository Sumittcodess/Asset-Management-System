import React from 'react';
import EmployeePage from './_components/EmployeePage';

export const metadata = {
  title: 'Employee',
  description: 'Welcome to my website',
};

function page() {
  return (
    <div>
      <EmployeePage />
    </div>
  );
}

export default page;
