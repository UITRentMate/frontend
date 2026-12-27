import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import type { User, UserRole } from './user.types';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'eco' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'info' | 'campus' | 'verified' | 'success' | 'warning' | 'trade' | 'pass' | 'free' | 'condition';
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export interface SvgIconProps {
  className?: string;
  size?: number;
}

export interface RouteGuardProps {
  children?: ReactNode;
  redirectPath?: string;
}

export interface ProtectedRouteProps extends RouteGuardProps {
  requiredRole?: UserRole;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  showCloseButton?: boolean;
  className?: string;
  bodyClassName?: string;
}

export interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionElement?: ReactNode;
  className?: string;
}

export interface AuthLayoutProps {
  children?: ReactNode;
  headline?: string;
  subtext?: string;
  imageUrl?: string;
  className?: string;
}

export interface OwnerLayoutProps {
  children?: ReactNode;
  title?: string;
  className?: string;
}

export interface AdminLayoutProps {
  children?: ReactNode;
  className?: string;
}

export interface AdminSidebarContentProps {
  pendingKycCount: number;
  userName: string;
  userEmail: string;
  onNavigate?: () => void;
  onLogout: () => void;
}

export interface UserMenuDropdownProps {
  user: User;
  currentPath: string;
  onLogout: () => void;
}

export interface UserAvatarProps {
  name?: string;
  avatarUrl?: string;
  sizeClassName?: string;
  className?: string;
}

export type DialogVariant = 'home' | 'landing';

export interface DialogProps {
  title: string;
  onClose: () => void;
  variant?: DialogVariant;
  maxWidthClassName?: string;
  children: ReactNode;
}

export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

export interface StatePanelProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface LoadingStateProps {
  label?: string;
}

export interface DiscoveryIconProps {
  file: string;
  className?: string;
}

export interface SelectDropdownOption {
  value: string;
  label: string;
}

export interface SelectDropdownProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: ReadonlyArray<SelectDropdownOption>;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  menuClassName?: string;
  onChange: (value: string) => void;
}

