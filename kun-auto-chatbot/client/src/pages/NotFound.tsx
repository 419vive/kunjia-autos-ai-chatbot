import PublicPageShell from "@/components/PublicPageShell";

export default function NotFound() {
  return (
    <PublicPageShell
      kicker="404"
      title="找不到這個頁面"
      description="這個頁面可能已移動或刪除。請回到首頁瀏覽在售車輛。"
      crumbs={[{ label: "首頁", href: "/" }, { label: "找不到頁面" }]}
    >
      <div className="container py-10">
        <a href="/" className="btn-primary min-h-12 px-5">回到首頁</a>
      </div>
    </PublicPageShell>
  );
}
