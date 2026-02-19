"use server"; 

import { cookies } from 'next/headers';

// Function to set the token
export async function setAccessCookie(token: string) {
  const cookieStore = await cookies();
  
  cookieStore.set('session_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 1 day
  });
}

// Bonus: Function to delete the token (useful for your Logout functionality)
export async function deleteAccessCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('session_token');
}

// Bonus: Function to get the token (useful for checking if a user is logged in)
export async function getAccessCookie() {
  const cookieStore = await cookies();
  return cookieStore.get('session_token')?.value;
}