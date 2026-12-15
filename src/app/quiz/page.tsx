import { Suspense } from "react";
import { QuizPage } from "./QuizPage";

export default function Page() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-muted">Carregant…</p>}>
      <QuizPage />
    </Suspense>
  );
}
