import ScanForm from '@/components/ScanForm';

export default function UrlScanPage() {
  return (
    <ScanForm kind="url" title="URL Safety Scanner"
      description="Check a web address for phishing, malware, and suspicious patterns."
      label="Website URL" placeholder="https://example.com" apiPath="/api/scan/url" />
  );
}
