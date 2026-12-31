import ScanForm from '@/components/ScanForm';

export default function LinkedinScanPage() {
  return (
    <ScanForm kind="linkedin" title="LinkedIn Profile Verification"
      description="Assess profile consistency and common recruitment scam indicators."
      label="LinkedIn Profile URL" placeholder="https://www.linkedin.com/in/username"
      apiPath="/api/assessment/create" />
  );
}
