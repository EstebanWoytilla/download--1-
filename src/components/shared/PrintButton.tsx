'use client';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { useEffect, useState } from 'react';

export function PrintButton(props: ButtonProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (!isClient) {
    return null; // Or a placeholder button
  }

  return (
    <Button onClick={handlePrint} {...props}>
      <Printer className="mr-2 h-4 w-4" />
      Print / Save PDF
    </Button>
  );
}
