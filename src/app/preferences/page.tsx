import Preferences from "@/components/Preferences";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function PreferencesPage() {
  return (
    <ProtectedRoute>
      <Preferences />
    </ProtectedRoute>
  );
}
