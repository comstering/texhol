import { gql } from '@apollo/client';
import { defineFragments } from '@/lib/graphql/fragments';
import { ReservationItemFragments } from './ReservationItem.graphql';

/**
 * ReservationList 컴포넌트의 데이터 요구사항
 *
 * 중첩된 Fragment Colocation:
 * - ReservationList는 ReservationItem의 Fragment를 포함
 * - 데이터 요구사항의 계층 구조가 컴포넌트 계층 구조와 일치
 */

export const ReservationListFragments = defineFragments({
  reservations: gql`
    fragment ReservationListFragment on Reservation {
      ...ReservationItemFragment
    }
    ${ReservationItemFragments.reservation}
  `,
});
