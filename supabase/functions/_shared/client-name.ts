// Imported intake records can contain a placeholder or just an email address.
export function greetingName(name: string | null | undefined): string {
  const fullName = name?.trim() ?? '';
  if (!fullName || fullName.toLowerCase() === 'unnamed client' || fullName.includes('@')) return 'there';
  return fullName.split(/\s+/)[0];
}
