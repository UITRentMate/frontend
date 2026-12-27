import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Dialog } from '../ui/Dialog';

type Notify = (title: string, text: string) => void;
const NoticeContext = createContext<Notify>(() => {});

/** Dùng cho các CTA/liên kết chưa tích hợp: chỉ thông báo, không giả lập nghiệp vụ thành công. */
export const useNotice = () => useContext(NoticeContext);
export const NOT_READY = 'Tính năng này chưa được kích hoạt trong phiên bản hiện tại.';

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ title: string; text: string } | null>(null);
  const notify = useCallback<Notify>((title, text) => {
    setNotice({ title, text });
  }, []);

  return (
    <NoticeContext.Provider value={notify}>
      {children}
      {notice && (
        <Dialog title={notice.title} onClose={() => setNotice(null)}>
          <p className="text-sm leading-6 text-muted">{notice.text}</p>
        </Dialog>
      )}
    </NoticeContext.Provider>
  );
}
