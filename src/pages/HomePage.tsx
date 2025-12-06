import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { VehiclesSection } from '../components/VehiclesSection';
import { ReservationData } from '../types';

interface HomePageProps {
  reservation: Partial<ReservationData>;
  setReservation: (reservation: Partial<ReservationData>) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  reservation,
  setReservation
}) => {
  return (
    <div className="min-h-screen">
      <HeroSection
        reservation={reservation}
        setReservation={setReservation}
      />
      <VehiclesSection />
      <FeaturesSection />
    </div>
  );
};