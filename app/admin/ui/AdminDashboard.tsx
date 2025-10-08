"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  Badge,
  Box,
  Button,
  Divider,
  FileButton,
  Group,
  NumberInput,
  Paper,
  Select,
  Stack,
  Switch,
  Tabs,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";

import type { PostRecord } from "@/lib/services/posts";
import type { SettingsInput } from "@/lib/validation/settings";
import type { AttachmentRecord, LinkRecord } from "@/lib/services/posts";
import RichTextEditor from "./RichTextEditor";

type Props = {
  initialPosts: PostRecord[];
  initialSettings: SettingsInput;
};

const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

const createEmptyPost = (): PostRecord => ({
  id: "new",
  title: "",
  slug: "",
  contentJson: EMPTY_DOC,
  contentHtml: "",
  status: "draft",
  author: "",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  publishedAt: undefined,
  isPinned: false,
  attachments: [],
  links: [],
  youtubeUrl: undefined,
});

const toDateTimeLocal = (iso?: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
};

const cleanLinks = (links: LinkRecord[]) =>
  links.filter((link) => link.url?.trim() && link.label?.trim());

export default function AdminDashboard({ initialPosts, initialSettings }: Props) {
  const [posts, setPosts] = useState<PostRecord[]>(initialPosts);
  const [selectedId, setSelectedId] = useState<string>(
    initialPosts[0]?.id ?? "new",
  );
  const [draft, setDraft] = useState<PostRecord>(
    initialPosts[0] ?? createEmptyPost(),
  );
  const [settings, setSettings] = useState<SettingsInput>(initialSettings);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const sortedPosts = useMemo(
    () =>
      [...posts].sort(
        (a, b) =>
          new Date(b.updatedAt ?? b.createdAt ?? "").getTime() -
          new Date(a.updatedAt ?? a.createdAt ?? "").getTime(),
      ),
    [posts],
  );

  useEffect(() => {
    if (selectedId === "new") {
      setDraft(createEmptyPost());
      return;
    }

    const existing = posts.find((post) => post.id === selectedId);
    if (existing) setDraft(existing);
  }, [posts, selectedId]);

  const handleFieldChange = (field: keyof PostRecord, value: unknown) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAttachmentRemove = (url: string) => {
    setDraft((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((file) => file.url !== url),
    }));
  };

  const handleLinkChange = (
    index: number,
    field: keyof LinkRecord,
    value: string,
  ) => {
    setDraft((prev) => {
      const next = [...prev.links];
      if (!next[index]) {
        next[index] = { url: "", label: "" };
      }
      next[index] = { ...next[index], [field]: value };
      return { ...prev, links: next };
    });
  };

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.message ?? "アップロードに失敗しました");
      }

      const { file: uploaded } = (await response.json()) as {
        file: AttachmentRecord & { optimizedUrl?: string | null };
      };

      setDraft((prev) => ({
        ...prev,
        attachments: [...prev.attachments, uploaded],
      }));

      notifications.show({
        message: "ファイルをアップロードしました",
        color: "green",
      });
    } catch (error) {
      notifications.show({
        message:
          error instanceof Error ? error.message : "アップロードに失敗しました",
        color: "red",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      const payload = {
        title: draft.title,
        slug: draft.slug,
        contentJson: draft.contentJson ?? EMPTY_DOC,
        status: draft.status,
        author: draft.author || "管理者",
        publishedAt:
          draft.status === "published"
            ? draft.publishedAt ?? new Date().toISOString()
            : undefined,
        isPinned: draft.isPinned,
        attachments: draft.attachments,
        links: cleanLinks(draft.links),
        youtubeUrl: draft.youtubeUrl,
      };

      const endpoint =
        draft.id === "new" ? "/api/posts" : `/api/posts/${draft.id}`;
      const method = draft.id === "new" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.message ?? "保存に失敗しました");
      }

      const { post } = (await response.json()) as { post: PostRecord };

      setPosts((prev) => {
        if (draft.id === "new") {
          return [...prev, post];
        }
        return prev.map((item) => (item.id === draft.id ? post : item));
      });

      setSelectedId(post.id);
      notifications.show({ message: "投稿を保存しました", color: "green" });
    } catch (error) {
      notifications.show({
        message: error instanceof Error ? error.message : "保存に失敗しました",
        color: "red",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (draft.id === "new") return;

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/posts/${draft.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.message ?? "削除に失敗しました");
      }

      setPosts((prev) => prev.filter((post) => post.id !== draft.id));
      setSelectedId("new");

      notifications.show({ message: "投稿を削除しました", color: "green" });
    } catch (error) {
      notifications.show({
        message: error instanceof Error ? error.message : "削除に失敗しました",
        color: "red",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setIsSavingSettings(true);
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.message ?? "設定の保存に失敗しました");
      }

      notifications.show({
        message: "掲示板設定を保存しました",
        color: "green",
      });
    } catch (error) {
      notifications.show({
        message:
          error instanceof Error ? error.message : "設定の保存に失敗しました",
        color: "red",
      });
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <Box bg="gray.1" mih="100vh" py="xl">
      <Stack maw={1200} mx="auto" px="lg" gap="xl">
        <Stack gap="xs">
          <Title order={2}>掲示板管理</Title>
          <Text size="sm" c="dimmed">
            投稿の作成・編集、掲示板設定の更新を行います。
          </Text>
        </Stack>
        <Paper withBorder shadow="xs">
          <Tabs defaultValue="posts">
            <Tabs.List>
              <Tabs.Tab value="posts">投稿管理</Tabs.Tab>
              <Tabs.Tab value="settings">掲示板設定</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="posts" pt="md">
              <Group align="flex-start" gap="xl">
                <Stack flex={1} gap="sm">
                  <Group justify="space-between">
                    <Text fw={600}>投稿一覧</Text>
                    <Button
                      size="xs"
                      variant="light"
                      onClick={() => {
                        setSelectedId("new");
                        setDraft(createEmptyPost());
                      }}
                    >
                      新規作成
                    </Button>
                  </Group>
                  <Stack gap="xs" mah={360} style={{ overflowY: "auto" }}>
                    {sortedPosts.map((post) => (
                      <Paper
                        key={post.id}
                        withBorder
                        p="sm"
                        onClick={() => setSelectedId(post.id)}
                        style={{
                          cursor: "pointer",
                          borderColor:
                            post.id === selectedId ? "var(--mantine-color-blue-5)" : undefined,
                        }}
                      >
                        <Group justify="space-between" align="flex-start">
                          <Stack gap={4}>
                            <Text fw={600} size="sm">
                              {post.title || "(タイトル未設定)"}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {post.status === "published" ? "公開" : "下書き"}・
                              {new Date(post.updatedAt ?? post.createdAt ?? "").toLocaleString("ja-JP")}
                            </Text>
                          </Stack>
                          <Stack align="flex-end" gap={4}>
                            {post.isPinned && <Badge color="yellow">PIN</Badge>}
                            <Badge
                              color={post.status === "published" ? "green" : "gray"}
                            >
                              {post.status === "published" ? "公開中" : "下書き"}
                            </Badge>
                          </Stack>
                        </Group>
                      </Paper>
                    ))}
                    {sortedPosts.length === 0 && (
                      <Paper withBorder p="md">
                        <Text size="sm" c="dimmed">
                          投稿がまだありません。「新規作成」から追加してください。
                        </Text>
                      </Paper>
                    )}
                  </Stack>
                </Stack>

                <Divider orientation="vertical" />

                <Stack flex={2} gap="lg">
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <Text fw={600}>
                        {draft.id === "new" ? "新規投稿" : "投稿編集"}
                      </Text>
                      {draft.id !== "new" && (
                        <Button
                          size="xs"
                          color="red"
                          variant="outline"
                          loading={isDeleting}
                          onClick={handleDelete}
                        >
                          削除
                        </Button>
                      )}
                    </Group>

                    <TextInput
                      label="タイトル"
                      value={draft.title}
                      onChange={(event) =>
                        handleFieldChange("title", event.currentTarget.value)
                      }
                      required
                    />
                    <Group grow>
                      <TextInput
                        label="スラッグ"
                        description="例: new-notice (URL に使用されます)"
                        value={draft.slug}
                        onChange={(event) =>
                          handleFieldChange("slug", event.currentTarget.value)
                        }
                        required
                      />
                      <TextInput
                        label="作成者"
                        value={draft.author}
                        onChange={(event) =>
                          handleFieldChange("author", event.currentTarget.value)
                        }
                      />
                    </Group>
                    <Group grow align="flex-end">
                      <Select
                        label="状態"
                        data={[
                          { value: "draft", label: "下書き" },
                          { value: "published", label: "公開" },
                        ]}
                        value={draft.status}
                        onChange={(value) => handleFieldChange("status", value ?? "draft")}
                      />
                      <TextInput
                        label="公開日時"
                        type="datetime-local"
                        value={toDateTimeLocal(draft.publishedAt)}
                        onChange={(event) =>
                          handleFieldChange(
                            "publishedAt",
                            event.currentTarget.value
                              ? new Date(event.currentTarget.value).toISOString()
                              : undefined,
                          )
                        }
                        disabled={draft.status !== "published"}
                      />
                      <Switch
                        label="ピン留め"
                        checked={draft.isPinned}
                        onChange={(event) =>
                          handleFieldChange("isPinned", event.currentTarget.checked)
                        }
                      />
                    </Group>
                    <TextInput
                      label="YouTube URL"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={draft.youtubeUrl ?? ""}
                      onChange={(event) =>
                        handleFieldChange("youtubeUrl", event.currentTarget.value || undefined)
                      }
                    />
                  </Stack>

                  <Stack gap="xs">
                    <Text fw={600} size="sm">
                      本文
                    </Text>
                    <RichTextEditor
                      value={(draft.contentJson ?? EMPTY_DOC) as Record<string, unknown>}
                      onChange={(json) => handleFieldChange("contentJson", json)}
                    />
                  </Stack>

                  <Stack gap="sm">
                    <Group justify="space-between">
                      <Text fw={600} size="sm">
                        添付ファイル
                      </Text>
                      <FileButton onChange={handleUpload} accept="*">
                        {(props) => (
                          <Button {...props} size="xs" loading={isUploading}>
                            添付を追加
                          </Button>
                        )}
                      </FileButton>
                    </Group>
                    <Stack gap="xs">
                      {draft.attachments.map((attachment) => (
                        <Group key={attachment.url} justify="space-between">
                          <Anchor href={attachment.url} target="_blank">
                            {attachment.name}
                          </Anchor>
                          <Button
                            variant="subtle"
                            color="red"
                            size="xs"
                            onClick={() => handleAttachmentRemove(attachment.url)}
                          >
                            削除
                          </Button>
                        </Group>
                      ))}
                      {draft.attachments.length === 0 && (
                        <Text size="sm" c="dimmed">
                          添付ファイルはありません
                        </Text>
                      )}
                    </Stack>
                  </Stack>

                  <Stack gap="sm">
                    <Text fw={600} size="sm">
                      関連リンク (最大 3 件)
                    </Text>
                    {Array.from({ length: 3 }).map((_, index) => (
                      <Group key={index} grow>
                        <TextInput
                          label="リンクラベル"
                          value={draft.links[index]?.label ?? ""}
                          onChange={(event) =>
                            handleLinkChange(index, "label", event.currentTarget.value)
                          }
                        />
                        <TextInput
                          label="URL"
                          value={draft.links[index]?.url ?? ""}
                          onChange={(event) =>
                            handleLinkChange(index, "url", event.currentTarget.value)
                          }
                        />
                      </Group>
                    ))}
                  </Stack>

                  <Group justify="flex-end">
                    <Button
                      onClick={handleSubmit}
                      loading={isSubmitting}
                      disabled={!draft.title || !draft.slug}
                    >
                      保存
                    </Button>
                  </Group>
                </Stack>
              </Group>
            </Tabs.Panel>

            <Tabs.Panel value="settings" pt="md">
              <Stack gap="md" maw={520}>
                <Text fw={600}>表示設定</Text>
                <NumberInput
                  label="表示件数 (最新投稿)"
                  value={settings.latestCount}
                  onChange={(value) =>
                    setSettings((prev) => ({ ...prev, latestCount: Number(value) || 0 }))
                  }
                  min={1}
                  max={50}
                />
                <NumberInput
                  label="New バッジ表示日数"
                  value={settings.newBadgeThresholdDays}
                  onChange={(value) =>
                    setSettings((prev) => ({
                      ...prev,
                      newBadgeThresholdDays: Number(value) || 0,
                    }))
                  }
                  min={0}
                  max={180}
                />
                <TextInput
                  label="ヘッダータイトル"
                  value={settings.boardHeaderTitle}
                  onChange={(event) =>
                    setSettings((prev) => ({
                      ...prev,
                      boardHeaderTitle: event.currentTarget.value,
                    }))
                  }
                />
                <Group justify="flex-end">
                  <Button
                    onClick={handleSaveSettings}
                    loading={isSavingSettings}
                    disabled={!settings.boardHeaderTitle}
                  >
                    設定を保存
                  </Button>
                </Group>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </Paper>
      </Stack>
    </Box>
  );
}
