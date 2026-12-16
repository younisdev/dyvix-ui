import type { ReactNode } from 'react';
import { GuardStatus, allowsNull } from '../../utils/DyvixGuard';
import { ValidateAndLoadJSON } from '../../utils/Smart Json Caching/SJCManager';
import type { StateSetter } from '../../utils/Smart Json Caching/SJCManager';
import type {
  DyvixConfigBrandProps,
  DyvixConfigItemsProps
} from './dependencies/navigation.types';

const component = 'Nav';
const CacheMapping = {
  theme: {
    jsonpath: '../../components/nav/dependencies/themes.json',
    csspath: '../../components/nav/dependencies/style/themes.css'
  },
  animation: {
    jsonpath: '../../registry/animations.json',
    csspath: null
  },
  microanimation: {
    jsonpath: '../../registry/animations.json',
    csspath: null,
    jsonfield: 'animation'
  }
};

export async function ValidateNavigation(
  animation: string | null,
  microanimation: string | null | undefined,
  theme: string | null | undefined,
  children: ReactNode,
  brand: DyvixConfigBrandProps | undefined,
  items: DyvixConfigItemsProps[] | undefined,
  callback: StateSetter,
  instance: string | number
) {
  let normalizedAnimation = animation?.trim().toLowerCase() || '';
  const trimedTheme = theme?.trim();
  const normalizedTheme = trimedTheme
    ? trimedTheme.charAt(0).toUpperCase() + trimedTheme.slice(1)
    : '';

  const isTheme = await ValidateAndLoadJSON(
    CacheMapping,
    normalizedTheme,
    callback,
    'theme',
    component,
    instance
  );

  if (normalizedAnimation === '' && (isTheme as any)?.config?.theme) {
    normalizedAnimation = (isTheme as any)?.config?.theme['default-animation'];
  }
  const isAnimation = await ValidateAndLoadJSON(
    CacheMapping,
    normalizedAnimation,
    callback,
    'animation',
    component
  );

  if (microanimation) {
    let normalizedMicroAnimation = microanimation?.trim().toLowerCase();
    const isMicroAnimation = await ValidateAndLoadJSON(
      CacheMapping,
      normalizedMicroAnimation,
      callback,
      'microanimation',
      component
    );

    if (!isMicroAnimation.status && !allowsNull(microanimation)) {
      return {
        status: GuardStatus.Error,
        error: 'Please provide a valid micro animation.'
      };
    }
  }

  if (!(isAnimation as any).status && !allowsNull(normalizedAnimation)) {
    return {
      status: GuardStatus.Error,
      error: 'Please provide a valid animation.'
    };
  }

  if (
    normalizedTheme &&
    !(isTheme as any).status &&
    !allowsNull(normalizedTheme)
  ) {
    return {
      status: GuardStatus.Error,
      error: 'Please provide a valid theme.'
    };
  }

  if (!children) {
    if (brand !== undefined) {
      if (
        brand === null ||
        typeof brand !== 'object' ||
        typeof brand.label !== 'string' ||
        brand.label.trim() === ''
      ) {
        return {
          status: GuardStatus.Error,
          error: 'brand prop must be an object with a non-empty label.'
        };
      }
    }

    if (!Array.isArray(items)) {
      return {
        status: GuardStatus.Error,
        error: 'items prop must be a valid array.'
      };
    }

    if (items.length === 0) {
      return {
        status: GuardStatus.Error,
        error: 'items prop cannot be empty.'
      };
    }

    const hasInvalidItem = items.some(
      (item) =>
        item === null ||
        typeof item !== 'object' ||
        typeof item.label !== 'string' ||
        item.label.trim() === ''
    );

    if (hasInvalidItem) {
      return {
        status: GuardStatus.Error,
        error: 'All item entries must be objects with a non-empty label.'
      };
    }
  }

  return { status: GuardStatus.Success };
}
