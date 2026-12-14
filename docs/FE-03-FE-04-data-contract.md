# FE-03 / FE-04 – Dữ liệu mock và đối chiếu với schema Backend

UI chỉ đọc dữ liệu qua `src/features/rooms/api/roomsApi.ts` (hiện trả mock). Khi Backend có API, chỉ cần
đổi thân các hàm trong file này và ánh xạ response về kiểu `Room` / `Building` (`src/types/room.ts`).

## Ánh xạ `Room` ↔ `prisma/schema.prisma`

| FE (`Room`) | Backend | Ghi chú |
|---|---|---|
| `roomCode`, `floor`, `areaM2`, `maxOccupants` | `Room.*` | Khớp |
| `priceVnd` | `Room.monthlyRent` | Prisma `Decimal` → cần ép về `number` khi map |
| `depositVnd` | `Room.depositRequired` | |
| `electricityPerKwhVnd`, `waterPerM3Vnd` | `Room.electricityRate`, `Room.waterRate` | |
| `status` (`available`/`reserved`/`occupied`) | `Room.occupancyStatus` (string) | **Chưa rõ danh sách giá trị** → cần BE chốt rồi viết hàm map |
| `images[]` | `RoomImage.imageUrl` (theo `sortOrder`) | |
| `serviceFees[]` | `RoomServiceFee` (`feeName`, `monthlyAmount`, `isRequired`) | Khớp |
| `roomAmenities[]` / `propertyAmenities[]` | `Amenity.name` + `scope` (room/property) | Icon trong Figma chưa có trong DB (FE tự map theo tên) |
| `propertyName` | `Property.name` | |
| `houseRules` (text, mỗi dòng một quy định) | `Property.houseRules` | |

## Chưa có trong schema (đang là dữ liệu FE/mock) – cần thống nhất với Backend
1. **Tiêu đề tin đăng** (`Room.name`, vd "Phòng Studio ban công thoáng mát"): bảng `rooms` chỉ có `room_code`.
2. **Mô tả phòng** (`description`) và **điều kiện thuê** (`rentalConditions`).
3. **Địa chỉ có cấu trúc** (phường / quận / thành phố): `Property.address` là một chuỗi text; bộ lọc "khu vực" cần quận.
4. **Loại phòng** (`roomType`, chỉ dùng ở Landing).
5. Phòng thuộc **Khu trọ** (building) ở Homepage: `Property` chưa có số phòng còn trống; cần endpoint tổng hợp.

## Dữ liệu minh họa (placeholder)
Các giá trị sau chưa có trong Figma export nên đang tạm điền trong `mockRooms.ts` (khối `PLACEHOLDER_DETAIL`):
số người tối đa, tiền cọc, đơn giá điện/nước, phí dịch vụ, tiện ích khu trọ, mô tả, điều kiện thuê, nội quy.
Cần thay bằng số liệu từ Figma "Detail Room".

## Ngoài phạm vi (theo ticket)
AI Search / NLP / RAG, đặt lịch, giữ phòng, thanh toán cọc, ký hợp đồng.
Ô tìm kiếm Homepage hiện là so khớp chuỗi theo luật cố định (`features/rooms/filters.ts`), không dùng AI.
