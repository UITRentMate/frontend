import { NotificationsFeature } from '@/features/notifications';
import { useAuth } from '@/hooks/useAuth';

const NotificationsPage = () => {
  const { user } = useAuth();
  return <NotificationsFeature key={user?.id ?? 'anonymous'} />;
};

export default NotificationsPage;
