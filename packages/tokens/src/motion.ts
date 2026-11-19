// invariant: Figma `dimension` motion and z variables; panels enter in `slow`
// and leave in `base`, both on the `panel` curve.
export const motion = {
  duration: {
    fast: 150,
    base: 200,
    slow: 280
  },
  easing: {
    panel: 'cubic-bezier(0.32, 0.72, 0, 1)'
  }
} as const

export const layer = {
  drawer: 41,
  dialog: 50,
  floating: 52,
  sheet: 55,
  toast: 60
} as const
