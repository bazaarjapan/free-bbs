const YOUTUBE_REGEX =
  /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i;

export const extractYoutubeId = (url?: string | null) => {
  if (!url) return null;
  const match = url.match(YOUTUBE_REGEX);
  return match ? match[1] : null;
};

export const buildYoutubeThumbnailUrl = (id?: string | null) =>
  id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
