import React from 'react';
import { useParams } from 'react-router-dom';

import BookingConfirmationFeature from '@/features/booking-confirmation';

export const BookingConfirmationPage: React.FC = () => {
  const { id } = useParams();
  return <BookingConfirmationFeature key={id} />;
};

export default BookingConfirmationPage;
