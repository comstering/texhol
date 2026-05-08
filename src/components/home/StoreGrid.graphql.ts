import { gql } from '@apollo/client';
import { defineFragments } from '@/lib/graphql/fragments';

export const StoreGridFragments = defineFragments({
  store: gql`
    fragment StoreGridFragment on Store {
      id
      name
      location
      imageUrl
    }
  `,
});
