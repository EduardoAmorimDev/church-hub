// invariant: the 16 Figma effect styles (14/11/2026), two layers in #101828;
// the key becomes `--elevation-<set>-<direction>` once kebab-cased.
export const elevation = {
  lowBottom12: '0px 1px 2px 0 #1018280D, 0px 2px 4px 0 #1018280A',
  lowLowAbove: '0px -1px 2px 0 #1018280D, 0px -2px 4px 0 #1018280A',
  lowLowLeft: '-1px 0px 2px 0 #1018280D, -2px 0px 4px 0 #1018280A',
  lowLowRight: '1px 0px 2px 0 #1018280D, 2px 0px 4px 0 #1018280A',
  lowBottom24: '0px 1px 2px 0 #1018280A, 0px 4px 12px 0 #1018280F',
  lowAbove: '0px -1px 2px 0 #1018280A, 0px -4px 12px 0 #1018280F',
  lowLeft: '-1px 0px 2px 0 #1018280A, -4px 0px 12px 0 #1018280F',
  lowRight: '1px 0px 2px 0 #1018280A, 4px 0px 12px 0 #1018280F',
  highBottom: '0px 2px 4px 0 #1018280A, 0px 10px 28px 0 #10182814',
  highAbove: '0px -2px 4px 0 #1018280A, 0px -10px 28px 0 #10182814',
  highLeft: '-2px 0px 4px 0 #1018280A, -10px 0px 28px 0 #10182814',
  highRight: '2px 0px 4px 0 #1018280A, 10px 0px 28px 0 #10182814',
  deepHighBottom: '0px 4px 8px 0 #1018280D, 0px 20px 48px 0 #1018281F',
  deepHighAbove: '0px -4px 8px 0 #1018280D, 0px -20px 48px 0 #1018281F',
  deepHighLeft: '-4px 0px 8px 0 #1018280D, -20px 0px 48px 0 #1018281F',
  deepHighRight: '4px 0px 8px 0 #1018280D, 20px 0px 48px 0 #1018281F'
} as const
