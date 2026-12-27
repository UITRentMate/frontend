import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import { mapContractApiError } from '@/utils/contractValidators';

import type {
  AdminDashboardOverviewParams,
  AdminDashboardOverviewResponse,
  AdminDashboardTrendsParams,
  AdminDashboardTrendsResponse,
} from '../types';
import {
  buildAdminDashboardOverviewParams,
  buildAdminDashboardTrendsParams,
} from '../utils/validation';

const DASHBOARD_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  FORBIDDEN: 'Chỉ quản trị viên (ADMIN) mới được truy cập bảng điều khiển.',
  ACCOUNT_LOCKED: 'Tài khoản quản trị đã bị khóa hoặc chưa kích hoạt.',
  VALIDATION_ERROR: 'Bộ lọc thống kê không hợp lệ.',
};

export const adminDashboardApi = {
  async getOverview(
    params?: AdminDashboardOverviewParams,
    signal?: AbortSignal,
  ): Promise<AdminDashboardOverviewResponse> {
    const query = buildAdminDashboardOverviewParams(params);
    try {
      const response = await apiClient.get<AdminDashboardOverviewResponse>(
        ENDPOINTS.ADMIN_DASHBOARD.OVERVIEW,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        DASHBOARD_ERROR_MESSAGES,
        'Không thể tải số liệu tổng quan Admin Dashboard.',
      );
    }
  },

  async getTrends(
    params?: AdminDashboardTrendsParams,
    signal?: AbortSignal,
  ): Promise<AdminDashboardTrendsResponse> {
    const query = buildAdminDashboardTrendsParams(params);
    try {
      const response = await apiClient.get<AdminDashboardTrendsResponse>(
        ENDPOINTS.ADMIN_DASHBOARD.TRENDS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        DASHBOARD_ERROR_MESSAGES,
        'Không thể tải biểu đồ xu hướng vận hành.',
      );
    }
  },
};

export default adminDashboardApi;
