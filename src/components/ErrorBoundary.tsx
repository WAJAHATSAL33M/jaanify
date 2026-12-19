import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: "",
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = "Something went wrong while loading Jaanify.";
    if (error?.message) {
      try {
        const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          readable = parsed.error.includes("permission")
            ? "Access was denied by Firestore security rules. Please verify your session and partnership status."
            : parsed.error;
        }
      } catch {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Jaanify ErrorBoundary caught:", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-[100dvh] bg-[#FFF5FA] px-4 py-10 flex items-center justify-center">
        <section
          role="alert"
          className="w-full max-w-md rounded-[28px] bg-white border border-[#F2D6E5] p-6 sm:p-8 shadow-[0_18px_48px_-18px_rgba(190,24,93,0.16)] text-center space-y-4"
        >
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F3] text-[#9F1239] flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-[#24121D]">We hit a snag</h1>
            <p className="text-sm text-[#615362] leading-relaxed">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="w-full min-h-[46px] rounded-xl bg-[#D90078] hover:bg-[#BE185D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
        </section>
      </main>
    );
  }
}
