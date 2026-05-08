import { gql } from '@apollo/client';
import { defineFragments } from '@/lib/graphql/fragments';

/**
 * StoreCard 컴포넌트가 필요로 하는 데이터 정의
 *
 * Fragment Colocation: 컴포넌트가 필요한 데이터를 컴포넌트 근처에서 정의
 * 실제 네트워크 호출은 부모/페이지 레벨에서 수행
 */

export const StoreCardFragments = defineFragments({
  store: gql`
    fragment StoreCardFragment on Store {
      id
      name
      location
      imageUrl
    }
  `,
});
