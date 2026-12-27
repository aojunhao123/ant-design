import * as React from 'react';
import { useLayoutEffect } from '@rc-component/util';

import DisabledContext from '../config-provider/DisabledContext';
import { FormContext, FormItemInputContext } from '../form/context';
import type { FormInstance } from '../form/Form';
import type { NamePath } from '../form/interface';

export interface WebMCPConfig {
  /** Prefix of the tool names */
  name: string;
  /** What the component is used for */
  description?: string;
}

/** What a component hands over. It always reflects the latest render. */
export interface WebMCPEntry {
  type: string;
  props: any;
  disabled: boolean;
  /** Whatever gives access to the component, usually its ref */
  target?: any;
  /** The form around the component */
  form?: FormInstance;
  /** The form field the component is the control of */
  field?: NamePath;
}

export type WebMCPRegister = (entry: WebMCPEntry) => () => void;

/** Provided by the WebMCP integration. Components do nothing without it. */
export const WebMCPContext = React.createContext<WebMCPRegister | null>(null);

export function useWebMCPRegister(type: string, props: object, target?: any) {
  const { disabled, webMCP } = props as { disabled?: boolean; webMCP?: WebMCPConfig };
  const register = React.useContext(WebMCPContext);
  const contextDisabled = React.useContext(DisabledContext);
  const { form } = React.useContext(FormContext);
  const { name: field } = React.useContext(FormItemInputContext);

  const entryRef = React.useRef<WebMCPEntry>({} as WebMCPEntry);

  useLayoutEffect(() => {
    Object.assign(entryRef.current, {
      type,
      props,
      target,
      form,
      field,
      disabled: !!(disabled ?? contextDisabled),
    });
  });

  const { name, description } = webMCP || {};

  React.useEffect(() => register?.(entryRef.current), [register, name, description]);
}
