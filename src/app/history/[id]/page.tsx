import HistoryDetail from "@/components/HistoryDetail";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function HistoryDetailPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <HistoryDetail id={params.id} />
    </ProtectedRoute>
  );
}
