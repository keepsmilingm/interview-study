declare module '@umijs/max' {
  import type { RequestConfig } from 'umi';
  export * from 'umi';
  export const request: <T = unknown>(url: string, options?: Record<string, unknown>) => Promise<T>;
  export const useRequest: typeof import('ahooks').useRequest;
  export const history: {
    push: (path: string) => void;
  };
  export const useParams: <T extends Record<string, string | undefined> = Record<string, string | undefined>>() => T;
  export type RunTimeLayoutConfig = () => Record<string, unknown>;
  export type { RequestConfig };
}
