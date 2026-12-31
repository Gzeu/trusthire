import ScanForm from '@/components/ScanForm';

export default function GithubScanPage() {
  return (
    <ScanForm kind="github" title="GitHub Repository Scanner"
      description="Inspect a public repository for security signals and code quality."
      label="Repository URL or owner/repo" placeholder="https://github.com/owner/repository"
      apiPath="/api/scan/repo" fieldName="repoUrl" />
  );
}
