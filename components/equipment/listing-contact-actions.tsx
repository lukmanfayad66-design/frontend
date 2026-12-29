import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTelephoneHref, getWhatsAppHref } from '@/lib/contact-links';

type ListingContactActionsProps = {
  phone: string;
  whatsappNumber: string | null;
  equipmentName: string;
  className?: string;
};

export function ListingContactActions({
  phone,
  whatsappNumber,
  equipmentName,
  className,
}: ListingContactActionsProps) {
  return (
    <div className={`grid grid-cols-1 gap-2 ${className ?? ''}`}>
      <Button asChild variant="outline" className="w-full">
        <a href={getTelephoneHref(phone)}>
          <Phone className="mr-2 h-4 w-4" /> Call
        </a>
      </Button>
      {whatsappNumber && (
        <Button asChild className="w-full">
          <a
            href={getWhatsAppHref(whatsappNumber, equipmentName)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="mr-2 h-4 w-4" /> Contact on WhatsApp
          </a>
        </Button>
      )}
    </div>
  );
}
