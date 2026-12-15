/** The configured address a reply should go out from, by where the mail arrived. */
export function pickReplyFrom(message, addresses) {
  if (!addresses?.length) return undefined;
  const candidates = [...(message.receivedFor || []), ...(message.to || []), ...(message.cc || [])]
    .map((value) => {
      const match = /<([^>]+)>/.exec(String(value));
      return (match ? match[1] : String(value)).trim().toLowerCase();
    });
  const hit = addresses.find((entry) => candidates.includes(entry.email));
  return (hit ?? addresses[0]).email;
}
