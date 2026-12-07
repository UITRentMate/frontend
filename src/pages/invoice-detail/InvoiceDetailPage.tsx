import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import InvoiceDetailFeature from '@/features/invoice-detail';

export const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn hóa đơn để xem chi tiết
        </h1>
        <p className="text-sm text-text-muted">
          Truy cập từ danh sách hóa đơn để xem đầy đủ bảng kê khoản phí, đối chiếu chỉ số điện nước
          và lịch sử giao dịch thanh toán.
        </p>
        <div className="pt-1">
          <Link
            to={ROUTES.INVOICES}
            className="text-brand-500 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
          >
            Danh sách hóa đơn
          </Link>
        </div>
      </div>
    );
  }

  return <InvoiceDetailFeature key={id} invoiceId={id} />;
};

export default InvoiceDetailPage;
