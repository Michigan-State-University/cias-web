import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import { DEFAULT_LOCALE } from 'i18n';
import { InterventionInvitation } from 'models/Intervention';

import { ExportEmailsButton, Props } from '../ExportEmailsButton';

const mockDownload = jest.fn();

jest.mock('utils/fileDownloader', () => ({
  __esModule: true,
  FileDownloaderFactory: {
    stringFileDownloader: () => ({ download: mockDownload }),
  },
}));

const makeInvitation = (
  overrides: Partial<InterventionInvitation> = {},
): InterventionInvitation =>
  ({
    id: 'invitation-1',
    email: 'first@example.com',
    targetId: 'session-1',
    healthClinicId: null,
    ...overrides,
  }) as unknown as InterventionInvitation;

const defaultProps: Props = {
  invitations: [makeInvitation()],
  isModularIntervention: false,
  normalizedSessions: {
    'session-1': { id: 'session-1', name: 'Session One' },
  } as unknown as Props['normalizedSessions'],
  normalizedHealthClinicsInfos: {
    'clinic-1': {
      healthClinicName: 'Clinic One',
      healthSystemName: 'System One',
      deleted: false,
    },
    'clinic-2': {
      healthClinicName: 'Clinic, "Two"',
      healthSystemName: 'System One',
      deleted: false,
    },
  },
  interventionName: 'My Intervention',
};

const renderComponent = (props: Partial<Props> = {}) =>
  render(
    <IntlProvider locale={DEFAULT_LOCALE}>
      <ExportEmailsButton {...defaultProps} {...props} />
    </IntlProvider>,
  );

const exportAndGetContent = async (props: Partial<Props> = {}) => {
  renderComponent(props);
  await userEvent.click(screen.getByText('Export e-mails'));
  return mockDownload.mock.calls[0][0] as string;
};

describe('ExportEmailsButton', () => {
  it('emits a header row and one row per invitation for email-only data', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({ email: 'first@example.com' }),
        makeInvitation({ id: 'invitation-2', email: 'second@example.com' }),
      ],
    });

    expect(content).toBe('email\r\nfirst@example.com\r\nsecond@example.com');
  });

  it('emits the clinic columns when the first row has a clinic', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({
          email: 'first@example.com',
          healthClinicId: 'clinic-1',
        }),
      ],
    });

    expect(content).toBe(
      'email,healthClinicId,healthClinicName\r\nfirst@example.com,clinic-1,Clinic One',
    );
  });

  it('quotes values containing a comma and doubles embedded quotes', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({
          email: 'first@example.com',
          healthClinicId: 'clinic-2',
        }),
      ],
    });

    expect(content).toBe(
      'email,healthClinicId,healthClinicName\r\nfirst@example.com,clinic-2,"Clinic, ""Two"""',
    );
  });

  it('separates rows with CRLF and has no trailing newline', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({ email: 'a@example.com' }),
        makeInvitation({ id: 'invitation-2', email: 'b@example.com' }),
      ],
    });

    expect(content.split('\r\n')).toEqual([
      'email',
      'a@example.com',
      'b@example.com',
    ]);
    expect(content).not.toMatch(/\n$/);
    expect(content.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  it('starts with the first header name, so no byte order mark is prepended', async () => {
    const content = await exportAndGetContent();

    expect(content.startsWith('email')).toBe(true);
  });

  it('drops the clinic columns when the first row has no clinic', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({ email: 'a' }),
        makeInvitation({
          id: 'invitation-2',
          email: 'b',
          healthClinicId: 'clinic-1',
        }),
      ],
    });

    expect(content).toBe('email\r\na\r\nb');
  });

  it('leaves clinic cells empty for rows without a clinic when the first row has one', async () => {
    const content = await exportAndGetContent({
      invitations: [
        makeInvitation({ email: 'b', healthClinicId: 'clinic-1' }),
        makeInvitation({ id: 'invitation-2', email: 'a' }),
      ],
    });

    expect(content).toBe(
      'email,healthClinicId,healthClinicName\r\nb,clinic-1,Clinic One\r\na,,',
    );
  });

  it('hands the csv to the downloader with the session based file name and text/csv type', async () => {
    await exportAndGetContent();

    expect(mockDownload).toHaveBeenCalledTimes(1);
    expect(mockDownload).toHaveBeenCalledWith(
      'email\r\nfirst@example.com',
      'participants_emails_Session One_invite.csv',
      'text/csv',
    );
  });

  it('uses the intervention name in the file name for a modular intervention', async () => {
    renderComponent({ isModularIntervention: true });
    await userEvent.click(screen.getByText('Export e-mails'));

    expect(mockDownload.mock.calls[0][1]).toBe(
      'participants_emails_My Intervention_invite.csv',
    );
  });
});
