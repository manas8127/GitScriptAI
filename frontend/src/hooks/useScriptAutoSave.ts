// Hook: debounced auto-save of script content to the backend
import { useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useEditorStore } from "@/store/editorStore";
import { useAuthStore } from "@/store/authStore";

const DEBOUNCE_MS = 1500;

export function useScriptAutoSave(
  projectId: string,
  scriptId: string | undefined,
  content: string,
  isDirty: boolean
) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { setIsSaving, setLastSavedAt, markClean } = useEditorStore();
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!isDirty || !scriptId || !token) return;

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await api.patch(
          `/api/v1/projects/${projectId}/scripts/${scriptId}`,
          { content },
          token
        );
        setLastSavedAt(new Date().toISOString());
        markClean();
      } catch (err) {
        console.error("Auto-save failed", err);
      } finally {
        setIsSaving(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [content, isDirty, scriptId, projectId, token]);
}
