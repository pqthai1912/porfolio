export const labIds = ["training", "k6", "invoice", "interpreter"];
export const caseIds = ["sql", "queue", "locking", "csv", "api"];
export const languages = ["en", "ja", "vi"] as const;
export type Language = (typeof languages)[number];
export function language(value: string | null): Language | undefined {
  return languages.find((code) => code === (value === "jp" ? "ja" : value));
}
export function translate(lang: Language) {
  return (en: string, ja: string, vi: string) => ({ en, ja, vi })[lang];
}
export type Translate = ReturnType<typeof translate>;
export const cvFilename = "CV_Dev_PhanQuangThai_PHP_20261224.pdf";
// Keep previously shared CV links working.
export const cv = import.meta.env.BASE_URL + "CV_PhanQuangThai_PHP_202612.pdf?v=20261224";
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
  const teamSize = (n: number) =>
    t(`${n} members`, `チーム${n}名`, `${n} thành viên`);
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
      teamSize: teamSize(8),
      stack: "CakePHP · MySQL · AWS S3",
      summary: t(
        "I replaced a correlated subquery with ROW_NUMBER() after reviewing the execution plan.",
        "実行計画を分析し、相関サブクエリをROW_NUMBER()に置き換えました。",
        "Tôi phân tích kế hoạch thực thi và thay truy vấn con tương quan bằng ROW_NUMBER().",
      ),
      detail: t(
        "I analyzed the MySQL execution plan and replaced a correlated subquery with the ROW_NUMBER() window function. Query time dropped from 30 minutes to 0.3 seconds. I also fixed S3 pagination to retrieve more than 1,000 objects.",
        "MySQLの実行計画を分析し、相関サブクエリをウィンドウ関数ROW_NUMBER()に置き換え、処理時間を30分から0.3秒に短縮しました。S3では1,000件を超えるオブジェクトも取得できるようページネーションを修正しました。",
        "Tôi phân tích kế hoạch thực thi MySQL và thay truy vấn con tương quan bằng hàm cửa sổ ROW_NUMBER(), giảm thời gian từ 30 phút xuống 0,3 giây. Tôi cũng sửa phân trang S3 để lấy đủ hơn 1.000 đối tượng.",
      ),
      contributions: [
        {
          label: t("Third-party APIs", "外部API連携", "Tích hợp API bên thứ ba"),
          text: t(
            "I integrated third-party APIs to sync building counts, construction project data and other property records. Failed requests were retried up to three times.",
            "外部APIを連携して建物の棟数や建設プロジェクトなどの物件管理データを同期しました。リクエストが失敗した場合は最大3回再試行する仕組みを実装しました。",
            "Tôi tích hợp API bên thứ ba để đồng bộ số lượng tòa nhà, dữ liệu dự án xây dựng và thông tin quản lý bất động sản. Khi yêu cầu thất bại, hệ thống thử lại tối đa 3 lần.",
          ),
        },
      ],
      printDetail: t(
        "I integrated property APIs with up to three retries per failed request. Replacing a correlated MySQL subquery with ROW_NUMBER() cut query time from 30 minutes to 0.3 seconds.",
        "物件データの外部API連携に最大3回の再試行を実装。MySQLの相関サブクエリをROW_NUMBER()に置き換え、30分から0.3秒に短縮しました。",
        "Tôi đồng bộ dữ liệu bất động sản qua API với tối đa 3 lần thử lại. Thay truy vấn con tương quan bằng ROW_NUMBER() giúp giảm thời gian truy vấn MySQL từ 30 phút xuống 0,3 giây.",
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
      teamSize: teamSize(11),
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
      contributions: [
        {
          label: t("CSV imports", "CSV取り込み", "Nhập CSV"),
          text: t(
            "I built an importer for approximately 50,000–70,000 records. It validated values against database column types and processed 1,000 records per batch.",
            "約5万〜7万件のCSVデータを取り込む機能を実装しました。各値をデータベースの列の型と照合し、1,000件ずつ処理しました。",
            "Tôi xây dựng chức năng nhập CSV cho khoảng 50.000–70.000 bản ghi. Hệ thống kiểm tra từng giá trị theo kiểu dữ liệu của cột tương ứng và xử lý theo lô 1.000 bản ghi.",
          ),
        },
        {
          label: t("Transactions & errors", "トランザクションと例外処理", "Giao dịch và xử lý lỗi"),
          text: t(
            "I set transaction boundaries according to business rules. For interdependent records, any error rolled back the entire import. I handled and logged exceptions to trace the root cause of production failures.",
            "業務要件に応じてトランザクションの範囲を決めました。レコード間に依存関係がある場合は、エラー時に取り込み全体をロールバックしました。本番障害の原因を追跡できるよう、例外を処理しログに記録しました。",
            "Tôi xác định phạm vi giao dịch theo yêu cầu nghiệp vụ. Nếu các bản ghi phụ thuộc lẫn nhau, lỗi ở bất kỳ lô nào cũng khiến toàn bộ lần nhập được hoàn tác. Tôi xử lý và ghi log ngoại lệ để truy tìm nguyên nhân lỗi trên production.",
          ),
        },
        {
          label: t("Schema design", "データベース設計", "Thiết kế cơ sở dữ liệu"),
          text: t(
            "I worked directly with Japanese business analysts to clarify requirements and design database schemas. I implemented and tracked schema changes with Laravel migrations.",
            "日本のビジネスアナリストと直接業務要件を分析し、データベースのスキーマを共同で設計しました。変更の適用と管理にはLaravelのマイグレーションを使用しました。",
            "Tôi làm việc trực tiếp với nhóm BA Nhật Bản để phân tích yêu cầu nghiệp vụ và cùng thiết kế cấu trúc cơ sở dữ liệu. Tôi dùng Laravel migrations để triển khai và quản lý các thay đổi.",
          ),
        },
      ],
      printDetail: t(
        "I designed schemas with Japanese business analysts and used Laravel migrations. I validated CSV imports of about 50,000–70,000 records in batches of 1,000, with full rollback for dependent records on error. I moved a 237-page PDF export to a Laravel queue.",
        "日本の業務アナリストとDBを設計し、Laravelのマイグレーションで変更を管理。約5万〜7万件のCSVを1,000件ずつ検証・処理し、データ間に依存関係がある場合はエラー時に全件をロールバック。237ページのPDF出力を非同期化しました。",
        "Tôi cùng BA Nhật thiết kế CSDL và quản lý thay đổi bằng Laravel migrations. Tôi kiểm tra và nhập khoảng 50.000–70.000 bản ghi CSV theo lô 1.000, hoàn tác toàn bộ khi các bản ghi phụ thuộc nhau gặp lỗi. Tôi chuyển xuất PDF 237 trang sang Laravel Queue.",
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
      teamSize: teamSize(7),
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
