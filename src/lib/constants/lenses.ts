// Shared lens definitions – safe to import in both Server and Client components.
// No server-only imports here.

export interface LensDefinition {
  name: string;
  philosophy: string;
}

export const LENS_PHILOSOPHIES: Record<string, LensDefinition> = {
  value: {
    name: 'Long-term Value Lens',
    philosophy:
      'Looks for companies built to last — solid businesses with strong earnings ' +
      'trading at fair or below-fair prices. Avoids chasing hype.',
  },
  growth: {
    name: 'Growth Lens',
    philosophy:
      'Finds companies growing fast — ones reshaping industries, gaining customers quickly, ' +
      'and leading their markets. Accepts a higher price if the growth story is strong.',
  },
  africa: {
    name: 'Africa-focused Lens',
    philosophy:
      'Follows the rise of Africa\'s digital economy — mobile payments, rising cities, ' +
      'and companies with strong local execution in high-growth emerging markets.',
  },
  defensive: {
    name: 'Risk-off Lens',
    philosophy:
      'Plays it safe. Focuses on steady income, companies less likely to drop sharply, ' +
      'and sectors that hold up even when the broader market falls.',
  },
  momentum: {
    name: 'Momentum Lens',
    philosophy:
      'Follows what\'s already moving. Trades with market energy rather than against it — ' +
      'riding strong trends and stepping aside when momentum fades.',
  },
};
