/** Estructura de la página Nosotras: ids, iconos e imágenes. Los textos van en i18n (`nosotras.*`). */

export const PORTRAIT_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDhMZl2n-zhuMS5qOemIAS0r_SoVuffAxzvliIrP_C7nVxEinxWPqjklM8pWPXgEAZwBPx2HsvAdEMJ1tIFmhFfKuGjOxZ4MIiakHN5JaZ5vj0v51l5jard2okM1zq4Q3kJbFf4W22_RaIpxsqdomwqdL9VYbDyHd0Eqvwyle0FWHUI5lyVVDLuW98jL0Wx6wpMUUFyACklb0libkKhWlWx1EGVt8U7_4R-uKFQthAP_fMMJQpQXn0-'

export const PILLARS = [
  { id: 'mision', icon: 'flag', footerIcon: 'verified_user', tone: 'primary' },
  { id: 'vision', icon: 'visibility', footerIcon: 'explore', tone: 'primary' },
  { id: 'actuacion', icon: 'diversity_1', footerIcon: 'group_work', tone: 'secondary' },
  { id: 'proyeccion', icon: 'trending_up', footerIcon: 'auto_awesome', tone: 'tertiary' },
] as const

export const CAROUSEL_SLIDES = [
  {
    id: 'asamblea',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDxI8hymy62ge9y-YrOaWMESVFTcVY4fEkRh2bLUYLUBzhDMyI6iOlfYeipOcVVrliUj1TGpEDsfNi6EwzgbV51q35faP3bkSKKKG9eSm0m9bccpEq83GJVbFWSqxKLRH3_WqBK-SziQIA9otxt8Z-5y_rvLLY7Uf6BWix2UT1QuYEPnmCUYPEU6aoNDz0jsF9BmPsLYh-JL1Fz3de1JTKJ0xoXbmoW5VuKTHFVvdY',
  },
  {
    id: 'cuidados',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDH5xo3RMyAYfyliv_yRdW9mG-wldjz6_f6EGbmSmokXhBYSVVL4Ouukga9Ds35craFkZtB6uz1KkWWPBJUD7cKN1gu-FGO52mXw_eYAQpe4ojTsfwTUcBANHhsnlwZOLT4nya2NhnBUOaHWejlhm5mDtwpTyvVipKj1sKEZGcoYmRvpHKEPPWlzBISqMLC93kAePGE3opD3zYzPB_IFfPwES90HnAnrytvx8dqlsfGDenkqT7kgcRx',
  },
  {
    id: 'circulo',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBW3zEMUSDxY0Bh9tVKm-dZ4fe7QvuFpI796FZR0lPQZdoM1UXIDLG5RU_N4HG5JDgToHGjHUjz2Cr-Saad29crjPU7ixpx93-gwzV8umnOfZgxtlvZB2Sj2gjmANVerl67G3tAIryblsHpUMtJweTHGVIvG3zmwOpqiaRrP7-uwznCQG1VLa7YhCFgJHgr0PG4jyXt3RnfLHLk7NJcLaZoPCKiEPTLlHEMlVkMXbCnrd1mot9UOnje',
  },
  {
    id: 'comisiones',
    src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbPzTVTM_-ZOuRPaMK-ZwgmQWnNJLI4iMtV-u6k6CpNljbO0IKH7iXnp_8mdNF-1snk8LFIsJFGYsENYJbmcQKrMdFxjn8CwjtbD_HGE0YjbAe5Ka0vWNYsINPCGxj-qbh45wWe4RAjhn7S5rGxg6RwU878jGoWBYUkPj8cDhtxIE-IiTsOLbT19GgE3t6-4Cla45zzP0rusKUgmwowJYT9Lx5LJ211EthQDsohPLeY4_33eBBm4Np',
  },
] as const

export const COMMISSIONS = [
  { id: '01', icon: 'campaign', scheduleIcon: 'schedule' },
  { id: '02', icon: 'local_library', scheduleIcon: 'schedule' },
  { id: '03', icon: 'gavel', scheduleIcon: 'lock' },
  { id: '04', icon: 'child_care', scheduleIcon: 'healing' },
] as const

export const DOCUMENTS = [
  {
    id: 'estatutos',
    type: 'general',
    icon: 'description',
    fileName: 'Estatutos_Asociacion_Amalia_Carvia_2024.txt',
  },
  {
    id: 'actas',
    type: 'acta',
    icon: 'assignment',
    fileName: 'Actas_Asamblearias_Amalia_Carvia_2024.txt',
  },
  {
    id: 'decalogo',
    type: 'general',
    icon: 'handshake',
    fileName: 'Decalogo_Etico_Convivencia_Carvia.txt',
  },
  {
    id: 'memoria-economica',
    type: 'general',
    icon: 'account_balance_wallet',
    fileName: 'Memoria_Economica_Transparente_2023.txt',
  },
] as const
