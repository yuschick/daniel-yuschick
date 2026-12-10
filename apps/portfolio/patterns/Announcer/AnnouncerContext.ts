'use client';

import { createContext } from 'react';

import type { UseAnnouncerReturn } from './Announcer.types';

/** The announcer Announcer provides, or `null` outside it (media-kit D9). */
export const AnnouncerContext = createContext<UseAnnouncerReturn | null>(null);
