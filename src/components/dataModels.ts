import type { Translate, Project } from "./profile";
import type { Config } from "./simulation";
export function extraCases(projects: Project[], t: Translate) {
  const [real, employee] = projects;
  return [
    ...projects,
    {
      ...employee,
      name: t("CSV import", "CSV取り込み", "Nhập CSV"),
      result: t("50k–70k rows", "5万〜7万件", "50–70 nghìn dòng"),
      summary: employee.contributions![0].text,
      detail: employee.contributions![1].text,
      contributions: [],
    },
    {
      ...real,
      name: t("API sync", "API連携", "Đồng bộ API"),
      result: t("Up to 3 retries", "最大3回再試行", "Tối đa 3 lần thử lại"),
      summary: real.contributions![0].text,
      detail: real.title,
      contributions: [],
    },
  ];
}
export const tradeoffs = (t: Translate) => [
  t(
    "Resolve ties consistently. Production timing is historical.",
    "同時刻の順位を固定。業務実績は当時の計測値です。",
    "Cần quy tắc phân hạng khi trùng thời gian. Kết quả dự án là số liệu lịch sử.",
  ),
  t(
    "Background jobs need progress tracking and recovery. Restart repeats work. Checkpoints need saved progress. Item retries require independent units.",
    "非同期処理は進捗管理が必要。再起動は再処理、途中再開は進捗保存、個別再試行は独立した処理が必要です。",
    "Tác vụ nền cần theo dõi và phục hồi. Chạy lại từ đầu lặp công việc, tiếp tục cần lưu tiến độ, thử lại từng phần cần các đơn vị độc lập.",
  ),
  t(
    "Optimistic writes can conflict. Row locks may wait or deadlock.",
    "楽観ロックでは競合、行ロックでは待機やデッドロックに注意。",
    "Khóa lạc quan có thể xung đột. Khóa dòng có thể gây chờ hoặc deadlock.",
  ),
  t(
    "Dependent rows require atomic rollback. Per-batch commits are an alternative for independent data only.",
    "依存する行は全件取消。分割コミットは独立データの例です。",
    "Dòng phụ thuộc cần hoàn tác toàn bộ. Lưu theo lô là ví dụ riêng cho dữ liệu độc lập.",
  ),
  t(
    "Retries add latency. The mock service retains the last valid snapshot until success.",
    "再試行で待ち時間が増えます。例では成功まで前回値を保持。",
    "Thử lại làm tăng độ trễ. Mô phỏng giữ dữ liệu cũ đến khi thành công.",
  ),
];
export const failureBatch = (c: Config) =>
  c.error === "date"
    ? 33
    : c.error === "first"
      ? 1
      : c.error === "last"
        ? c.rows / 1000
        : 42;
// Validate synthetic score fields without retaining personal records.
export function importFrames(c: Config) {
  if (c.error === "date") {
    // Match the recorded import. Independent batches keep going after batch 33.
    const count = c.policy === "all" ? 33 : c.rows / 1000;
    return Array.from({ length: count + 1 }, (_, step) => {
      const failed = step >= 33;
      const done = step - Number(failed);
      return {
        done,
        committed: c.policy === "all" ? 0 : done * 1000,
        row: failed ? 32014 : 0,
      };
    });
  }
  const badRow =
    c.error === "first"
      ? 1
      : c.error === "last"
        ? c.rows
        : c.error === "middle"
          ? 41203
          : 0;
  const frames = [{ done: 0, committed: 0, row: 0 }];
  for (let start = 0; start < c.rows; start += 1000) {
    for (let row = start + 1; row <= start + 1000; row++) {
      const value = row === badRow ? "N/A" : String(row % 101);
      if (!/^\d+$/.test(value)) {
        frames.push({
          done: start / 1000,
          committed: c.policy === "batch" ? start : 0,
          row,
        });
        return frames;
      }
    }
    const end = start + 1000;
    frames.push({
      done: end / 1000,
      committed: c.policy === "batch" || end === c.rows ? end : 0,
      row: 0,
    });
  }
  return frames;
}
export function stepsFor(i: number, c: Config) {
  if (i === 0 && c.query === "latest") return 3;
  if (i === 3)
    return c.error === "none" || (c.error === "date" && c.policy === "batch")
      ? c.rows / 1000
      : failureBatch(c);
  if (i === 4)
    return ["bad", "first"].includes(c.outcome)
      ? 1
      : c.outcome === "recover"
        ? 3
        : 4;
}
