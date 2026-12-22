"use client";

import * as React from "react";

/**
 * What a FieldGroup tells the fields inside it: where their error rows go (under the whole group, not inside a
 * segment). Not a public export.
 */
export type FieldGroupContextValue = { errors: HTMLElement | null };

export const FieldGroupContext = React.createContext<FieldGroupContextValue | null>(null);
