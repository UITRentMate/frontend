import React, { useEffect, useState } from 'react';

import { isSafeAvatarUrl } from '@/utils';
import type { UserAvatarProps } from '@/types';

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  sizeClassName = 'w-7 h-7 text-xs',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [avatarUrl]);

  const trimmedUrl = typeof avatarUrl === 'string' ? avatarUrl.trim() : '';
  const canRenderImage = Boolean(trimmedUrl && isSafeAvatarUrl(trimmedUrl) && !hasError);
  const initial = (name ?? '').trim().charAt(0).toUpperCase() || 'U';

  return (
    <div
      className={`${sizeClassName} rounded-full bg-brand-500 text-white font-bold flex items-center justify-center overflow-hidden shrink-0 ${className}`}
    >
      {canRenderImage ? (
        <img
          src={trimmedUrl}
          alt={name || 'Avatar'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );
};

export default UserAvatar;
