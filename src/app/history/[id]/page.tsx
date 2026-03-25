import HistoryDetail from "@/components/HistoryDetail";
import ProtectedRoute from "@/components/ProtectedRoute";

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <HistoryDetail id={id} />
    </ProtectedRoute>
  );
}
