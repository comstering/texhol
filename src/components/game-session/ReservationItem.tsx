import type { Reservation } from '@/lib/graphql/types';

/**
 * 예약 아이템 컴포넌트
 * Fragment로 필요한 데이터만 정의
 */

export interface ReservationItemProps {
  reservation: Pick<Reservation, 'id' | 'time' | 'status'> & {
    player: { id: string; nickname: string };
  };
  onRegister?: (reservationId: string) => void;
  onCancel?: (reservationId: string) => void;
}

export function ReservationItem({ reservation, onRegister, onCancel }: ReservationItemProps) {
  return (
    <div className="p-3 bg-gray-800 rounded-lg">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-medium">{reservation.player.nickname}</p>
          <p className="text-sm text-gray-400">{reservation.time}</p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded ${
            reservation.status === 'WAITING'
              ? 'bg-yellow-500/20 text-yellow-500'
              : reservation.status === 'REGISTERED'
                ? 'bg-green-500/20 text-green-500'
                : 'bg-red-500/20 text-red-500'
          }`}
        >
          {reservation.status}
        </span>
      </div>

      {reservation.status === 'WAITING' && (
        <div className="flex gap-2 mt-2">
          {onRegister && (
            <button
              onClick={() => onRegister(reservation.id)}
              className="flex-1 text-xs py-1.5 bg-green-600 text-white rounded hover:bg-green-500"
            >
              등록
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(reservation.id)}
              className="flex-1 text-xs py-1.5 bg-red-600 text-white rounded hover:bg-red-500"
            >
              취소
            </button>
          )}
        </div>
      )}
    </div>
  );
}
