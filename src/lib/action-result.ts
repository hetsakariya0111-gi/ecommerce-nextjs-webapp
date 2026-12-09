// The one shape every Server Action hands back, so forms can show a message and
// per-field errors without guessing.
export interface ActionResult {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export function actionOk(message: string): ActionResult {
  return { success: true, message };
}

export function actionFail(
  message: string,
  fieldErrors?: Record<string, string[]>
): ActionResult {
  return { success: false, message, fieldErrors };
}
