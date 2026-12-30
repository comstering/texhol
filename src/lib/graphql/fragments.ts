import { DocumentNode } from 'graphql';

/**
 * Fragment Colocation 패턴을 위한 타입 정의
 */

export interface ComponentFragments {
  [key: string]: DocumentNode;
}

/**
 * 컴포넌트의 Fragment를 정의하기 위한 헬퍼
 *
 * @example
 * export const StoreCardFragments = defineFragments({
 *   store: gql`
 *     fragment StoreCardFragment on Store {
 *       id
 *       name
 *       location
 *     }
 *   `
 * });
 */
export function defineFragments<T extends ComponentFragments>(fragments: T): T {
  return fragments;
}

/**
 * Fragment 스프레드 헬퍼
 * TypeScript에서 Fragment 이름을 안전하게 참조할 수 있도록 도와줌
 *
 * @example
 * const QUERY = gql`
 *   query GetStores {
 *     stores {
 *       ...${fragmentName(StoreCardFragments.store)}
 *     }
 *   }
 *   ${StoreCardFragments.store}
 * `;
 */
export function fragmentName(fragment: DocumentNode): string {
  const definition = fragment.definitions[0];
  if (definition.kind === 'FragmentDefinition') {
    return definition.name.value;
  }
  throw new Error('Not a fragment definition');
}
