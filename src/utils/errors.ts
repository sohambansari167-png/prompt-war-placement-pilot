export function getUserFacingErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "We could not complete this request. Please try again.";
}
