import "./seating.css";
import { WorkspaceProvider } from "./WorkspaceProvider";

export default function Layout({ children }: LayoutProps<"/">) {
  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
