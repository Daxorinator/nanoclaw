/**
 * Local customization: render Discord links as bare, autolinkable URLs.
 *
 * Discord's plain message content never renders `[text](url)` as a clickable
 * link (masked links only work inside embeds), but @chat-adapter/discord's
 * markdown converter emits that syntax for every link whose text differs from
 * its URL, so links show up as literal bracket text. This renders
 * `label: url` instead; Discord autolinks plain URLs on its own.
 *
 * It lives in its own module, imported from the channels barrel by path (a folder in the path keeps the updater's channel detection from mistaking it for a channel skill), because
 * `/update-nanoclaw` replaces `discord.ts` with the channels-branch copy on
 * every update. Patching the converter's prototype reaches every adapter
 * instance, since the adapter calls `this.nodeToDiscordMarkdown` recursively.
 */
import { DiscordFormatConverter } from '@chat-adapter/discord';
import { getNodeChildren, isLinkNode } from 'chat';

type MarkdownNode = Parameters<typeof isLinkNode>[0];

export function discordSafeLinkText(linkText: string, url: string): string {
  const trimmed = linkText.trim();
  if (!trimmed || trimmed === url) return url;
  return `${trimmed}: ${url}`;
}

const PATCHED = Symbol.for('nanoclaw.discordSafeLinks');

export function installDiscordSafeLinks(): void {
  const proto = DiscordFormatConverter.prototype as unknown as {
    nodeToDiscordMarkdown: (node: MarkdownNode) => string;
    [PATCHED]?: true;
  };
  if (proto[PATCHED]) return;
  const orig = proto.nodeToDiscordMarkdown;
  if (typeof orig !== 'function') {
    throw new Error('DiscordFormatConverter.nodeToDiscordMarkdown is missing; update src/channels/discord-links.ts');
  }
  proto.nodeToDiscordMarkdown = function (this: typeof proto, node: MarkdownNode): string {
    if (isLinkNode(node)) {
      const linkText = getNodeChildren(node)
        .map((child) => this.nodeToDiscordMarkdown(child))
        .join('');
      return discordSafeLinkText(linkText, node.url);
    }
    return orig.call(this, node);
  };
  proto[PATCHED] = true;
}

installDiscordSafeLinks();
