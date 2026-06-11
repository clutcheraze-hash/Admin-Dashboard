import { redirect } from 'next/navigation';

export default function Home() {
  // Temporary redirect to the primary client map for demonstration purposes
  // In a full SaaS, this would be a landing page or marketing site.
  redirect('/view/gvk-enclave');
}
