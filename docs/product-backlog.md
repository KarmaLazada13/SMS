# Product Backlog — Hệ thống Quản lý Sinh viên (SMS)

Vai trò: **Admin**, **Giảng viên (GV)**, **Sinh viên (SV)**.

| Mã | User story | Tiêu chí chấp nhận (tóm tắt) | Sprint |
|----|-----------|------------------------------|--------|
| US01 | Là Admin, tôi muốn **thêm sinh viên** để lưu hồ sơ và tạo tài khoản cho SV. | Mã SV không trùng; nhập đủ trường bắt buộc; tự tạo tài khoản STUDENT, mật khẩu = ngày sinh `ddmmyyyy`. | S2 |
| US02 | Là Admin, tôi muốn **xem, tìm kiếm, lọc danh sách sinh viên** theo tên/mã/lớp, có phân trang. | Tìm theo mã hoặc tên; lọc theo lớp; trả `{ data, meta }`. | S2 |
| US03 | Là Admin, tôi muốn **sửa và xóa hồ sơ sinh viên**; là SV, tôi muốn **xem hồ sơ của mình**. | Sửa được thông tin; xóa mềm (không hiện trong danh sách); SV chỉ xem hồ sơ của chính mình. | S2 |
| US04 | Là Admin, tôi muốn **quản lý học phần** (thêm/sửa/xóa). | Mã học phần không trùng; số tín chỉ 1–10. | S3 |
| US05 | Là Admin, tôi muốn **mở lớp học phần** theo học kỳ, có sĩ số tối đa. | Lớp gắn với học phần + học kỳ; sĩ số > 0. | S3 |
| US06 | Là Admin, tôi muốn **phân công giảng viên** cho lớp học phần; là GV, tôi muốn **xem các lớp mình dạy**. | GV chỉ thấy lớp được phân công. | S3 |
| US07 | Là Admin, tôi muốn **ghi danh sinh viên** vào lớp học phần. | Báo lỗi `NOT_FOUND`, `DUPLICATE_COURSE` (đã ghi danh cùng học phần trong kỳ), `SECTION_FULL` (409); không vượt sĩ số. | S4 |
| US08 | Là Admin/GV, tôi muốn **xem danh sách SV của lớp học phần**; là SV, tôi muốn xem các lớp mình đã ghi danh. | GV chỉ xem lớp mình dạy. | S4 |
| US09 | Là Admin, tôi muốn **hủy ghi danh**. | Chỉ hủy khi chưa có điểm; giảm sĩ số hiện tại. | S4 |
| US10 | Là GV, tôi muốn **nhập/sửa điểm** lớp mình dạy, hệ thống tự tính điểm tổng và quy đổi. | Tổng = CC×0,1 + GK×0,3 + CK×0,6, làm tròn 1 số lẻ; quy đổi theo thang cấu hình; GV không sửa lớp người khác. | S5 |
| US11 | Là GV, tôi muốn **khóa điểm** lớp; sau khi khóa chỉ Admin được sửa. | Không khóa được nếu còn SV thiếu điểm. | S5 |
| US12 | Là SV, tôi muốn **xem bảng điểm và GPA**. | GPA hệ 4 chỉ tính điểm đã khóa; học lại lấy lần cao nhất. | S5 |
| US13 | Là người dùng, tôi muốn **đăng nhập** bằng email và mật khẩu. | Sai thông tin → báo lỗi; đúng → vào trang chủ, thấy menu theo vai trò. | S1 |
| US14 | Là hệ thống, tôi muốn **phân quyền theo vai trò** để mỗi người chỉ dùng chức năng được phép. | Chưa đăng nhập → 401; sai vai trò → 403; menu chỉ hiện mục được phép. | S1 |
| US15 | Là người dùng, tôi muốn **đăng xuất**. | Xóa token, quay về trang đăng nhập; không vào lại trang cần đăng nhập. | S1 |

Sprint 6: kiểm thử tổng thể, sửa lỗi, hoàn thiện giao diện và tài liệu.
