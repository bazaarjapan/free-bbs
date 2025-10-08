import { listAllPosts } from "@/lib/repos/posts";
import { getBoardSettings } from "@/lib/repos/settings";
import {
  DEFAULT_BOARD_SETTINGS,
  postRowToRecord,
} from "@/lib/usecases/posts";

import AdminDashboard from "./ui/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [posts, settings] = await Promise.all([
    listAllPosts(),
    getBoardSettings(),
  ]);

  return (
    <AdminDashboard
      initialPosts={posts.map(postRowToRecord)}
      initialSettings={settings ?? DEFAULT_BOARD_SETTINGS}
    />
  );
}
