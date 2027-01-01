import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types';
import {
  PASSWORD_RULE_MESSAGE,
  hasMinPasswordLength,
  hasPasswordLowercase,
  hasPasswordNumber,
  hasPasswordSpecialChar,
  hasPasswordUppercase,
  hasValidMaxPasswordLength,
  isStrongBackendPassword,
  isValidEmail,
  isValidVnPhone,
} from '@/utils/validators';
import { useToast } from '@/components/ui/ToastProvider';
import {
  EyeIcon,
  EyeOffIcon,
  AlertCircleIcon,
  SpinnerIcon,
} from '@/components/ui/icons';
import { useRegister } from '../hooks/useRegister';
import RegisterSubHeader from './RegisterSubHeader';
import PasswordCriteria from './PasswordCriteria';
import RegisterBanner from './RegisterBanner';
import AuthFooter from './AuthFooter';
import type { RentMateRegisterProps } from '../types';

function getFirstFieldError(
  fieldErrors: Record<string, string[]> | undefined,
  key: string,
): string | undefined {
  const list = fieldErrors?.[key];
  return Array.isArray(list) && list.length > 0 ? list[0] : undefined;
}

export const RentMateRegister: React.FC<RentMateRegisterProps> = ({
  onSuccess,
  className = '',
}) => {
  const navigate = useNavigate();
  const toast = useToast();
  const registerMutation = useRegister();

  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  const isLoading = registerMutation.isPending;

  const hasMinLength = hasMinPasswordLength(password);
  const hasValidMaxBytes = hasValidMaxPasswordLength(password);
  const hasLowercase = hasPasswordLowercase(password);
  const hasUppercase = hasPasswordUppercase(password);
  const hasNumber = hasPasswordNumber(password);
  const hasSpecialChar = hasPasswordSpecialChar(password);
  const isPasswordValid = isStrongBackendPassword(password);
  const isConfirmMatching = confirmPassword ? password === confirmPassword : true;

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || trimmedName.length > 150) {
      setFieldErrors({ fullName: ['Họ và tên phải từ 1 đến 150 ký tự.'] });
      setErrorMessage('Vui lòng kiểm tra lại họ và tên.');
      return;
    }
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setFieldErrors({ email: ['Vui lòng nhập địa chỉ email hợp lệ.'] });
      setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (!isValidVnPhone(trimmedPhone)) {
      setFieldErrors({
        phone: ['Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.'],
      });
      setErrorMessage('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.');
      return;
    }
    if (!isPasswordValid) {
      setFieldErrors({ password: [PASSWORD_RULE_MESSAGE] });
      setErrorMessage(PASSWORD_RULE_MESSAGE);
      return;
    }
    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: ['Mật khẩu xác nhận không trùng khớp.'] });
      setErrorMessage('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    if (!acceptedTerms) {
      setFieldErrors({ acceptedTerms: ['Vui lòng đồng ý với điều khoản dịch vụ.'] });
      setErrorMessage('Vui lòng đồng ý với điều khoản dịch vụ trước khi đăng ký.');
      return;
    }

    try {
      const response = await registerMutation.mutateAsync({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        password,
        confirmPassword,
        acceptedTerms: true,
        role: 'tenant',
      });

      toast.success(response.message);

      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        redirectTimerRef.current = null;
        if (onSuccess) {
          onSuccess();
        } else {
          navigate(ROUTES.LOGIN);
        }
      }, 1500);
    } catch (err: unknown) {
      const apiErr = err as Partial<ApiError> | null;
      if (apiErr?.errors && typeof apiErr.errors === 'object') {
        setFieldErrors(apiErr.errors);
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Đăng ký tài khoản không thành công. Vui lòng kiểm tra lại thông tin!';
      setErrorMessage(msg);
    }
  };

  const fullNameError = getFirstFieldError(fieldErrors, 'fullName');
  const emailError = getFirstFieldError(fieldErrors, 'email');
  const phoneError = getFirstFieldError(fieldErrors, 'phone');
  const passwordError = getFirstFieldError(fieldErrors, 'password');
  const confirmPasswordError = getFirstFieldError(fieldErrors, 'confirmPassword');
  const acceptedTermsError = getFirstFieldError(fieldErrors, 'acceptedTerms');

  return (
    <div
      className={`min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-[#091540] ${className}`}
    >
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-20 min-h-screen overflow-y-auto">
        <RegisterSubHeader />

        <div className="max-w-md w-full mx-auto my-auto py-6">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#091540] font-heading tracking-tight">
              Tạo tài khoản RentMate
            </h1>
            <p className="text-sm text-[#6E7DB4] mt-1.5 font-sans">
              Bắt đầu hành trình tìm nơi ở phù hợp với bạn.
            </p>
          </div>

          <p className="mb-5 rounded-lg border border-[#D8ECFA] bg-[#F5F9FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#425285]">
            Tài khoản mới mặc định là <span className="font-semibold text-[#091540]">Người thuê</span>.
            Nếu bạn là chủ trọ, hãy đăng nhập và gửi hồ sơ xác minh trong mục{' '}
            <span className="font-semibold text-[#091540]">Hồ sơ cá nhân</span>.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5 animate-fadeIn"
            >
              <AlertCircleIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="register-fullname"
                className="text-sm font-medium text-[#091540] mb-1.5 block"
              >
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input
                id="register-fullname"
                type="text"
                required
                autoComplete="name"
                maxLength={150}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearFieldError('fullName');
                }}
                aria-invalid={fullNameError ? true : undefined}
                placeholder="Nguyễn Văn A"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#091540] placeholder:text-[#9FA8CD] focus:outline-none focus:ring-2 transition ${
                  fullNameError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-[#D8ECFA] focus:border-[#1B2CC1] focus:ring-[#1B2CC1]/15'
                }`}
              />
              {fullNameError && (
                <p className="text-xs text-red-500 mt-1 font-medium">{fullNameError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="text-sm font-medium text-[#091540] mb-1.5 block"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                maxLength={255}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                aria-invalid={emailError ? true : undefined}
                placeholder="name@example.com"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#091540] placeholder:text-[#9FA8CD] focus:outline-none focus:ring-2 transition ${
                  emailError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-[#D8ECFA] focus:border-[#1B2CC1] focus:ring-[#1B2CC1]/15'
                }`}
              />
              {emailError && (
                <p className="text-xs text-red-500 mt-1 font-medium">{emailError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-phone"
                className="text-sm font-medium text-[#091540] mb-1.5 block"
              >
                Số điện thoại <span className="text-red-500">*</span>
              </label>
              <input
                id="register-phone"
                type="tel"
                inputMode="numeric"
                required
                autoComplete="tel"
                maxLength={15}
                value={phone}
                onChange={(e) => {
                  let digits = e.target.value.replace(/[^\d+]/g, '');
                  if (digits.startsWith('+84')) {
                    digits = `0${digits.slice(3)}`;
                  } else if (digits.startsWith('84') && digits.length >= 11) {
                    digits = `0${digits.slice(2)}`;
                  }
                  setPhone(digits.replace(/[^\d]/g, '').slice(0, 10));
                  clearFieldError('phone');
                }}
                aria-invalid={phoneError ? true : undefined}
                placeholder="0901234567"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#091540] placeholder:text-[#9FA8CD] focus:outline-none focus:ring-2 transition ${
                  phoneError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-[#D8ECFA] focus:border-[#1B2CC1] focus:ring-[#1B2CC1]/15'
                }`}
              />
              {phoneError && (
                <p className="text-xs text-red-500 mt-1 font-medium">{phoneError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="text-sm font-medium text-[#091540] mb-1.5 block"
              >
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  aria-invalid={passwordError ? true : undefined}
                  placeholder="Tạo mật khẩu"
                  className={`w-full px-4 py-2.5 pr-10 rounded-lg border text-sm text-[#091540] placeholder:text-[#9FA8CD] focus:outline-none focus:ring-2 transition ${
                    passwordError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-[#D8ECFA] focus:border-[#1B2CC1] focus:ring-[#1B2CC1]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="text-xs text-red-500 mt-1 font-medium">{passwordError}</p>
              )}

              <PasswordCriteria
                hasMinLength={hasMinLength}
                hasLetterAndNumber={hasLowercase && hasUppercase && hasNumber}
                hasValidMaxBytes={hasValidMaxBytes}
                hasLowercase={hasLowercase}
                hasUppercase={hasUppercase}
                hasNumber={hasNumber}
                hasSpecialChar={hasSpecialChar}
              />
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="text-sm font-medium text-[#091540] mb-1.5 block"
              >
                Xác nhận mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError('confirmPassword');
                  }}
                  aria-invalid={confirmPasswordError || (!isConfirmMatching && confirmPassword) ? true : undefined}
                  placeholder="Nhập lại mật khẩu"
                  className={`w-full px-4 py-2.5 pr-10 rounded-lg border text-sm text-[#091540] placeholder:text-[#9FA8CD] focus:outline-none focus:ring-2 transition ${
                    confirmPasswordError || (!isConfirmMatching && confirmPassword)
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-[#D8ECFA] focus:border-[#1B2CC1] focus:ring-[#1B2CC1]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                >
                  {showConfirmPassword ? (
                    <EyeOffIcon className="w-4 h-4" />
                  ) : (
                    <EyeIcon className="w-4 h-4" />
                  )}
                </button>
              </div>

              {(confirmPasswordError || (!isConfirmMatching && confirmPassword)) && (
                <p className="text-xs text-red-500 mt-1 font-medium">
                  {confirmPasswordError || 'Mật khẩu xác nhận không trùng khớp.'}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-accepted-terms"
                className="flex items-start gap-2.5 text-xs text-[#6E7DB4] cursor-pointer select-none"
              >
                <input
                  id="register-accepted-terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearFieldError('acceptedTerms');
                  }}
                  aria-invalid={acceptedTermsError ? true : undefined}
                  className="mt-0.5 w-4 h-4 rounded border-[#D8ECFA] text-[#1B2CC1] accent-[#1B2CC1] cursor-pointer"
                />
                <span>
                  Tôi đồng ý với{' '}
                  <Link
                    to={ROUTES.TERMS}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1B2CC1] font-medium hover:underline"
                  >
                    điều khoản dịch vụ
                  </Link>{' '}
                  và{' '}
                  <Link
                    to={ROUTES.PRIVACY}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1B2CC1] font-medium hover:underline"
                  >
                    chính sách bảo mật
                  </Link>{' '}
                  của RentMate. <span className="text-red-500">*</span>
                </span>
              </label>
              {acceptedTermsError && (
                <p className="text-xs text-red-500 mt-1 font-medium">{acceptedTermsError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#1B2CC1] hover:bg-[#16239A] active:bg-[#101A74] text-white font-medium text-sm rounded-lg shadow-sm transition-all duration-200 mt-6 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <SpinnerIcon className="w-4 h-4 animate-spin text-white" />
                  <span>Đang tạo tài khoản...</span>
                </>
              ) : (
                <span>Đăng ký</span>
              )}
            </button>

            <div className="text-center pt-3">
              <p className="text-sm text-slate-600">
                Đã có tài khoản?{' '}
                <Link
                  to={ROUTES.LOGIN}
                  className="text-[#1B2CC1] font-semibold hover:underline cursor-pointer transition"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        </div>

        <AuthFooter className="border-t-0 px-0 lg:px-0 pt-4" />
      </div>

      <div className="hidden lg:block relative h-full w-full overflow-hidden">
        <RegisterBanner />
      </div>
    </div>
  );
};

export default RentMateRegister;
