export const labIds = ["training", "k6", "invoice", "interpreter"];
export const caseIds = ["sql", "queue", "locking"];
export const languages = ["en", "ja", "vi"] as const;
export type Language = (typeof languages)[number];
export function language(value: string | null): Language | undefined {
  return languages.find((code) => code === (value === "jp" ? "ja" : value));
}
export function translate(lang: Language) {
  return (en: string, ja: string, vi: string) => ({ en, ja, vi })[lang];
}
export type Translate = ReturnType<typeof translate>;
export const cv = import.meta.env.BASE_URL + "CV_PhanQuangThai_PHP_202612.pdf";
export const github = "https://github.com/pqthai1912";
export const email = "thaiphan1912@gmail.com";
export const commands = [
  "whoami",
  "skills",
  "experience",
  "projects",
  "achievements",
  "lab",
  "contact",
  "download cv",
  "lang en",
  "lang jp",
  "lang vi",
  "theme light",
  "theme dark",
  "help",
  "clear",
];
export function profile(t: Translate) {
  const nav = {
    home: t("Home", "概要", "Tổng quan"),
    projects: t("Projects", "事例", "Dự án"),

    experience: t("Experience", "職務経歴", "Kinh nghiệm"),
    lab: t("Lab", "個人開発", "Lab"),
    skills: t("Skills", "スキル", "Kỹ năng"),
    contact: t("Contact", "連絡先", "Liên hệ"),
  };
  const projects = [
    {
      name: t("SQL optimization", "SQLの高速化", "Tối ưu SQL"),
      result: t("30 min → 0.3 s", "30分 → 0.3秒", "30 phút → 0,3 giây"),
      title: t(
        "Real Estate Management Platform",
        "不動産管理システム",
        "Nền tảng quản lý bất động sản",
      ),
      dates: t(
        "Apr 2023 – Dec 2025",
        "2023年4月〜2025年12月",
        "04/2023 – 12/2025",
      ),
      stack: "CakePHP · MySQL · AWS S3",
      summary: t(
        "I analyzed the execution plan and refined the query filters.",
        "実行計画を分析し、検索条件を見直しました。",
        "Tôi phân tích kế hoạch thực thi và điều chỉnh điều kiện lọc.",
      ),
      detail: t(
        "A query took 30 minutes to finish. After reviewing how MySQL executed it and revising the filters, I brought it down to 0.3 seconds. I also fixed S3 pagination so the application could list more than 1,000 objects.",
        "30分かかっていたクエリを、実行計画の分析と絞り込み条件の改善で0.3秒に短縮しました。S3のページネーションも修正し、1,000件を超えるオブジェクトを取得できるようにしました。",
        "Từ kế hoạch thực thi của MySQL, tôi điều chỉnh bộ lọc để giảm thời gian truy vấn từ 30 phút xuống 0,3 giây. Tôi cũng sửa phân trang S3 để lấy đủ danh sách vượt quá 1.000 đối tượng.",
      ),
    },
    {
      name: t("Laravel queues", "Laravelキュー", "Hàng đợi Laravel"),
      result: t(
        "237-page PDF export",
        "237ページのPDF出力",
        "Xuất PDF 237 trang",
      ),
      title: t(
        "Employee Evaluation System",
        "人事評価システム",
        "Hệ thống đánh giá nhân viên",
      ),
      dates: t(
        "Dec 2025 – Sep 2026",
        "2025年12月〜2026年9月",
        "12/2025 – 09/2026",
      ),
      stack: "Laravel · Vue.js · Inertia · dompdf",
      summary: t(
        "I moved a 237-page PDF export to background jobs.",
        "237ページのPDF出力をバックグラウンド処理に移行しました。",
        "Tôi chuyển tác vụ xuất PDF 237 trang sang xử lý nền.",
      ),
      detail: t(
        "The synchronous export exceeded the 30-second POST timeout. I dispatched a batch of Laravel jobs so dompdf could finish after the request returned. An in-app notification tells users when the file is ready.",
        "同期処理ではPOSTの制限時間（30秒）を超えていました。Laravelのバッチジョブでdompdfの処理を継続し、完成時にアプリ内で通知するようにしました。",
        "Xuất đồng bộ vượt giới hạn 30 giây của yêu cầu POST. Tôi dùng Laravel batch jobs để dompdf tiếp tục chạy sau khi trả phản hồi, rồi thông báo trong ứng dụng khi tệp sẵn sàng.",
      ),
    },
    {
      name: t("Database locking", "データベースロック", "Khóa dữ liệu"),
      result: t(
        "Concurrent stock updates",
        "在庫の同時更新",
        "Cập nhật tồn kho đồng thời",
      ),
      title: t(
        "Electric Charger Management System",
        "充電器管理システム",
        "Hệ thống quản lý trạm sạc",
      ),
      dates: t(
        "Sep 2023 – Dec 2025",
        "2023年9月〜2025年12月",
        "09/2023 – 12/2025",
      ),
      stack: "Laravel · jQuery · MySQL",
      summary: t(
        "Compare two orders competing for the same stock.",
        "同じ在庫への同時注文を比較します。",
        "So sánh hai đơn hàng cùng cập nhật một mặt hàng.",
      ),
      detail: t(
        "I chose between optimistic and pessimistic locking based on the risk of competing updates. I also designed the stock workflow to prevent invalid operations. The order quantities here are illustrative.",
        "競合の可能性に応じて楽観ロックと悲観ロックを使い分け、不正な在庫操作を防ぐ画面フローを設計しました。注文数は説明用の例です。",
        "Tôi chọn khóa lạc quan hoặc bi quan theo rủi ro xung đột, đồng thời thiết kế luồng thao tác để tránh cập nhật tồn kho sai. Số lượng đơn hàng ở đây là ví dụ minh họa.",
      ),
    },
  ];
  const labs = [
    {
      title: "k6 Load Testing Lab",
      stack: "k6 · Node.js · Laravel · Apache",
      url: github + "/k6_load_testing",
      summary: t(
        "Comparing the same API across three local servers.",
        "同一APIを3つのローカル環境で比較。",
        "So sánh cùng một API trên ba máy chủ cục bộ.",
      ),
      detail: t(
        "Throughput in the 02-load run on Windows, 21 Nov 2026. The PHP development server exceeded both latency thresholds. These results apply to this machine and configuration.",
        "2026年11月21日、Windowsでの02-loadの結果。PHPの開発サーバーはp95とp99の両方で基準値を超えました。数値はこの構成での測定値です。",
        "Thông lượng kịch bản 02-load trên Windows ngày 21/11/2026. Máy chủ phát triển PHP vượt cả hai ngưỡng độ trễ. Số liệu chỉ áp dụng cho cấu hình đo này.",
      ),
    },
    {
      title: "Invoice OCR & Review",
      url: github + "/handling-invoice-by-ai",
      stack: "FastAPI · PDFium · Windows OCR · SQLite / MySQL",
      summary: t(
        "Extract and review invoice fields from a PDF.",
        "PDF請求書から項目を抽出して確認。",
        "Trích xuất và rà soát thông tin hóa đơn PDF.",
      ),
      detail: t(
        "Compare extracted values with the original invoice and correct them before approval. The review history keeps the original suggestion.",
        "元の請求書と抽出値を照合し、承認前に修正します。抽出時の候補は履歴に残ります。",
        "Đối chiếu từng trường với hóa đơn gốc, chỉnh sửa trước khi duyệt và lưu lại đề xuất ban đầu.",
      ),
    },
    {
      title: "Laravel Training Test Cases",
      stack: "PHP · Laravel · MySQL · PHPUnit",
      url: github + "/training-test-case-for-dev",
      summary: t(
        "Practice test design with a user management app.",
        "ユーザー管理アプリでテスト設計を学習。",
        "Thực hành thiết kế ca kiểm thử cho ứng dụng quản lý người dùng.",
      ),
      detail: t(
        "The repository pairs a Laravel demo with two test case workbooks. Explore login, validation and permissions from the UI to the API.",
        "Laravelのデモと2冊のテストケース集で、ログイン、入力検証、権限制御を画面とAPIの両面から確認できます。",
        "Dự án kết hợp bản demo Laravel và hai bộ test case Excel, bao gồm đăng nhập, kiểm tra đầu vào và phân quyền từ giao diện tới API.",
      ),
    },
    {
      title: t("Meeting Interpreter", "会議通訳", "Thông dịch cuộc họp"),
      url: github + "/meeting-interpreter",
      stack: "Faster-Whisper · llama.cpp",
      summary: t(
        "Translate English and Japanese meetings into Vietnamese locally.",
        "英語・日本語の会議をローカルでベトナム語に翻訳。",
        "Dịch cuộc họp tiếng Anh và tiếng Nhật sang tiếng Việt trên máy.",
      ),
      detail: t(
        "Whisper transcribes speech. A local translation model uses participant roles and recent dialogue to choose Vietnamese forms of address. Notes include both languages and timestamps.",
        "Whisperで文字起こしを行い、ローカルモデルが役割と直近の会話をもとにベトナム語の呼称を選びます。両言語の発言と時刻を記録します。",
        "Whisper nhận dạng lời nói. Mô hình dịch cục bộ dùng vai trò người tham gia và hội thoại gần nhất để chọn cách xưng hô. Ghi chú lưu cả hai ngôn ngữ kèm thời gian.",
      ),
    },
  ];
  return { nav, projects, labs: [labs[2], labs[0], labs[1], labs[3]] };
}
export type Project = ReturnType<typeof profile>["projects"][number];
