"use client";
import { useState } from 'react';
import LandingPage from './LandingPage';
import DashboardRouter from './dashboard/page';

export default function Home() {

  return (
    <div className="bg-gray-50 min-h-screen">
      <LandingPage/>
    </div>
  );
}
