// Channel self-registration barrel.
// Each import triggers the channel module's registerChannelAdapter() call.
//
// Main ships with one default channel — `cli`, the always-on local-terminal
// channel. Other channel skills (/add-slack, /add-discord, /add-whatsapp,
// ...) copy their module from the `channels` branch and append a
// self-registration import below.

import './cli.js';
import './discord.js';
// Local customization (not a channel); see the module header.
// Disabled 2026-12-27 to test whether Discord renders adapter 4.41.1's
// [text](url) links natively; re-enable by uncommenting.
// import './local/discord-links.js';
