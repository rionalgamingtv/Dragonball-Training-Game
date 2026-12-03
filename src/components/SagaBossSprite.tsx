import React, { useId } from 'react';
import { SagaBoss } from '../types/game';

export type BossSpritePose =
  | 'IDLE'
  | 'ATTACK'
  | 'KI_BLAST'
  | 'CHARGE'
  | 'GUARD'
  | 'HIT'
  | 'DEFEATED';

interface SagaBossSpriteProps {
  boss: SagaBoss;
  pose?: BossSpritePose;
  enraged?: boolean;
  className?: string;
}

interface BossVisualSpec {
  skin: string;
  shade: string;
  outfitPrimary: string;
  outfitSecondary: string;
  pantsColor: string;
  bootColor: string;
  hairColor: string;
  eyeColor: string;
  scaleX: number;
  scaleY: number;
  headType:
    | 'TAO'
    | 'NAMEKIAN'
    | 'KING_KAI'
    | 'SAIYAN_RADITZ'
    | 'SAIYAN_NAPPA'
    | 'SAIYAN_VEGETA'
    | 'KING_VEGETA'
    | 'GULDO'
    | 'GINYU'
    | 'RECOOME'
    | 'BURTER'
    | 'JEICE'
    | 'FRIEZA'
    | 'METAL_COOLER'
    | 'BLACK_FRIEZA'
    | 'ANDROID_17'
    | 'SUPER_17'
    | 'CELL'
    | 'KID_BUU'
    | 'BABY_2'
    | 'DRAGON'
    | 'OMEGA'
    | 'BEERUS'
    | 'HIT'
    | 'ZAMASU'
    | 'JIREN'
    | 'BROLY'
    | 'WHIS'
    | 'GRAND_PRIEST'
    | 'ZENO'
    | 'MACHINE'
    | 'KRILLIN'
    | 'TIEN'
    | 'ANDROID_18'
    | 'GOKU'
    | 'PIKKON'
    | 'BERGAMO'
    | 'RIBRIANNE'
    | 'KEFLA'
    | 'DYSPO'
    | 'TOPPO';
  hasSaiyanArmor?: boolean;
  hasCape?: boolean;
  hasHalo?: boolean;
  hasZamasuHalo?: boolean;
  hasAngelHalo?: boolean;
  hasWings?: boolean;
  hasTail?: boolean;
  hasScouter?: boolean;
  scouterColor?: string;
  hasLightning?: boolean;
}

function getBossVisualSpec(boss: SagaBoss): BossVisualSpec {
  const id = boss.id;
  switch (id) {
    case 'mercenary_tao':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#EC4899',
        outfitSecondary: '#1E293B',
        pantsColor: '#1E293B',
        bootColor: '#F8FAFC',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 0.96,
        scaleY: 0.98,
        headType: 'TAO',
      };
    case 'king_piccolo':
    case 'piccolo_jr':
      return {
        skin: '#4ADE80',
        shade: '#16A34A',
        outfitPrimary: id === 'king_piccolo' ? '#4C1D95' : '#581C87',
        outfitSecondary: '#DC2626',
        pantsColor: '#581C87',
        bootColor: '#92400E',
        hairColor: '#4ADE80',
        eyeColor: '#F8FAFC',
        scaleX: 1.06,
        scaleY: 1.04,
        headType: 'NAMEKIAN',
        hasCape: id === 'piccolo_jr',
      };
    case 'king_kai_boss':
      return {
        skin: '#38BDF8',
        shade: '#0284C7',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#DC2626',
        pantsColor: '#0F172A',
        bootColor: '#334155',
        hairColor: '#38BDF8',
        eyeColor: '#020617',
        scaleX: 1.16,
        scaleY: 0.88,
        headType: 'KING_KAI',
        hasHalo: true,
      };
    case 'raditz':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#1E293B',
        outfitSecondary: '#D97706',
        pantsColor: '#0F172A',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 1.04,
        scaleY: 1.02,
        headType: 'SAIYAN_RADITZ',
        hasSaiyanArmor: true,
        hasScouter: true,
        scouterColor: '#22C55E',
        hasTail: true,
      };
    case 'nappa':
      return {
        skin: '#F4C7A1',
        shade: '#C68652',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#FACC15',
        pantsColor: '#0F172A',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 1.24,
        scaleY: 1.08,
        headType: 'SAIYAN_NAPPA',
        hasSaiyanArmor: true,
        hasScouter: true,
        scouterColor: '#38BDF8',
      };
    case 'vegeta':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#1D4ED8',
        outfitSecondary: '#FACC15',
        pantsColor: '#1D4ED8',
        bootColor: '#F8FAFC',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 0.94,
        scaleY: 0.95,
        headType: 'SAIYAN_VEGETA',
        hasSaiyanArmor: true,
        hasScouter: true,
        scouterColor: '#EF4444',
        hasTail: true,
      };
    case 'king_vegeta':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#FACC15',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#292524',
        eyeColor: '#0F172A',
        scaleX: 1.06,
        scaleY: 1.03,
        headType: 'KING_VEGETA',
        hasSaiyanArmor: true,
        hasCape: true,
      };
    case 'guldo':
      return {
        skin: '#84CC16',
        shade: '#4D7C0F',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#84CC16',
        eyeColor: '#EF4444',
        scaleX: 1.12,
        scaleY: 0.78,
        headType: 'GULDO',
        hasSaiyanArmor: true,
      };
    case 'recoome':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#EA580C',
        eyeColor: '#0F172A',
        scaleX: 1.24,
        scaleY: 1.09,
        headType: 'RECOOME',
        hasSaiyanArmor: true,
      };
    case 'burter':
      return {
        skin: '#2563EB',
        shade: '#1E40AF',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#2563EB',
        eyeColor: '#EF4444',
        scaleX: 1.0,
        scaleY: 1.1,
        headType: 'BURTER',
        hasSaiyanArmor: true,
      };
    case 'jeice':
      return {
        skin: '#EF4444',
        shade: '#B91C1C',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#F8FAFC',
        eyeColor: '#0F172A',
        scaleX: 0.98,
        scaleY: 0.98,
        headType: 'JEICE',
        hasSaiyanArmor: true,
        hasScouter: true,
        scouterColor: '#22C55E',
      };
    case 'ginyu':
      return {
        skin: '#A855F7',
        shade: '#7E22CE',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#A855F7',
        eyeColor: '#0F172A',
        scaleX: 1.1,
        scaleY: 1.04,
        headType: 'GINYU',
        hasSaiyanArmor: true,
        hasScouter: true,
        scouterColor: '#22C55E',
      };
    case 'frieza_final':
      return {
        skin: '#F8FAFC',
        shade: '#CBD5E1',
        outfitPrimary: '#F8FAFC',
        outfitSecondary: '#7E22CE',
        pantsColor: '#F8FAFC',
        bootColor: '#CBD5E1',
        hairColor: '#7E22CE',
        eyeColor: '#DC2626',
        scaleX: 0.96,
        scaleY: 0.94,
        headType: 'FRIEZA',
        hasTail: true,
      };
    case 'metal_cooler':
      return {
        skin: '#CBD5E1',
        shade: '#64748B',
        outfitPrimary: '#94A3B8',
        outfitSecondary: '#475569',
        pantsColor: '#94A3B8',
        bootColor: '#475569',
        hairColor: '#E2E8F0',
        eyeColor: '#EF4444',
        scaleX: 1.08,
        scaleY: 1.04,
        headType: 'METAL_COOLER',
        hasTail: true,
        hasLightning: true,
      };
    case 'black_frieza':
      return {
        skin: '#1E293B',
        shade: '#0F172A',
        outfitPrimary: '#090D16',
        outfitSecondary: '#CBD5E1',
        pantsColor: '#0F172A',
        bootColor: '#CBD5E1',
        hairColor: '#64748B',
        eyeColor: '#F43F5E',
        scaleX: 0.98,
        scaleY: 0.96,
        headType: 'BLACK_FRIEZA',
        hasTail: true,
        hasLightning: true,
      };
    case 'android_17':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#F97316',
        pantsColor: '#1D4ED8',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#38BDF8',
        scaleX: 0.92,
        scaleY: 0.96,
        headType: 'ANDROID_17',
      };
    case 'super_17':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#DC2626',
        pantsColor: '#0F172A',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#22D3EE',
        scaleX: 1.04,
        scaleY: 1.04,
        headType: 'SUPER_17',
        hasLightning: true,
      };
    case 'cell_perfect':
      return {
        skin: '#22C55E',
        shade: '#15803D',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#16A34A',
        pantsColor: '#0F172A',
        bootColor: '#0F172A',
        hairColor: '#0F172A',
        eyeColor: '#A855F7',
        scaleX: 1.08,
        scaleY: 1.05,
        headType: 'CELL',
        hasWings: true,
        hasLightning: true,
      };
    case 'kid_buu':
      return {
        skin: '#F472B6',
        shade: '#DB2777',
        outfitPrimary: '#F472B6',
        outfitSecondary: '#1E293B',
        pantsColor: '#F8FAFC',
        bootColor: '#1E293B',
        hairColor: '#F472B6',
        eyeColor: '#EF4444',
        scaleX: 0.92,
        scaleY: 0.9,
        headType: 'KID_BUU',
        hasLightning: true,
      };
    case 'ledgic':
      return {
        skin: '#64748B',
        shade: '#334155',
        outfitPrimary: '#4C1D95',
        outfitSecondary: '#F59E0B',
        pantsColor: '#1E293B',
        bootColor: '#4C1D95',
        hairColor: '#E2E8F0',
        eyeColor: '#F59E0B',
        scaleX: 1.04,
        scaleY: 1.02,
        headType: 'DRAGON',
      };
    case 'rilldo':
    case 'lord_luud':
      return {
        skin: id === 'lord_luud' ? '#DC2626' : '#94A3B8',
        shade: id === 'lord_luud' ? '#991B1B' : '#475569',
        outfitPrimary: id === 'lord_luud' ? '#7E22CE' : '#DC2626',
        outfitSecondary: '#FACC15',
        pantsColor: '#334155',
        bootColor: '#1E293B',
        hairColor: '#94A3B8',
        eyeColor: '#FACC15',
        scaleX: id === 'lord_luud' ? 1.26 : 1.12,
        scaleY: id === 'lord_luud' ? 1.1 : 1.04,
        headType: 'MACHINE',
        hasLightning: true,
      };
    case 'super_baby_2':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#1E293B',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#1E293B',
        bootColor: '#F8FAFC',
        hairColor: '#E2E8F0',
        eyeColor: '#EF4444',
        scaleX: 1.04,
        scaleY: 1.0,
        headType: 'BABY_2',
        hasSaiyanArmor: true,
        hasLightning: true,
      };
    case 'nuova_shenron':
      return {
        skin: '#F59E0B',
        shade: '#B45309',
        outfitPrimary: '#FACC15',
        outfitSecondary: '#DC2626',
        pantsColor: '#B45309',
        bootColor: '#FACC15',
        hairColor: '#FACC15',
        eyeColor: '#EF4444',
        scaleX: 1.06,
        scaleY: 1.04,
        headType: 'DRAGON',
        hasTail: true,
      };
    case 'omega_shenron':
      return {
        skin: '#E2E8F0',
        shade: '#94A3B8',
        outfitPrimary: '#CBD5E1',
        outfitSecondary: '#0F172A',
        pantsColor: '#94A3B8',
        bootColor: '#1E293B',
        hairColor: '#F8FAFC',
        eyeColor: '#EF4444',
        scaleX: 1.18,
        scaleY: 1.08,
        headType: 'OMEGA',
        hasTail: true,
        hasLightning: true,
      };
    case 'beerus':
      return {
        skin: '#A855F7',
        shade: '#7E22CE',
        outfitPrimary: '#1E1B4B',
        outfitSecondary: '#FACC15',
        pantsColor: '#1E1B4B',
        bootColor: '#312E81',
        hairColor: '#A855F7',
        eyeColor: '#FACC15',
        scaleX: 0.94,
        scaleY: 1.04,
        headType: 'BEERUS',
        hasTail: true,
        hasLightning: true,
      };
    case 'hit':
      return {
        skin: '#818CF8',
        shade: '#4F46E5',
        outfitPrimary: '#1E1B4B',
        outfitSecondary: '#312E81',
        pantsColor: '#1E1B4B',
        bootColor: '#0F172A',
        hairColor: '#818CF8',
        eyeColor: '#EF4444',
        scaleX: 1.04,
        scaleY: 1.04,
        headType: 'HIT',
        hasCape: true,
      };
    case 'fused_zamasu':
      return {
        skin: '#84CC16',
        shade: '#4D7C0F',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#DC2626',
        pantsColor: '#1E293B',
        bootColor: '#F8FAFC',
        hairColor: '#F8FAFC',
        eyeColor: '#94A3B8',
        scaleX: 1.04,
        scaleY: 1.02,
        headType: 'ZAMASU',
        hasZamasuHalo: true,
        hasLightning: true,
      };
    case 'jiren':
      return {
        skin: '#94A3B8',
        shade: '#64748B',
        outfitPrimary: '#DC2626',
        outfitSecondary: '#0F172A',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#94A3B8',
        eyeColor: '#0F172A',
        scaleX: 1.24,
        scaleY: 1.06,
        headType: 'JIREN',
        hasLightning: true,
      };
    case 'broly_dbs':
      return {
        skin: '#E6B89C',
        shade: '#C28B6B',
        outfitPrimary: '#0F172A',
        outfitSecondary: '#22C55E',
        pantsColor: '#1E1B4B',
        bootColor: '#1E293B',
        hairColor: '#84CC16',
        eyeColor: '#F8FAFC',
        scaleX: 1.28,
        scaleY: 1.1,
        headType: 'BROLY',
        hasSaiyanArmor: true,
        hasLightning: true,
      };
    case 'whis':
      return {
        skin: '#BAE6FD',
        shade: '#7DD3FC',
        outfitPrimary: '#7F1D1D',
        outfitSecondary: '#38BDF8',
        pantsColor: '#0F172A',
        bootColor: '#1E293B',
        hairColor: '#F8FAFC',
        eyeColor: '#A855F7',
        scaleX: 0.96,
        scaleY: 1.06,
        headType: 'WHIS',
        hasAngelHalo: true,
      };
    case 'grand_priest':
      return {
        skin: '#7DD3FC',
        shade: '#38BDF8',
        outfitPrimary: '#1E3A8A',
        outfitSecondary: '#FACC15',
        pantsColor: '#1E3A8A',
        bootColor: '#F8FAFC',
        hairColor: '#F8FAFC',
        eyeColor: '#64748B',
        scaleX: 0.9,
        scaleY: 0.9,
        headType: 'GRAND_PRIEST',
        hasAngelHalo: true,
        hasLightning: true,
      };
    case 'grand_zeno':
      return {
        skin: '#BAE6FD',
        shade: '#7DD3FC',
        outfitPrimary: '#1E1B4B',
        outfitSecondary: '#FACC15',
        pantsColor: '#E11D48',
        bootColor: '#FACC15',
        hairColor: '#8B5CF6',
        eyeColor: '#020617',
        scaleX: 0.88,
        scaleY: 0.86,
        headType: 'ZENO',
        hasLightning: true,
      };
    case 'wt_nam':
      return {
        skin: '#D69E74',
        shade: '#A56C43',
        outfitPrimary: '#92400E',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#F8FAFC',
        bootColor: '#78350F',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 0.96,
        scaleY: 1.01,
        headType: 'PIKKON',
      };
    case 'wt_yamcha':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#15803D',
        outfitSecondary: '#EA580C',
        pantsColor: '#15803D',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 1.0,
        scaleY: 1.0,
        headType: 'GOKU',
      };
    case 'wt_krillin':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#EA580C',
        outfitSecondary: '#1E3A8A',
        pantsColor: '#EA580C',
        bootColor: '#1E293B',
        hairColor: '#F4C7A1',
        eyeColor: '#0F172A',
        scaleX: 0.92,
        scaleY: 0.86,
        headType: 'KRILLIN',
      };
    case 'wt_tien':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#15803D',
        outfitSecondary: '#DC2626',
        pantsColor: '#15803D',
        bootColor: '#1E293B',
        hairColor: '#F4C7A1',
        eyeColor: '#0F172A',
        scaleX: 1.06,
        scaleY: 1.03,
        headType: 'TIEN',
      };
    case 'wt_piccolo':
      return {
        skin: '#4ADE80',
        shade: '#16A34A',
        outfitPrimary: '#4C1D95',
        outfitSecondary: '#DC2626',
        pantsColor: '#4C1D95',
        bootColor: '#78350F',
        hairColor: '#4ADE80',
        eyeColor: '#0F172A',
        scaleX: 1.08,
        scaleY: 1.06,
        headType: 'NAMEKIAN',
        hasCape: true,
      };
    case 'wt_android18':
      return {
        skin: '#FDE2C8',
        shade: '#DEB28B',
        outfitPrimary: '#1D4ED8',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#1E3A8A',
        bootColor: '#111827',
        hairColor: '#FACC15',
        eyeColor: '#38BDF8',
        scaleX: 0.88,
        scaleY: 0.96,
        headType: 'ANDROID_18',
      };
    case 'wt_vegeta':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#1D4ED8',
        outfitSecondary: '#FACC15',
        pantsColor: '#1D4ED8',
        bootColor: '#F8FAFC',
        hairColor: '#FACC15',
        eyeColor: '#10B981',
        scaleX: 0.96,
        scaleY: 0.96,
        headType: 'SAIYAN_VEGETA',
        hasSaiyanArmor: true,
        hasLightning: true,
      };
    case 'wt_goku':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#EA580C',
        outfitSecondary: '#1D4ED8',
        pantsColor: '#EA580C',
        bootColor: '#1D4ED8',
        hairColor: '#38BDF8',
        eyeColor: '#38BDF8',
        scaleX: 1.04,
        scaleY: 1.02,
        headType: 'GOKU',
        hasLightning: true,
      };
    case 'ow_chapuchai':
      return {
        skin: '#2DD4BF',
        shade: '#0D9488',
        outfitPrimary: '#1E293B',
        outfitSecondary: '#38BDF8',
        pantsColor: '#0F172A',
        bootColor: '#334155',
        hairColor: '#2DD4BF',
        eyeColor: '#FACC15',
        scaleX: 0.92,
        scaleY: 0.9,
        headType: 'HIT',
        hasHalo: true,
      };
    case 'ow_arqua':
      return {
        skin: '#38BDF8',
        shade: '#0284C7',
        outfitPrimary: '#0369A1',
        outfitSecondary: '#E0F2FE',
        pantsColor: '#0C4A6E',
        bootColor: '#0284C7',
        hairColor: '#7DD3FC',
        eyeColor: '#FACC15',
        scaleX: 0.98,
        scaleY: 0.98,
        headType: 'NAMEKIAN',
        hasHalo: true,
      };
    case 'ow_caterpy':
      return {
        skin: '#84CC16',
        shade: '#4D7C0F',
        outfitPrimary: '#EA580C',
        outfitSecondary: '#1E293B',
        pantsColor: '#4D7C0F',
        bootColor: '#365314',
        hairColor: '#84CC16',
        eyeColor: '#EF4444',
        scaleX: 0.95,
        scaleY: 0.96,
        headType: 'KING_KAI',
        hasHalo: true,
      };
    case 'ow_maraikoh':
      return {
        skin: '#DC2626',
        shade: '#991B1B',
        outfitPrimary: '#1E293B',
        outfitSecondary: '#F59E0B',
        pantsColor: '#1E293B',
        bootColor: '#475569',
        hairColor: '#F8FAFC',
        eyeColor: '#FACC15',
        scaleX: 1.24,
        scaleY: 1.08,
        headType: 'DRAGON',
        hasSaiyanArmor: true,
        hasHalo: true,
      };
    case 'ow_olibu':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#047857',
        outfitSecondary: '#FACC15',
        pantsColor: '#78350F',
        bootColor: '#78350F',
        hairColor: '#FACC15',
        eyeColor: '#38BDF8',
        scaleX: 1.12,
        scaleY: 1.05,
        headType: 'GOKU',
        hasHalo: true,
        hasLightning: true,
      };
    case 'ow_pikkon':
      return {
        skin: '#4ADE80',
        shade: '#16A34A',
        outfitPrimary: '#312E81',
        outfitSecondary: '#F8FAFC',
        pantsColor: '#1E1B4B',
        bootColor: '#F8FAFC',
        hairColor: '#F8FAFC',
        eyeColor: '#0F172A',
        scaleX: 1.08,
        scaleY: 1.05,
        headType: 'PIKKON',
        hasCape: true,
        hasHalo: true,
        hasLightning: true,
      };
    case 'top_bergamo':
      return {
        skin: '#64748B',
        shade: '#334155',
        outfitPrimary: '#1D4ED8',
        outfitSecondary: '#DC2626',
        pantsColor: '#1E293B',
        bootColor: '#0F172A',
        hairColor: '#94A3B8',
        eyeColor: '#FACC15',
        scaleX: 1.14,
        scaleY: 1.04,
        headType: 'BERGAMO',
        hasTail: true,
      };
    case 'top_ribrianne':
      return {
        skin: '#38BDF8',
        shade: '#0284C7',
        outfitPrimary: '#EC4899',
        outfitSecondary: '#FACC15',
        pantsColor: '#DB2777',
        bootColor: '#F8FAFC',
        hairColor: '#22D3EE',
        eyeColor: '#EC4899',
        scaleX: 1.16,
        scaleY: 0.94,
        headType: 'RIBRIANNE',
      };
    case 'top_obni':
      return {
        skin: '#6EE7B7',
        shade: '#059669',
        outfitPrimary: '#065F46',
        outfitSecondary: '#FACC15',
        pantsColor: '#064E3B',
        bootColor: '#F8FAFC',
        hairColor: '#064E3B',
        eyeColor: '#FACC15',
        scaleX: 1.02,
        scaleY: 1.0,
        headType: 'HIT',
      };
    case 'top_anilaza':
      return {
        skin: '#A855F7',
        shade: '#6B21A8',
        outfitPrimary: '#4C1D95',
        outfitSecondary: '#38BDF8',
        pantsColor: '#3B0764',
        bootColor: '#1E1B4B',
        hairColor: '#A855F7',
        eyeColor: '#FACC15',
        scaleX: 1.3,
        scaleY: 1.12,
        headType: 'MACHINE',
        hasWings: true,
        hasTail: true,
        hasLightning: true,
      };
    case 'top_kefla':
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#B91C1C',
        outfitSecondary: '#FACC15',
        pantsColor: '#991B1B',
        bootColor: '#FACC15',
        hairColor: '#84CC16',
        eyeColor: '#84CC16',
        scaleX: 0.96,
        scaleY: 0.98,
        headType: 'KEFLA',
        hasLightning: true,
      };
    case 'top_dyspo':
      return {
        skin: '#C084FC',
        shade: '#7E22CE',
        outfitPrimary: '#DC2626',
        outfitSecondary: '#0F172A',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#C084FC',
        eyeColor: '#FACC15',
        scaleX: 0.96,
        scaleY: 1.02,
        headType: 'DYSPO',
        hasLightning: true,
      };
    case 'top_toppo':
      return {
        skin: '#FB923C',
        shade: '#C2410C',
        outfitPrimary: '#DC2626',
        outfitSecondary: '#0F172A',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#F8FAFC',
        eyeColor: '#A855F7',
        scaleX: 1.28,
        scaleY: 1.08,
        headType: 'TOPPO',
        hasLightning: true,
      };
    case 'top_jiren':
      return {
        skin: '#94A3B8',
        shade: '#64748B',
        outfitPrimary: '#DC2626',
        outfitSecondary: '#0F172A',
        pantsColor: '#0F172A',
        bootColor: '#F8FAFC',
        hairColor: '#94A3B8',
        eyeColor: '#EF4444',
        scaleX: 1.26,
        scaleY: 1.07,
        headType: 'JIREN',
        hasLightning: true,
      };
    default:
      return {
        skin: '#F4C7A1',
        shade: '#CE9164',
        outfitPrimary: '#1E293B',
        outfitSecondary: '#F43F5E',
        pantsColor: '#0F172A',
        bootColor: '#1E293B',
        hairColor: '#0F172A',
        eyeColor: '#0F172A',
        scaleX: 1,
        scaleY: 1,
        headType: 'SAIYAN_VEGETA',
      };
  }
}

export const SagaBossSprite: React.FC<SagaBossSpriteProps> = ({
  boss,
  pose = 'IDLE',
  enraged = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const spec = getBossVisualSpec(boss);
  const auraHex = boss.auraColor || '#F43F5E';
  const auraSec = enraged ? '#FDE047' : '#FFFFFF';
  const ink = '#090D16';
  const isActionPose = pose === 'ATTACK' || pose === 'KI_BLAST' || pose === 'CHARGE';
  const showAura = enraged || isActionPose || boss.powerLevel >= 120000000;

  const renderHead = () => {
    const cx = 160;
    const cy = 62;

    if (spec.headType === 'ZENO') {
      return (
        <g>
          {/* Teal side ears */}
          <rect x={cx - 33} y={cy - 4} width="9" height="14" rx="4" fill="#14B8A6" stroke={ink} strokeWidth="2" />
          <rect x={cx + 24} y={cy - 4} width="9" height="14" rx="4" fill="#14B8A6" stroke={ink} strokeWidth="2" />
          {/* Iconic Striped Omni-King Head */}
          <ellipse cx={cx} cy={cy} rx="27" ry="23" fill="#BAE6FD" stroke={ink} strokeWidth="2.2" />
          <path d={`M ${cx - 24} ${cy - 7} Q ${cx} ${cy - 22} ${cx + 24} ${cy - 7} L ${cx + 26} ${cy + 2} Q ${cx} ${cy - 6} ${cx - 26} ${cy + 2} Z`} fill="#8B5CF6" stroke={ink} strokeWidth="1.6" />
          <ellipse cx={cx - 19} cy={cy + 6} rx="6" ry="9" fill="#14B8A6" stroke={ink} strokeWidth="1.4" />
          <ellipse cx={cx + 19} cy={cy + 6} rx="6" ry="9" fill="#14B8A6" stroke={ink} strokeWidth="1.4" />
          {/* Omni-King Eyes */}
          <circle cx={cx - 9} cy={cy + 2} r="3.5" fill="#020617" />
          <circle cx={cx + 9} cy={cy + 2} r="3.5" fill="#020617" />
          <circle cx={cx - 10} cy={cy + 1} r="1.1" fill="#FFFFFF" />
          <circle cx={cx + 8} cy={cy + 1} r="1.1" fill="#FFFFFF" />
          <path d={`M ${cx - 4} ${cy + 12} Q ${cx} ${cy + 15} ${cx + 4} ${cy + 12}`} fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    }

    return (
      <g>
        {/* Neck */}
        <path d={`M ${cx - 12} 84 L ${cx + 12} 84 L ${cx + 14} 102 L ${cx - 14} 102 Z`} fill={spec.shade} stroke={ink} strokeWidth="1.8" />

        {/* Ears / Beerus Feline Ears / Namekian Pointed Ears / Dyspo / Bergamo */}
        {spec.headType === 'BEERUS' || spec.headType === 'DYSPO' ? (
          <>
            <path d={`M ${cx - 18} ${cy - 12} L ${cx - 32} ${cy - 54} L ${cx - 6} ${cy - 22} Z`} fill={spec.skin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
            <path d={`M ${cx + 18} ${cy - 12} L ${cx + 32} ${cy - 54} L ${cx + 6} ${cy - 22} Z`} fill={spec.skin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          </>
        ) : spec.headType === 'BERGAMO' ? (
          <>
            <polygon points={`${cx - 20},${cy - 12} ${cx - 30},${cy - 36} ${cx - 8},${cy - 20}`} fill={spec.skin} stroke={ink} strokeWidth="2" />
            <polygon points={`${cx + 20},${cy - 12} ${cx + 30},${cy - 36} ${cx + 8},${cy - 20}`} fill={spec.skin} stroke={ink} strokeWidth="2" />
          </>
        ) : spec.headType === 'NAMEKIAN' ? (
          <>
            <polygon points={`${cx - 21},${cy - 4} ${cx - 34},${cy - 14} ${cx - 20},${cy + 8}`} fill={spec.skin} stroke={ink} strokeWidth="1.8" />
            <polygon points={`${cx + 21},${cy - 4} ${cx + 34},${cy - 14} ${cx + 20},${cy + 8}`} fill={spec.skin} stroke={ink} strokeWidth="1.8" />
            <path d={`M ${cx - 8} ${cy - 22} L ${cx - 14} ${cy - 36}`} stroke={spec.skin} strokeWidth="3.2" strokeLinecap="round" />
            <path d={`M ${cx + 8} ${cy - 22} L ${cx + 14} ${cy - 36}`} stroke={spec.skin} strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={cx - 22} cy={cy + 2} rx="4.5" ry="7" fill={spec.shade} stroke={ink} strokeWidth="1.6" />
            <ellipse cx={cx + 22} cy={cy + 2} rx="4.5" ry="7" fill={spec.shade} stroke={ink} strokeWidth="1.6" />
          </>
        )}

        {/* Base Anime Head Jawline */}
        <path
          d={`M ${cx - 21} ${cy - 16} C ${cx - 22} ${cy + 6}, ${cx - 14} ${cy + 22}, ${cx} ${cy + 25} C ${cx + 14} ${cy + 22}, ${cx + 22} ${cy + 6}, ${cx + 21} ${cy - 16} C ${cx + 16} ${cy - 27}, ${cx - 16} ${cy - 27}, ${cx - 21} ${cy - 16} Z`}
          fill={spec.skin}
          stroke={ink}
          strokeWidth="2.1"
        />

        {/* Character-specific Headgear / Crests / Hair */}
        {spec.headType === 'KRILLIN' && (
          <g fill="#78350F">
            <circle cx={cx - 5} cy={cy - 17} r="1.4" />
            <circle cx={cx + 5} cy={cy - 17} r="1.4" />
            <circle cx={cx - 5} cy={cy - 12} r="1.4" />
            <circle cx={cx + 5} cy={cy - 12} r="1.4" />
            <circle cx={cx - 5} cy={cy - 7} r="1.4" />
            <circle cx={cx + 5} cy={cy - 7} r="1.4" />
          </g>
        )}

        {spec.headType === 'TIEN' && (
          <ellipse cx={cx} cy={cy - 12} rx="3.2" ry="5.5" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
        )}

        {spec.headType === 'PIKKON' && (
          <path
            d={`M ${cx - 22} ${cy - 10} Q ${cx} ${cy - 34} ${cx + 22} ${cy - 10} L ${cx + 20} ${cy - 22} Q ${cx} ${cy - 40} ${cx - 20} ${cy - 22} Z`}
            fill="#F8FAFC"
            stroke={ink}
            strokeWidth="1.8"
          />
        )}

        {spec.headType === 'RIBRIANNE' && (
          <>
            <circle cx={cx - 25} cy={cy - 18} r="11" fill={spec.hairColor} stroke={ink} strokeWidth="1.8" />
            <circle cx={cx + 25} cy={cy - 18} r="11" fill={spec.hairColor} stroke={ink} strokeWidth="1.8" />
            <path d={`M ${cx - 20} ${cy - 14} Q ${cx} ${cy - 28} ${cx + 20} ${cy - 14}`} fill={spec.hairColor} stroke={ink} strokeWidth="1.6" />
          </>
        )}

        {spec.headType === 'ANDROID_18' && (
          <path
            d={`M ${cx - 22} ${cy - 10} Q ${cx} ${cy - 34} ${cx + 22} ${cy - 10} L ${cx + 24} ${cy + 14} L ${cx + 17} ${cy - 4} L ${cx - 12} ${cy - 2} L ${cx - 23} ${cy + 12} Z`}
            fill={spec.hairColor}
            stroke={ink}
            strokeWidth="1.8"
          />
        )}

        {(spec.headType === 'FRIEZA' || spec.headType === 'METAL_COOLER' || spec.headType === 'BLACK_FRIEZA') && (
          <>
            <ellipse cx={cx} cy={cy - 16} rx="14" ry="8" fill={spec.hairColor} stroke={ink} strokeWidth="1.6" />
            {spec.headType === 'METAL_COOLER' && (
              <path d={`M ${cx - 16} ${cy + 7} L ${cx + 16} ${cy + 7} L ${cx + 11} ${cy + 22} L ${cx - 11} ${cy + 22} Z`} fill="#64748B" stroke={ink} strokeWidth="1.6" />
            )}
          </>
        )}

        {spec.headType === 'CELL' && (
          <>
            <path d={`M ${cx - 20} ${cy - 14} L ${cx - 32} ${cy - 44} L ${cx - 10} ${cy - 24} L ${cx + 10} ${cy - 24} L ${cx + 32} ${cy - 44} L ${cx + 20} ${cy - 14} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
            <path d={`M ${cx - 14} ${cy + 14} Q ${cx} ${cy + 8} ${cx + 14} ${cy + 14}`} fill="none" stroke="#15803D" strokeWidth="2.2" />
          </>
        )}

        {spec.headType === 'KID_BUU' && (
          <path d={`M ${cx - 6} ${cy - 24} C ${cx - 2} ${cy - 48}, ${cx + 28} ${cy - 44}, ${cx + 32} ${cy - 18}`} fill="none" stroke={spec.skin} strokeWidth="9" strokeLinecap="round" />
        )}

        {spec.headType === 'KING_KAI' && (
          <>
            <path d={`M ${cx - 10} ${cy - 24} Q ${cx - 22} ${cy - 40} ${cx - 28} ${cy - 32}`} fill="none" stroke={spec.skin} strokeWidth="2.8" strokeLinecap="round" />
            <path d={`M ${cx + 10} ${cy - 24} Q ${cx + 22} ${cy - 40} ${cx + 28} ${cy - 32}`} fill="none" stroke={spec.skin} strokeWidth="2.8" strokeLinecap="round" />
            {/* Dark Sunglasses */}
            <rect x={cx - 18} y={cy - 6} width="14" height="9" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1" />
            <rect x={cx + 4} y={cy - 6} width="14" height="9" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1" />
            <line x1={cx - 4} y1={cy - 2} x2={cx + 4} y2={cy - 2} stroke="#CBD5E1" strokeWidth="1.2" />
          </>
        )}

        {(spec.headType === 'GINYU' || spec.headType === 'OMEGA' || spec.headType === 'DRAGON') && (
          <>
            <path d={`M ${cx - 16} ${cy - 14} L ${cx - 32} ${cy - 34} L ${cx - 12} ${cy - 22} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.6" />
            <path d={`M ${cx + 16} ${cy - 14} L ${cx + 32} ${cy - 34} L ${cx + 12} ${cy - 22} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.6" />
          </>
        )}

        {(spec.headType === 'SAIYAN_VEGETA' ||
          spec.headType === 'KING_VEGETA' ||
          spec.headType === 'SAIYAN_RADITZ' ||
          spec.headType === 'RECOOME' ||
          spec.headType === 'JEICE' ||
          spec.headType === 'BABY_2' ||
          spec.headType === 'ZAMASU' ||
          spec.headType === 'BROLY' ||
          spec.headType === 'WHIS' ||
          spec.headType === 'GRAND_PRIEST' ||
          spec.headType === 'GOKU' ||
          spec.headType === 'KEFLA') && (
          <path
            d={
              spec.headType === 'WHIS' || spec.headType === 'ZAMASU'
                ? `M ${cx - 21} ${cy - 14} L ${cx - 16} ${cy - 54} L ${cx + 4} ${cy - 36} L ${cx + 18} ${cy - 50} L ${cx + 21} ${cy - 14} Q ${cx} ${cy - 22} ${cx - 21} ${cy - 14} Z`
                : spec.headType === 'SAIYAN_RADITZ' || spec.headType === 'BROLY' || spec.headType === 'BABY_2' || spec.headType === 'KEFLA'
                ? `M ${cx - 24} ${cy - 12} L ${cx - 36} ${cy - 38} L ${cx - 14} ${cy - 28} L ${cx - 8} ${cy - 54} L ${cx + 6} ${cy - 30} L ${cx + 24} ${cy - 48} L ${cx + 24} ${cy - 14} Z`
                : spec.headType === 'GOKU'
                ? `M ${cx - 23} ${cy - 12} L ${cx - 38} ${cy - 24} L ${cx - 24} ${cy - 28} L ${cx - 20} ${cy - 48} L ${cx - 4} ${cy - 34} L ${cx + 8} ${cy - 54} L ${cx + 16} ${cy - 32} L ${cx + 34} ${cy - 28} L ${cx + 22} ${cy - 12} Z`
                : `M ${cx - 21} ${cy - 14} L ${cx - 28} ${cy - 36} L ${cx - 12} ${cy - 28} L ${cx} ${cy - 52} L ${cx + 12} ${cy - 28} L ${cx + 28} ${cy - 36} L ${cx + 21} ${cy - 14} Q ${cx} ${cy - 8} ${cx - 21} ${cy - 14} Z`
            }
            fill={spec.hairColor}
            stroke={ink}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        )}

        {(spec.headType === 'TAO' || spec.headType === 'ANDROID_17' || spec.headType === 'SUPER_17') && (
          <path
            d={
              spec.headType === 'TAO'
                ? `M ${cx - 20} ${cy - 14} Q ${cx} ${cy - 32} ${cx + 20} ${cy - 14} L ${cx + 12} ${cy - 22} L ${cx + 26} ${cy - 32} L ${cx - 8} ${cy - 24} Z`
                : `M ${cx - 23} ${cy - 12} Q ${cx} ${cy - 34} ${cx + 23} ${cy - 12} L ${cx + 25} ${cy + 8} L ${cx + 18} ${cy - 8} L ${cx - 18} ${cy - 8} L ${cx - 25} ${cy + 8} Z`
            }
            fill={spec.hairColor}
            stroke={ink}
            strokeWidth="1.8"
          />
        )}

        {/* Scouter Visor on Left Eye */}
        {spec.hasScouter && (
          <rect
            x={cx - 20}
            y={cy - 8}
            width="18"
            height="11"
            rx="2.5"
            fill={spec.scouterColor || '#22C55E'}
            fillOpacity="0.65"
            stroke="#F8FAFC"
            strokeWidth="1.3"
          />
        )}

        {/* Fierce Anime Eyes & Brows (Skip over sunglasses for King Kai) */}
        {spec.headType !== 'KING_KAI' && (
          <g>
            <polygon points={`${cx - 15},${cy - 4} ${cx - 4},${cy - 1} ${cx - 5},${cy + 4} ${cx - 15},${cy + 3}`} fill="#FFFFFF" stroke={ink} strokeWidth="1" />
            <polygon points={`${cx + 15},${cy - 4} ${cx + 4},${cy - 1} ${cx + 5},${cy + 4} ${cx + 15},${cy + 3}`} fill="#FFFFFF" stroke={ink} strokeWidth="1" />
            <circle cx={cx - 10} cy={cy + 1} r="2.1" fill={spec.eyeColor} />
            <circle cx={cx + 9} cy={cy + 1} r="2.1" fill={spec.eyeColor} />
            <path d={`M ${cx - 17} ${cy - 7} L ${cx - 3} ${cy - 2}`} stroke={ink} strokeWidth="2.1" strokeLinecap="round" />
            <path d={`M ${cx + 17} ${cy - 7} L ${cx + 3} ${cy - 2}`} stroke={ink} strokeWidth="2.1" strokeLinecap="round" />
          </g>
        )}

        {/* Nose, Mustache & Mouth */}
        {(spec.headType === 'TAO' || spec.headType === 'SAIYAN_NAPPA' || spec.headType === 'KING_VEGETA' || spec.headType === 'TOPPO') && (
          <path d={`M ${cx - 12} ${cy + 9} Q ${cx} ${cy + 5} ${cx + 12} ${cy + 9}`} fill="none" stroke={spec.hairColor} strokeWidth={spec.headType === 'TOPPO' ? 5.2 : 3.2} strokeLinecap="round" />
        )}
        <path
          d={
            pose === 'HIT'
              ? `M ${cx - 7} ${cy + 15} Q ${cx} ${cy + 11} ${cx + 7} ${cy + 15}`
              : pose === 'CHARGE' || pose === 'ATTACK' || enraged
              ? `M ${cx - 7} ${cy + 13} L ${cx + 7} ${cy + 13} L ${cx + 5} ${cy + 18} L ${cx - 5} ${cy + 18} Z`
              : `M ${cx - 7} ${cy + 14} Q ${cx} ${cy + 12} ${cx + 6} ${cy + 15}`
          }
          fill={pose === 'CHARGE' || pose === 'ATTACK' || enraged ? '#7F1D1D' : 'none'}
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Otherworld / Angel / Zamasu Halos */}
        {spec.hasHalo && (
          <ellipse cx={cx} cy={cy - 38} rx="22" ry="6" fill="none" stroke="#FACC15" strokeWidth="3" />
        )}
        {spec.hasAngelHalo && (
          <ellipse cx={cx} cy={104} rx="48" ry="12" fill="none" stroke="#7DD3FC" strokeWidth="4" opacity="0.85" />
        )}
        {spec.hasZamasuHalo && (
          <circle cx={cx} cy={112} r="62" fill="none" stroke="#FDE047" strokeWidth="5" strokeDasharray="16 6" opacity="0.9" />
        )}
      </g>
    );
  };

  const renderPoseLimbs = () => {
    // Facing LEFT toward player
    if (pose === 'ATTACK') {
      return (
        <g>
          {/* Lead Left-Facing Punch Arm */}
          <path
            d="M 134 106 L 78 102 L 42 106 L 44 126 L 84 122 L 136 126 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="116" r="11" fill={spec.skin} stroke={ink} strokeWidth="2" />
          {/* Rear Cocked Right Arm */}
          <path
            d="M 186 108 L 214 122 L 204 152 L 186 144 L 194 128 L 182 122 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (pose === 'KI_BLAST') {
      return (
        <g>
          {/* Both arms thrust LEFT launching signature wave */}
          <path
            d="M 134 108 L 62 114 L 64 132 L 138 128 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M 184 114 L 78 124 L 82 140 L 186 132 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
          />
          <g className="animate-ki-pulse" filter={`url(#boss-glow-${uid})`}>
            <circle cx="56" cy="126" r="24" fill={auraHex} fillOpacity="0.6" />
            <circle cx="56" cy="126" r="14" fill={auraSec} fillOpacity="0.9" />
            <circle cx="56" cy="126" r="7" fill="#FFFFFF" />
          </g>
        </g>
      );
    }

    if (pose === 'GUARD') {
      return (
        <g>
          {/* Crossed Guard Forearms */}
          <path
            d="M 132 106 L 106 124 L 146 144 L 154 128 L 128 118 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M 188 106 L 212 124 L 170 144 L 162 128 L 188 118 Z"
            fill={spec.skin}
            stroke={ink}
            strokeWidth="2"
          />
          {/* Hexagonal Energy Barrier */}
          <ellipse
            cx="154"
            cy="154"
            rx="84"
            ry="114"
            fill={auraHex}
            fillOpacity="0.16"
            stroke={auraHex}
            strokeWidth="3"
            strokeDasharray="12 6"
          />
        </g>
      );
    }

    // Default Guard Stance (facing slightly left)
    return (
      <g>
        <path
          d="M 134 104 L 104 116 L 94 86 L 112 82 L 118 106 L 134 120 Z"
          fill={spec.skin}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="102" cy="80" r="8.5" fill={spec.skin} stroke={ink} strokeWidth="2" />
        <path
          d="M 186 104 L 214 120 L 200 154 L 184 146 L 194 124 L 184 118 Z"
          fill={spec.skin}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="192" cy="154" r="8.5" fill={spec.skin} stroke={ink} strokeWidth="2" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 320 305"
      role="img"
      aria-label={`${boss.name} (${pose})`}
      className={`select-none h-full w-full ${className}`}
    >
      <defs>
        <linearGradient id={`boss-aura-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={auraHex} stopOpacity="0.82" />
          <stop offset="55%" stopColor={auraSec} stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
        </linearGradient>
        <filter id={`boss-glow-${uid}`} x="-38%" y="-38%" width="176%" height="176%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Floor Shadow */}
      <ellipse cx="160" cy="288" rx={Math.round(74 * spec.scaleX)} ry="12" fill="rgba(2, 6, 23, 0.8)" />

      {/* Boss Animated Aura & Ground Shockwave */}
      {showAura && pose !== 'DEFEATED' && (
        <g filter={`url(#boss-glow-${uid})`}>
          <ellipse
            cx="160"
            cy="286"
            rx="80"
            ry="12"
            fill="none"
            stroke={auraHex}
            strokeWidth="2.4"
            className="animate-ki-ground-wave"
          />
          <path
            d="M 80 286 L 66 210 L 86 196 L 64 130 L 96 116 L 88 46 L 128 60 L 160 6 L 192 60 L 232 46 L 224 116 L 256 130 L 234 196 L 254 210 L 240 286 Z"
            fill={`url(#boss-aura-${uid})`}
            className="animate-ki-flame-outer"
          />
          <path
            d="M 104 285 L 96 216 L 114 148 L 132 82 L 160 28 L 188 82 L 206 148 L 224 216 L 216 285 Z"
            fill={auraSec}
            fillOpacity={enraged ? 0.36 : 0.22}
            className="animate-ki-flame-inner"
          />
        </g>
      )}

      {/* Boss Lightning (Enraged / Electric Bosses) */}
      {(spec.hasLightning || enraged) && pose !== 'DEFEATED' && (
        <g
          stroke={auraSec}
          strokeWidth="2.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-ki-lightning-flicker"
        >
          <polyline points="68,208 92,168 74,154 102,112" />
          <polyline points="252,198 228,162 244,148 216,108" />
        </g>
      )}

      {/* Main Boss Body Scaled to Character Proportions */}
      <g
        transform={`translate(160, 286) scale(${spec.scaleX}, ${spec.scaleY}) translate(-160, -286) ${
          pose === 'DEFEATED' ? 'rotate(24 160 260) translate(16, 22)' : ''
        }`}
        opacity={pose === 'DEFEATED' ? 0.58 : 1}
        className={pose === 'IDLE' || pose === 'CHARGE' ? 'animate-aura-float' : undefined}
      >
        {/* Wings / Cape / Tail behind torso */}
        {spec.hasCape && (
          <path d="M 134 102 L 188 102 L 218 256 L 116 250 Z" fill="#991B1B" stroke={ink} strokeWidth="2" />
        )}
        {spec.hasWings && (
          <g fill="#0F172A" stroke={ink} strokeWidth="2">
            <path d="M 134 114 L 84 82 L 96 154 L 134 146 Z" />
            <path d="M 186 114 L 236 82 L 224 154 L 186 146 Z" />
          </g>
        )}
        {spec.hasTail && (
          <path
            d="M 172 194 C 228 206, 250 166, 240 138"
            fill="none"
            stroke={spec.headType === 'BEERUS' || spec.headType === 'FRIEZA' || spec.headType === 'METAL_COOLER' || spec.headType === 'BLACK_FRIEZA' ? spec.skin : '#78350F'}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
        )}

        {/* Legs & Boots */}
        <path d="M 130 184 L 154 184 L 146 254 L 114 254 Z" fill={spec.pantsColor} stroke={ink} strokeWidth="2" />
        <path d="M 166 184 L 190 184 L 206 254 L 174 254 Z" fill={spec.pantsColor} stroke={ink} strokeWidth="2" />
        <path d="M 110 250 L 148 250 L 144 282 L 104 282 Z" fill={spec.bootColor} stroke={ink} strokeWidth="2" />
        <path d="M 172 250 L 210 250 L 216 282 L 176 282 Z" fill={spec.bootColor} stroke={ink} strokeWidth="2" />

        {/* Torso & Battle Armor */}
        <path d="M 132 102 L 188 102 L 184 186 L 136 186 Z" fill={spec.outfitPrimary} stroke={ink} strokeWidth="2.1" />
        {spec.hasSaiyanArmor && (
          <g>
            <path d="M 122 98 L 142 98 L 138 118 L 118 114 Z" fill={spec.outfitSecondary} stroke={ink} strokeWidth="1.6" />
            <path d="M 178 98 L 198 98 L 202 114 L 182 118 Z" fill={spec.outfitSecondary} stroke={ink} strokeWidth="1.6" />
            <path d="M 134 104 L 186 104 L 180 156 L 140 156 Z" fill="#F8FAFC" stroke={ink} strokeWidth="1.8" />
            <rect x="142" y="110" width="36" height="18" rx="2" fill={spec.outfitSecondary} stroke={ink} strokeWidth="1.3" />
          </g>
        )}
        {spec.headType === 'OMEGA' && (
          <g fill="#F97316" stroke={ink} strokeWidth="1.2">
            <circle cx="160" cy="122" r="4.5" />
            <circle cx="148" cy="136" r="4" />
            <circle cx="172" cy="136" r="4" />
            <circle cx="160" cy="150" r="4" />
          </g>
        )}
        {spec.headType === 'ZENO' && (
          <circle cx="160" cy="128" r="10" fill="#FACC15" stroke={ink} strokeWidth="1.5" />
        )}
        {/* Sash / Belt */}
        <rect x="135" y="172" width="50" height="14" rx="3" fill={spec.outfitSecondary} stroke={ink} strokeWidth="1.6" />

        {renderPoseLimbs()}
        {renderHead()}
      </g>
    </svg>
  );
};
