import {
  DEFAULT_BOARD_SETTINGS,
  saveBoardSettingsAction,
} from "@/lib/usecases/posts";
import { getBoardSettings } from "@/lib/repos/settings";
import { handleApiError, ok, parseJson } from "@/lib/utils/api";
import { settingsInputSchema } from "@/lib/validation/settings";

export async function GET() {
  try {
    const settings = await getBoardSettings();
    return ok({
      settings: settings ?? DEFAULT_BOARD_SETTINGS,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const payload = await parseJson(request, settingsInputSchema);
    const updated = await saveBoardSettingsAction(payload);
    return ok({ settings: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
