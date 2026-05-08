import React from 'react';
import { MapPin, Users, Clock, CircleDot } from 'lucide-react';

export const LocationMarkerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <MapPin {...(props as any)} />
);

export const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Users {...(props as any)} />
);

export const ClockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <Clock {...(props as any)} />
);

export const PokerChipIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <CircleDot {...(props as any)} />
);
