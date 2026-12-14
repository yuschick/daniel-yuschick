'use client';

import { createContext } from 'react';

import type { UseAnnouncerReturn } from './Announcer.types';

/** What the nearest Announcer provides, or `null` outside one (D9). */
export const AnnouncerContext = createContext<UseAnnouncerReturn | null>(null);
