import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t, languageNames } from '@/i18n/translations';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { GoogleImportDialog } from './GoogleImportDialog';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: Props) {
  const { state, dispatch } = useApp();
  const { language } = state;
  const [googleImportOpen, setGoogleImportOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>{t(language, 'settings')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <p className="type-body-sm mb-2">
              {t(language, 'language')}
            </p>
            <Select value={language} onValueChange={val => dispatch({ type: 'SET_LANGUAGE', payload: val })}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(languageNames).map(([code, name]) => (
                  <SelectItem key={code} value={code}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => {
              onOpenChange(false);
              setGoogleImportOpen(true);
            }}
          >
            <Download className="h-4 w-4" />
            {t(language, 'importFromGoogle')}
          </Button>
        </div>
      </DialogContent>
      <GoogleImportDialog open={googleImportOpen} onOpenChange={setGoogleImportOpen} />
    </Dialog>
  );
}
