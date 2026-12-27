import { DiscordFormatConverter } from '@chat-adapter/discord';
import { parseMarkdown } from 'chat';
import { describe, expect, it } from 'vitest';

import { discordSafeLinkText, installDiscordSafeLinks } from './discord-links.js';

describe('discordSafeLinkText', () => {
  it('returns the bare URL when the text is the URL', () => {
    expect(discordSafeLinkText('https://example.com/x', 'https://example.com/x')).toBe('https://example.com/x');
  });

  it('returns the bare URL when the text is empty or blank', () => {
    expect(discordSafeLinkText('', 'https://example.com')).toBe('https://example.com');
    expect(discordSafeLinkText('   ', 'https://example.com')).toBe('https://example.com');
  });

  it('renders "label: url" for distinct text', () => {
    expect(discordSafeLinkText('Elba 50M product page', 'https://gnltd.co.uk/elba-50m')).toBe(
      'Elba 50M product page: https://gnltd.co.uk/elba-50m',
    );
  });
});

describe('installDiscordSafeLinks', () => {
  it('makes the adapter converter emit no masked-link syntax', () => {
    installDiscordSafeLinks();
    installDiscordSafeLinks(); // idempotent
    const converter = new DiscordFormatConverter() as unknown as {
      fromAst: (ast: ReturnType<typeof parseMarkdown>) => string;
    };
    const out = converter.fromAst(parseMarkdown('See [the docs](https://example.com/docs) now.'));
    expect(out).toContain('the docs: https://example.com/docs');
    expect(out).not.toContain('](');
  });
});
