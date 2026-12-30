import { ReservationItem } from './ReservationItem';
import type { Reservation } from '@/lib/graphql/types';

/**
 * 예약 목록 컴포넌트
 * 자식(ReservationItem)의 Fragment를 포함하는 Fragment 정의
 */

export interface ReservationListProps {
  reservations: Array<
    Pick<Reservation, 'id' | 'time' | 'status'> & {
      player: { id: string; nickname: string };
    }
  >;
  onRegister?: (reservationId: string) => void;
  onCancel?: (reservationId: string) => void;
  onAddReservation?: () => void;
  isBusy?: boolean;
}

export function ReservationList({
  reservations,
  onRegister,
  onCancel,
  onAddReservation,
  isBusy = false,
}: ReservationListProps) {
  return (
    <div className="card p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">예약 목록 ({reservations.length})</h3>
        {onAddReservation && (
          <button
            onClick={onAddReservation}
            disabled={isBusy}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-500"
          >
            예약 추가
          </button>
        )}
      </div>

      <div className="space-y-2">
        {reservations.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">예약이 없습니다</p>
        ) : (
          reservations.map((reservation) => (
            <ReservationItem
              key={reservation.id}
              reservation={reservation}
              onRegister={isBusy ? undefined : onRegister}
              onCancel={isBusy ? undefined : onCancel}
            />
          ))
        )}
      </div>
    </div>
  );
}
