import Report from "@/components/Report";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function ReportPage() {
  return (
    <ProtectedRoute>
      <Report />
    </ProtectedRoute>
  );
}
