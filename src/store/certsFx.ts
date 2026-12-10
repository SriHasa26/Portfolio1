/** 0..1: how far the leadership cards have been pulled into the moon (set by chapters/Certifications). */
let fade = 0
export const getCardsFade = () => fade
export const setCardsFade = (v: number) => {
  fade = v
}
