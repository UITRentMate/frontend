import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  MULTIPART_UPLOAD_TIMEOUT_MS,
  assertUuid,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  BatchUploadResponse,
  DeleteRoomImageResponse,
  PropertyCoverImageResponse,
} from '../types';
import {
  isBatchUploadResponse,
  validateMediaImageFile,
  validateRoomImageBatch,
} from '../utils/validation';

const MEDIA_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  ROOM_IMAGE_LIMIT_EXCEEDED: 'Vượt quá giới hạn tối đa 10 ảnh của phòng trọ.',
  FILE_TOO_LARGE: 'Dung lượng file ảnh vượt quá giới hạn tối đa 5MB.',
  UNSUPPORTED_MEDIA_TYPE: 'Định dạng file ảnh không hợp lệ (chỉ nhận JPEG, PNG, WebP).',
  PROPERTY_NOT_FOUND: 'Khu trọ không tồn tại hoặc bạn không có quyền truy cập.',
  ROOM_NOT_FOUND: 'Phòng trọ không tồn tại hoặc bạn không có quyền truy cập.',
  IMAGE_NOT_FOUND: 'Hình ảnh phòng trọ không tồn tại.',
  FORBIDDEN: 'Bạn không có quyền quản lý hình ảnh này.',
  NOT_FOUND: 'Khu trọ, phòng trọ hoặc ảnh không tồn tại.',
  VALIDATION_ERROR: 'Dữ liệu tải ảnh lên không hợp lệ.',
};

export const mediaUploadsApi = {
  /**
   * POST /api/v1/landlord/properties/{propertyId}/cover-image
   * Field name: coverImage (JPEG/PNG/WebP <= 5MB)
   */
  async uploadPropertyCoverImage(
    propertyId: string,
    coverImage: File,
  ): Promise<PropertyCoverImageResponse> {
    const validPropertyId = assertUuid(propertyId, 'Mã khu trọ');
    const fileError = validateMediaImageFile(coverImage, 'Ảnh bìa khu trọ');
    if (fileError) throw new Error(fileError);

    const formData = new FormData();
    formData.append('coverImage', coverImage);

    try {
      const response = await apiClient.post<PropertyCoverImageResponse>(
        ENDPOINTS.MEDIA_UPLOADS.PROPERTY_COVER_IMAGE(validPropertyId),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        MEDIA_ERROR_MESSAGES,
        'Không thể tải ảnh bìa khu trọ lên Cloudinary.',
      );
    }
  },

  /**
   * POST /api/v1/landlord/rooms/{roomId}/images
   * Field name: images (array, max 10 files, each <= 5MB)
   * Handles 201 (all succeeded), 200 (partial success), and 400 with BatchUploadResponse body.
   */
  async uploadRoomImages(
    roomId: string,
    images: File[],
  ): Promise<BatchUploadResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    const batchError = validateRoomImageBatch(images);
    if (batchError) throw new Error(batchError);

    const formData = new FormData();
    for (const file of images) {
      formData.append('images', file);
    }

    try {
      const response = await apiClient.post<unknown>(
        ENDPOINTS.MEDIA_UPLOADS.ROOM_IMAGES(validRoomId),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
          validateStatus: (status) =>
            status === 200 || status === 201 || status === 400,
        },
      );

      if (isBatchUploadResponse(response.data)) {
        return response.data;
      }

      if (response.status === 400) {
        const errBody =
          typeof response.data === 'object' && response.data !== null
            ? (response.data as { code?: string; message?: string; traceId?: string; errors?: Record<string, string[]> })
            : {};
        throw mapContractApiError(
          { statusCode: 400, ...errBody },
          MEDIA_ERROR_MESSAGES,
          'Không thể tải bộ ảnh phòng trọ lên.',
        );
      }

      throw new Error('Phản hồi tải ảnh không đúng định dạng.');
    } catch (error) {
      throw mapContractApiError(
        error,
        MEDIA_ERROR_MESSAGES,
        'Không thể tải bộ ảnh phòng trọ lên Cloudinary.',
      );
    }
  },

  /**
   * DELETE /api/v1/landlord/rooms/{roomId}/images/{imageId}
   */
  async deleteRoomImage(
    roomId: string,
    imageId: string,
  ): Promise<DeleteRoomImageResponse> {
    const validRoomId = assertUuid(roomId, 'Mã phòng');
    const validImageId = assertUuid(imageId, 'Mã hình ảnh');

    try {
      const response = await apiClient.delete<DeleteRoomImageResponse>(
        ENDPOINTS.MEDIA_UPLOADS.DELETE_ROOM_IMAGE(validRoomId, validImageId),
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        MEDIA_ERROR_MESSAGES,
        'Không thể xóa hình ảnh phòng trọ.',
      );
    }
  },
};

export default mediaUploadsApi;
