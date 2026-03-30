# AI Agent Workspace

Hệ thống AI Agent tự động được xây dựng bằng Next.js (Express + Vite) và TypeScript, tích hợp LM Studio.

## 🚀 Chức năng chính
- **AI Agent:** Kết nối LM Studio (Local API) để xử lý yêu cầu.
- **Workspace Isolation:** Agent chỉ thao tác trong thư mục `./workspace`.
- **Web Crawling:** Tự động crawl nội dung web để làm context cho AI.
- **Code Generation:** Sinh toàn bộ project code dựa trên yêu cầu.
- **Task Management:** Theo dõi tiến độ và trạng thái nhiệm vụ real-time qua SSE.
- **Logging:** Hệ thống log chi tiết cho từng nhiệm vụ.

## 🛠 Cài đặt & Chạy
1. **LM Studio:**
   - Tải và cài đặt [LM Studio](https://lmstudio.ai/).
   - Load một model (ví dụ: Mistral 7B).
   - Bật **Local Inference Server** (mặc định port 1234).
2. **Cấu hình:**
   - Mặc định app kết nối tới `http://localhost:1234/v1`.
   - Có thể cấu hình qua biến môi trường `LM_STUDIO_URL`.
3. **Chạy ứng dụng:**
   - `npm install`
   - `npm run dev`

## 📁 Cấu trúc thư mục
- `src/lib/agent/`: Chứa logic cốt lõi của agent (Orchestrator, Crawler, FileGuard, ...).
- `workspace/`: Thư mục làm việc của agent.
- `logs/`: Lưu trữ file log của các task.
- `server.ts`: Backend Express xử lý API và SSE.

## 🔐 Bảo mật
- `FileSystemGuard` đảm bảo agent không thể truy cập file ngoài thư mục `workspace`.
- Sử dụng `path.resolve` để ngăn chặn path traversal attacks.

## 📈 Mở rộng
- Có thể tích hợp thêm các tool khác vào `AgentOrchestrator`.
- Thay thế LM Studio bằng OpenAI API hoặc các LLM provider khác bằng cách cập nhật `LMStudioClient`.
