import ScanForm from '@/components/ScanForm';

export default function FormsScanPage() {
  return (
    <ScanForm kind="forms" title="Web Form Security Check"
      description="Review a form endpoint for unsafe handling and exposure risks."
      label="Form Page URL" placeholder="https://example.com/apply" apiPath="/api/scan/url" />
  );
}
