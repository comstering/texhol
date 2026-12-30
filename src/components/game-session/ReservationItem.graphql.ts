import { gql } from '@apollo/client';
import { defineFragments } from '@/lib/graphql/fragments';

/**
 * ReservationItem 컴포넌트의 데이터 요구사항
 */

export const ReservationItemFragments = defineFragments({
  reservation: gql`
    fragment ReservationItemFragment on Reservation {
      id
      time
      status
      player {
        id
        nickname
      }
    }
  `,
});
