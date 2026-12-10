import {
  AlertOctagon,
  Clock,
  CloudLightning,
  DoorOpen,
  FileText,
  Flame,
  ShieldCheck,
  Users,
  ZapOff,
} from 'lucide-react';
import { TemplateIconName } from '../types';

interface TemplateIconProps {
  name: TemplateIconName;
  className?: string;
}

export function TemplateIcon({ name, className = 'w-5 h-5' }: TemplateIconProps) {
  switch (name) {
    case 'flame':
      return <Flame className={className} />;
    case 'alert-octagon':
      return <AlertOctagon className={className} />;
    case 'door-open':
      return <DoorOpen className={className} />;
    case 'shield-check':
      return <ShieldCheck className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'file-text':
      return <FileText className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'zap-off':
      return <ZapOff className={className} />;
    case 'cloud-lightning':
      return <CloudLightning className={className} />;
    default:
      return <FileText className={className} />;
  }
}
