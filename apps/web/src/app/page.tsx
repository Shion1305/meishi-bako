import { CloudOff } from "lucide-react";
import { Directory } from "@/components/directory";
import { getPreview } from "@/lib/directory";

export default async function Home() {
  const data = await getPreview();
  if (!data) {
    return (
      <main className="empty full">
        <CloudOff size={32} />
        <h1>Directory unavailable</h1>
        <p>Meishi Bako couldn’t reach the API. Check that the Go service is running.</p>
        <form action="/" method="get"><button className="primary">Try again</button></form>
      </main>
    );
  }
  return <Directory initialContacts={data.contacts} />;
}
