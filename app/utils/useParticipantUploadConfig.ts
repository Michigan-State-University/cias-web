import { useEffect, useState } from 'react';

import { ParticipantUploadConfig } from 'models/ParticipantUpload';

import { fetchParticipantUploadConfig } from 'utils/participantUploads';

export type ParticipantUploadConfigState = {
  config: Nullable<ParticipantUploadConfig>;
  failed: boolean;
};

export const useParticipantUploadConfig = (): ParticipantUploadConfigState => {
  const [config, setConfig] = useState<Nullable<ParticipantUploadConfig>>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchParticipantUploadConfig()
      .then((loaded) => {
        if (!cancelled) setConfig(loaded);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { config, failed };
};
