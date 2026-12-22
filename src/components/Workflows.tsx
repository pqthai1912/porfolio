import { useState } from "react";
import type { Translate } from "./profile";
export function Workflow({
  t,
  testing = false,
}: {
  t: Translate;
  testing?: boolean;
}) {
  const titles = testing
    ? [
        t("Requirements", "要件", "Yêu cầu"),
        t("Test design", "テスト設計", "Thiết kế test"),
        t("Test data", "データ", "Dữ liệu"),
        t("Mocking", "モック", "Mock"),
        t("Execution", "実行", "Thực thi"),
        t("Coverage", "網羅率", "Độ bao phủ"),
        t("Investigate failures", "原因調査", "Điều tra lỗi"),
      ]
    : [
        t("Requirements", "要件", "Yêu cầu"),
        "ERD",
        "Migration",
        t("Verify", "検証", "Kiểm chứng"),
      ];
  const key = testing ? "practice" : "schema";
  const [n, select] = useState(() => {
    const x = Number(new URLSearchParams(location.search).get(key));
    return titles[x - 1] ? x - 1 : testing ? 1 : 0;
  });
  function pick(i: number) {
    select(i);
    const url = new URL(location.href);
    url.searchParams.set(key, String(i + 1));
    if (!testing) url.hash = "experience";
    history.replaceState(history.state, "", url);
  }
  const params = new URLSearchParams(location.search);
  function flag(key: string, val: string, on: boolean) {
    const url = new URL(location.href);
    if (on) url.searchParams.set(key, val);
    else url.searchParams.delete(key);
    history.replaceState(history.state, "", url);
  }
  const [rollback, reverse] = useState(params.get("direction") === "down");
  const [ran, run] = useState(params.get("verify") === "1");
  const rule = t(
    "One review per employee per cycle.",
    "社員1人につき各期1件の評価。",
    "Mỗi nhân viên chỉ có một đánh giá trong mỗi kỳ.",
  );
  const notes = testing
    ? [
        t(
          "Identify business rules and permissions. Example: can a viewer edit a user?",
          "業務ルールと権限を確認。閲覧者がユーザーを編集できるか？",
          "Xác định nghiệp vụ và quyền. Người chỉ có quyền xem có thể sửa người dùng không?",
        ),
        t(
          "Cover positive, negative, boundary, exception, authorization, business and regression cases. A denied request must leave data unchanged.",
          "正常・異常・境界値・例外・認可・業務・回帰を検証。拒否時はデータ不変を確認。",
          "Kiểm tra hợp lệ, không hợp lệ, biên, ngoại lệ, phân quyền, nghiệp vụ và hồi quy. Khi từ chối, dữ liệu phải giữ nguyên.",
        ),
        t(
          "Prepare workflow-specific fixtures using SQL scripts, seeders or copies of sample rows.",
          "SQL・シーダー・サンプルの複製で業務別データを準備。",
          "Chuẩn bị dữ liệu theo nghiệp vụ bằng SQL, seeder hoặc bản sao dòng mẫu.",
        ),
        t(
          "Mock external dependencies. Avoid writes to live systems.",
          "外部依存をモック化して本番への書き込みを防止。",
          "Giả lập dịch vụ ngoài để tránh ghi dữ liệu thật.",
        ),
        t(
          "Run PHPUnit locally and compare the response with database state. The demo replays four examples.",
          "ローカルで実行し、応答とDBを比較。デモは4例。",
          "Chạy PHPUnit local, đối chiếu phản hồi và dữ liệu. Demo phát lại 4 ví dụ.",
        ),
        t(
          "Review uncovered branches. A measured coverage report is unavailable for this Lab.",
          "未実行の分岐を確認。このラボのカバレッジ報告は未掲載。",
          "Xem nhánh chưa chạy. Lab chưa có báo cáo độ bao phủ.",
        ),
        t(
          "Reproduce the failure, inspect fixtures and logs, fix the cause and rerun the suite.",
          "失敗を再現し、データとログを確認。修正後に全件再実行。",
          "Tái hiện lỗi, kiểm tra dữ liệu và log, sửa nguyên nhân rồi chạy lại toàn bộ.",
        ),
      ]
    : [
        rule,
        t(
          "Each review references an employee.",
          "各評価は社員を参照します。",
          "Mỗi đánh giá tham chiếu một nhân viên.",
        ),
        t(
          "Check duplicates before adding a unique constraint. Rollback removes the constraint only.",
          "重複を確認してから制約を追加。取消は制約だけを削除。",
          "Kiểm tra trùng trước khi thêm ràng buộc. Rollback chỉ gỡ ràng buộc.",
        ),
        rule,
      ];
  const seen = new Set<string>();
  return (
    <div className="workflow54">
      <h3>
        {testing
          ? t(
              "How I test · PHPUnit",
              "テストの進め方 · PHPUnit",
              "Quy trình PHPUnit",
            )
          : t(
              "Schema & migrations",
              "DB設計・マイグレーション",
              "Lược đồ và migration",
            )}
      </h3>
      <small>
        {testing
          ? t(
              "Personal project · illustrative permission matrix",
              "個人開発・権限の例",
              "Dự án cá nhân · ma trận quyền minh họa",
            )
          : t(
              "Fictional model inspired by work with Japanese BAs",
              "日本のBAとの協業をもとにした架空の例",
              "Mô hình giả lập từ kinh nghiệm phối hợp BA Nhật",
            )}
      </small>
      <div className="flowBody">
        <div>
          {titles.map((title, i) => (
            <button key={i} aria-pressed={i === n} onClick={() => pick(i)}>
              0{i + 1} {title}
            </button>
          ))}
        </div>
        <div>
          <h3>{titles[n]}</h3>
          <p>{notes[n]}</p>
          {testing && n === 1 && (
            <pre>PATCH /users/12{"\n"}Admin → 200 Viewer → 403 Guest → 401</pre>
          )}
          {testing && n === 4 && <pre>php artisan test</pre>}
          {!testing && n === 1 && (
            <div className="flow55">
              <b>employees · PK id</b>
              <b>
                1 → N evaluations
                <br />
                FK employee_id
                <br />
                FK cycle_id
              </b>
              <b>N → 1 cycles · PK id</b>
            </div>
          )}
          {!testing && n === 2 && (
            <>
              <pre>
                {"Schema::table('evaluations', function (Blueprint $table) {\n  $table->" +
                  (rollback ? "dropUnique" : "unique") +
                  (rollback
                    ? "('uq_employee_cycle');"
                    : "(['employee_id','cycle_id'], 'uq_employee_cycle');") +
                  "\n});"}
              </pre>
              <p>
                {t(
                  "Check for duplicates before adding UNIQUE. Separate indexes keep both foreign keys valid on rollback.",
                  "重複を確認後に UNIQUE を追加。個別の索引で外部キーを維持します。",
                  "Kiểm tra trùng trước khi thêm UNIQUE. Index riêng giữ hai khóa ngoại khi rollback.",
                )}
              </p>
              <button
                onClick={() => {
                  flag("direction", "down", !rollback);
                  reverse(!rollback);
                }}
              >
                {rollback ? "↑ Migration" : "↓ Rollback"}
              </button>
            </>
          )}
          {!testing && n === 3 && (
            <>
              <button
                onClick={() => {
                  flag("verify", "1", !ran);
                  run(!ran);
                }}
              >
                {ran
                  ? t("Reset", "リセット", "Đặt lại")
                  : t("Check sample", "サンプル検証", "Kiểm tra mẫu")}
              </button>
              {ran &&
                ["12/A", "12/A", "12/B", "99/B"].map((value, i) => {
                  const state = value.startsWith("99")
                    ? "FK ✕"
                    : seen.has(value)
                      ? "UNIQUE ✕"
                      : "INSERT ✓";
                  seen.add(value);
                  return (
                    <p className="line54" key={i}>
                      E{value} <b>{state}</b>
                    </p>
                  );
                })}
            </>
          )}
          <button
            className="link"
            onClick={() => pick((n + 1) % titles.length)}
          >
            {t("Next step", "次へ", "Bước tiếp")} →
          </button>
        </div>
      </div>
      {testing && (
        <small>
          {t(
            "At work our team also ran predefined manual cases in development and production.",
            "業務ではチームで開発・本番環境の手動検証も実施。",
            "Tại công ty, nhóm còn kiểm tra thủ công theo kịch bản trên dev và production.",
          )}
        </small>
      )}
    </div>
  );
}
