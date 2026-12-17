import { createAppRequest, createPeriod, DatabaseMigration, AccessDatabase, updateAppRequestData, submitAppRequest, markPeriodReviewed, createMailTemplate } from '@reqquest/api'
import { DateTime } from 'luxon'
import { periodOpenedTemplate } from './mail/periodOpened.template.js'

export const rcTestMigrations: DatabaseMigration[] = [
  {
    id: '30251001090000',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      const periodId = await createPeriod({ name: 'Period 1', code: 'Period 1', openDate: DateTime.fromFormat('20260101080000', 'yyyyMMddHHmmss') })
      await markPeriodReviewed(periodId)
    }
  },
  {
    id: '30251001090050',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      // The API only learns which periods carry non-blocking workflow from a cache that refreshes on its own clock, so a
      // period created while the server is running reads as having none and completing its review skips straight to
      // COMPLETE. This one exists at startup, for the specs that need to reach non-blocking workflow.
      const periodId = await createPeriod({ name: 'Period 2', code: 'Period 2', openDate: DateTime.fromFormat('20260101080000', 'yyyyMMddHHmmss') })
      await markPeriodReviewed(periodId)
    }
  },
  {
    id: '30251001090100',
    execute: async db => {
      // rc's own mail template, used by the period_opened_notification scheduled hook. Not test
      // data - the template is part of the application, so it is seeded in every environment.
      // createMailTemplate is ON DUPLICATE KEY UPDATE noop, so an existing (possibly edited) row is left alone.
      const { audience, variables, ...template } = periodOpenedTemplate
      await createMailTemplate({ ...template, audience: audience.join(', '), variables: JSON.stringify(variables) }, db)
    }
  },
  {
    id: '30261217000000',
    execute: async (db, installTestData) => {
      if (!installTestData) return
      // A request waiting for review, as applicant5 left it on a running stack: opted out of every program but
      // Application Management & Support, answered that program through to the end, and submitted. No reviewer has
      // touched it, so Application Management & Support sits in APPROVAL with every reviewer question open and the
      // other four programs are INELIGIBLE by opt-out. It is in Period 2 because that is the period that exists at
      // startup with non-blocking workflow (see above).
      await AccessDatabase.upsertAccessUser({
        login: 'applicant5',
        fullname: 'applicant5 Full Name',
        email: 'reqquest-next@qual.txstate.edu',
        groups: ['applicants'],
        // lastLogin has to be a DateTime: the rc demo's user index (demos/src/index.ts) calls toSeconds() on it
        otherInfo: { email: 'reqquest-next@qual.txstate.edu', indexes: { institutionalRoles: ['STUDENT'], lastLogin: DateTime.fromISO('2026-12-17T13:47:29.455-06:00') } }
      })
      const applicant = await db.getrow<{ id: number }>('SELECT id FROM accessUsers WHERE login = ?', ['applicant5'])
      const periodId = await db.getval<number>('SELECT id FROM periods WHERE code = ?', ['Period 2'])
      if (!applicant || !periodId) return
      // a database that already holds the request this was copied from must not get a second one
      if (await db.getval('SELECT id FROM app_requests WHERE userId = ? AND periodId = ?', [applicant.id, periodId])) return

      // Both uploads point at the same file by checksum. The bytes live in file storage, not in the database, so
      // the download link only works where that file has been uploaded before.
      const upload = { _type: 'APIUploadInfo', multipartIndex: 0, name: '2024-2025COMALISDATHLETICLEADERSHIP.pdf', mime: 'application/pdf', size: 395322, shasum: 'aIoK3DFIntIaj37VfvjIoCNXwtBUEkLOaPT7xDzSppw' }
      const appRequestId = await createAppRequest(periodId, applicant.id)
      await updateAppRequestData(appRequestId, {
        // the __prestage packages are kept as they were stored; they are stale by now and are fetched again the next time the prompt loads for editing
        pre_qual_prompt: {
          __prestage: { signature: 'cd6aaebd80b3cc9e7a16e35f4b8970eb383cf4d9c73850945f74ad139eda3ca5', nodes: { client: { __iat: 1797536789, __exp: 1797540389, __dv: 0, data: { lsat: 123 } } } },
          orgs: ['Debate Club'],
          availability: true,
          acknowledgeExpectations: true,
          gpa: 3.8
        },
        pre_qual_user_info_prompt: {
          __prestage: { signature: '15c9b1e68e20809ba2961b016c6235ef664df122df52ca11c3edd6263d234942', nodes: { client: { __iat: 1797536795, __exp: 1797540395, __dv: 1, data: { netid: 'applicant5', name: 'applicant5 Full Name', email: 'reqquest-next@qual.txstate.edu' } } } },
          correct: true
        },
        future_communication_opt_in_prompt: { optIn: true },
        project_management_opt_out_prompt: { optOut: true, optOutUnderstand: true },
        software_dev_opt_out_prompt: { optOut: true, optOutUnderstand: true },
        operations_infrastructure_opt_out_prompt: { optOut: true, optOutUnderstand: true },
        help_desk_opt_out_prompt: { optOut: true, optOutUnderstand: true },
        application_management_opt_out_prompt: { optOut: false, optInUnderstand: true },
        help_desk_weekend_availability_prompt: { weekendAvailable: true },
        technical_troubleshooting_prompt: { describeTechincalTroubleshooting: '18 years ago', hadOutsideHelp: false },
        support_communication_prompt: { describeSupportCommunication: 'None' },
        maintain_sys_documentation_prompt: { maintainSysDocumentation: true, documentation: upload },
        reccomendation_letter_prompt: { reccomendationLetter: upload },
        incident_response_prompt: { handledIncidents: false },
        on_call_rotation_prompt: { joinRotation: true },
        savedAtVersion: '20240101000000'
      })
      await submitAppRequest(appRequestId)
    }
  }
]
