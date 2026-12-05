import { ProposalMotion } from "@/components/vnt-proposal/scroll-motion";
import "@/components/vnt-proposal/proposal.css";

export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return <ProposalMotion>{children}</ProposalMotion>;
}
