export default {
    "scalars": [
        33,
        36,
        37,
        43,
        45,
        46,
        48,
        59,
        60,
        61,
        62,
        63,
        66,
        67,
        68,
        74,
        93,
        95,
        100,
        101,
        103
    ],
    "types": {
        "Access": {
            "applicantGuide": [
                48
            ],
            "createAppRequestOther": [
                48
            ],
            "createAppRequestSelf": [
                48
            ],
            "createPeriod": [
                48
            ],
            "createRole": [
                48
            ],
            "manageAnnouncements": [
                48
            ],
            "user": [
                17
            ],
            "viewAnnouncementManagement": [
                48
            ],
            "viewAppRequestList": [
                48
            ],
            "viewApplicantDashboard": [
                48
            ],
            "viewMetrics": [
                48
            ],
            "viewPeriodManagement": [
                48
            ],
            "viewReviewerInterface": [
                48
            ],
            "viewRoleManagement": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AccessControl": {
            "description": [
                103
            ],
            "name": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessControlGroup": {
            "controls": [
                1
            ],
            "description": [
                103
            ],
            "name": [
                103
            ],
            "tags": [
                15
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessGrantTag": {
            "category": [
                103
            ],
            "categoryLabel": [
                103
            ],
            "description": [
                103
            ],
            "label": [
                103
            ],
            "tag": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessRole": {
            "actions": [
                102
            ],
            "description": [
                103
            ],
            "grants": [
                6
            ],
            "groups": [
                10
            ],
            "id": [
                63
            ],
            "name": [
                103
            ],
            "scope": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleFilter": {
            "groups": [
                103
            ],
            "ids": [
                63
            ],
            "names": [
                103
            ],
            "scopes": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGrant": {
            "actions": [
                7
            ],
            "allow": [
                48
            ],
            "controlGroup": [
                2
            ],
            "controls": [
                103
            ],
            "id": [
                63
            ],
            "tags": [
                3
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGrantActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGrantCreate": {
            "allow": [
                48
            ],
            "controlGroup": [
                103
            ],
            "controls": [
                103
            ],
            "tags": [
                16
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGrantUpdate": {
            "allow": [
                48
            ],
            "controlGroup": [
                103
            ],
            "controls": [
                103
            ],
            "tags": [
                16
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGroup": {
            "dateAdded": [
                61
            ],
            "dateCreated": [
                61
            ],
            "groupName": [
                103
            ],
            "managers": [
                11
            ],
            "roleId": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleGroupManager": {
            "email": [
                103
            ],
            "fullname": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleInput": {
            "description": [
                103
            ],
            "groups": [
                103
            ],
            "name": [
                103
            ],
            "scope": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessRoleValidatedResponse": {
            "accessRole": [
                4
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AccessTag": {
            "description": [
                103
            ],
            "label": [
                103
            ],
            "value": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessTagCategory": {
            "category": [
                103
            ],
            "description": [
                103
            ],
            "label": [
                103
            ],
            "listable": [
                48
            ],
            "tags": [
                14
            ],
            "__typename": [
                103
            ]
        },
        "AccessTagInput": {
            "category": [
                103
            ],
            "tag": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessUser": {
            "email": [
                103
            ],
            "fullname": [
                103
            ],
            "groups": [
                103
            ],
            "login": [
                63
            ],
            "otherIdentifiers": [
                20
            ],
            "otherInfo": [
                68
            ],
            "roles": [
                4
            ],
            "stillValid": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AccessUserCategoryInput": {
            "category": [
                63
            ],
            "tags": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "AccessUserFilter": {
            "logins": [
                63
            ],
            "otherCategoriesByLabel": [
                18
            ],
            "otherIdentifiers": [
                103
            ],
            "otherIdentifiersByLabel": [
                21
            ],
            "roles": [
                103
            ],
            "search": [
                103
            ],
            "self": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AccessUserIdentifier": {
            "id": [
                63
            ],
            "label": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AccessUserIdentifierInput": {
            "id": [
                63
            ],
            "label": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "Announcement": {
            "body": [
                103
            ],
            "enabled": [
                48
            ],
            "end": [
                61
            ],
            "id": [
                63
            ],
            "isActive": [
                48
            ],
            "link": [
                103
            ],
            "linkText": [
                103
            ],
            "start": [
                61
            ],
            "subject": [
                103
            ],
            "type": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AnnouncementFilters": {
            "active": [
                48
            ],
            "enabled": [
                48
            ],
            "ids": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "AnnouncementUpdate": {
            "body": [
                103
            ],
            "enabled": [
                48
            ],
            "end": [
                61
            ],
            "link": [
                103
            ],
            "linkText": [
                103
            ],
            "start": [
                61
            ],
            "subject": [
                103
            ],
            "type": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AppRequest": {
            "actions": [
                26
            ],
            "applicableActions": [
                29
            ],
            "applicant": [
                17
            ],
            "applications": [
                38,
                {
                    "programKeys": [
                        103,
                        "[String!]"
                    ],
                    "statuses": [
                        47,
                        "[ApplicationStatusFilter!]"
                    ]
                }
            ],
            "awaitingCorrection": [
                48
            ],
            "closedAt": [
                61
            ],
            "correctionsLastApplicantSaveAt": [
                61
            ],
            "correctionsOutstanding": [
                58
            ],
            "correctionsRequestedAt": [
                61
            ],
            "createdAt": [
                61
            ],
            "data": [
                68,
                {
                    "schemaVersion": [
                        103
                    ]
                }
            ],
            "dataVersion": [
                67
            ],
            "id": [
                63
            ],
            "indexCategories": [
                32,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "notes": [
                75,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "otherNotes": [
                75,
                {
                    "filter": [
                        35
                    ]
                }
            ],
            "period": [
                80
            ],
            "phase": [
                36
            ],
            "prompt": [
                97,
                {
                    "promptId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reclaimOutcome": [
                95
            ],
            "returnedToApplicantAt": [
                61
            ],
            "status": [
                37
            ],
            "statusReason": [
                103
            ],
            "submittedAt": [
                61
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestActions": {
            "acceptOffer": [
                48
            ],
            "cancel": [
                48
            ],
            "close": [
                48
            ],
            "completeRequest": [
                48
            ],
            "completeReview": [
                48
            ],
            "createNote": [
                48
            ],
            "createPersistentNote": [
                48
            ],
            "reclaimFromApplicant": [
                48
            ],
            "reopen": [
                48
            ],
            "requestCorrections": [
                48
            ],
            "returnToApplicant": [
                48
            ],
            "returnToNonBlocking": [
                48
            ],
            "returnToOffer": [
                48
            ],
            "returnToReview": [
                48
            ],
            "review": [
                48
            ],
            "setCorrectionRequirement": [
                48
            ],
            "submit": [
                48
            ],
            "viewAcceptUI": [
                48
            ],
            "viewApplyUI": [
                48
            ],
            "viewCorrectionsUI": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestActivity": {
            "action": [
                103
            ],
            "appRequest": [
                25
            ],
            "createdAt": [
                61
            ],
            "data": [
                68
            ],
            "description": [
                103
            ],
            "id": [
                63
            ],
            "impersonatedBy": [
                17
            ],
            "user": [
                17
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestActivityFilters": {
            "actions": [
                103
            ],
            "appRequestIds": [
                63
            ],
            "happenedAfter": [
                61
            ],
            "happenedBefore": [
                61
            ],
            "impersonated": [
                48
            ],
            "impersonatedBy": [
                63
            ],
            "impersonatedUsers": [
                63
            ],
            "search": [
                103
            ],
            "users": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestApplicableActions": {
            "acceptOffer": [
                48
            ],
            "close": [
                48
            ],
            "completeRequest": [
                48
            ],
            "completeReview": [
                48
            ],
            "reclaimFromApplicant": [
                48
            ],
            "reopen": [
                48
            ],
            "requestCorrections": [
                48
            ],
            "returnToApplicant": [
                48
            ],
            "returnToNonBlocking": [
                48
            ],
            "returnToOffer": [
                48
            ],
            "returnToReview": [
                48
            ],
            "submit": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestApplicantCounts": {
            "firstTime": [
                67
            ],
            "returning": [
                67
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestFilter": {
            "applicationStatuses": [
                47
            ],
            "closed": [
                48
            ],
            "closedAfter": [
                61
            ],
            "closedBefore": [
                61
            ],
            "complete": [
                48
            ],
            "correctionsRequested": [
                48
            ],
            "createdAfter": [
                61
            ],
            "createdBefore": [
                61
            ],
            "ids": [
                63
            ],
            "indexes": [
                34
            ],
            "logins": [
                63
            ],
            "own": [
                48
            ],
            "periodIds": [
                63
            ],
            "programKeys": [
                63
            ],
            "rescindedStatus": [
                45
            ],
            "returnedToApplicant": [
                48
            ],
            "reviewStarted": [
                48
            ],
            "search": [
                103
            ],
            "status": [
                37
            ],
            "submittedAfter": [
                61
            ],
            "submittedBefore": [
                61
            ],
            "updatedAfter": [
                61
            ],
            "updatedBefore": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestIndexCategory": {
            "appRequestListPriority": [
                62
            ],
            "applicantDashboardPriority": [
                62
            ],
            "category": [
                103
            ],
            "categoryLabel": [
                103
            ],
            "listFiltersPriority": [
                62
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                62
            ],
            "values": [
                65
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestIndexDestination": {},
        "AppRequestIndexFilter": {
            "category": [
                103
            ],
            "tags": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestNoteFilters": {
            "appRequestIds": [
                63
            ],
            "applicants": [
                103
            ],
            "ids": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "AppRequestPhase": {},
        "AppRequestStatus": {},
        "Application": {
            "actions": [
                39
            ],
            "applicantDescription": [
                103
            ],
            "awaitingCorrection": [
                48
            ],
            "completesAfterNonBlocking": [
                48
            ],
            "eligibilityDescription": [
                103
            ],
            "hiddenIneligiblePreSubmit": [
                48
            ],
            "id": [
                63
            ],
            "ineligiblePhase": [
                66
            ],
            "navTitle": [
                103
            ],
            "nextWorkflowStage": [
                88
            ],
            "phase": [
                43
            ],
            "previousWorkflowStage": [
                88
            ],
            "programKey": [
                103
            ],
            "requirements": [
                44
            ],
            "rescindedReason": [
                103
            ],
            "rescindedStatus": [
                45
            ],
            "restoredReason": [
                103
            ],
            "shortTitle": [
                103
            ],
            "status": [
                46
            ],
            "statusReason": [
                103
            ],
            "title": [
                103
            ],
            "workflowStage": [
                88
            ],
            "workflowStages": [
                88
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationActions": {
            "advanceWorkflow": [
                48
            ],
            "completeApplication": [
                48
            ],
            "reopenApplication": [
                48
            ],
            "rescindApplication": [
                48
            ],
            "restoreApplication": [
                48
            ],
            "reverseWorkflow": [
                48
            ],
            "viewAsReviewer": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationMetric": {
            "approved": [
                62
            ],
            "closed": [
                62
            ],
            "denied": [
                62
            ],
            "entries": [
                41
            ],
            "rescinded": [
                62
            ],
            "started": [
                62
            ],
            "submitted": [
                62
            ],
            "toDecision": [
                42
            ],
            "toSubmit": [
                42
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationMetricEntry": {
            "appRequestId": [
                63
            ],
            "applicantFullname": [
                103
            ],
            "applicantId": [
                63
            ],
            "applicantLogin": [
                103
            ],
            "applicationId": [
                63
            ],
            "closedAt": [
                61
            ],
            "createdAt": [
                61
            ],
            "ineligiblePhase": [
                103
            ],
            "periodCode": [
                103
            ],
            "periodId": [
                63
            ],
            "periodName": [
                103
            ],
            "phase": [
                103
            ],
            "programKey": [
                103
            ],
            "status": [
                103
            ],
            "submittedAt": [
                61
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationMetricTiming": {
            "avg": [
                62
            ],
            "max": [
                62
            ],
            "min": [
                62
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationPhase": {},
        "ApplicationRequirement": {
            "application": [
                38
            ],
            "blame": [
                103
            ],
            "blameFields": [
                96
            ],
            "configurationData": [
                68
            ],
            "description": [
                103
            ],
            "id": [
                63
            ],
            "key": [
                103
            ],
            "navTitle": [
                103
            ],
            "prompts": [
                97,
                {
                    "filter": [
                        99
                    ]
                }
            ],
            "smartTitle": [
                103
            ],
            "status": [
                100
            ],
            "statusReason": [
                103
            ],
            "title": [
                103
            ],
            "type": [
                101
            ],
            "workflowStage": [
                88
            ],
            "__typename": [
                103
            ]
        },
        "ApplicationRescindedStatus": {},
        "ApplicationStatus": {},
        "ApplicationStatusFilter": {
            "rescindedStatus": [
                45
            ],
            "status": [
                46
            ],
            "__typename": [
                103
            ]
        },
        "Boolean": {},
        "Category": {
            "category": [
                103
            ],
            "label": [
                103
            ],
            "tags": [
                50
            ],
            "useInFilters": [
                48
            ],
            "useInList": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "CategoryTag": {
            "label": [
                103
            ],
            "tag": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "Configuration": {
            "actions": [
                52
            ],
            "data": [
                68
            ],
            "fetchedData": [
                68
            ],
            "key": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "ConfigurationAccess": {
            "update": [
                48
            ],
            "view": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ConfigurationFilters": {
            "ids": [
                63
            ],
            "keys": [
                103
            ],
            "periodCodes": [
                103
            ],
            "periodIds": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionCaused": {
            "applicantNotifiedAt": [
                61
            ],
            "holdsApplication": [
                48
            ],
            "otherProgramsHeld": [
                103
            ],
            "promptKey": [
                103
            ],
            "reason": [
                103
            ],
            "requirement": [
                59
            ],
            "requiresReturn": [
                48
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionImpact": {
            "confirmPrompts": [
                57
            ],
            "disqualifiedPrograms": [
                56
            ],
            "needsReturnPrompts": [
                57
            ],
            "newPrompts": [
                57
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionImpactProgram": {
            "programKey": [
                103
            ],
            "reason": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionImpactPrompt": {
            "promptKey": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionOutstanding": {
            "programsHeld": [
                103
            ],
            "promptKey": [
                103
            ],
            "reason": [
                103
            ],
            "state": [
                60
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "CorrectionRequirement": {},
        "CorrectionState": {},
        "DateTime": {},
        "Float": {},
        "ID": {},
        "IndexCategory": {
            "appRequestListPriority": [
                62
            ],
            "applicantDashboardPriority": [
                62
            ],
            "category": [
                103
            ],
            "categoryLabel": [
                103
            ],
            "listFiltersPriority": [
                62
            ],
            "listable": [
                48
            ],
            "reviewerDashboardPriority": [
                62
            ],
            "values": [
                65,
                {
                    "inUse": [
                        48
                    ],
                    "search": [
                        103
                    ]
                }
            ],
            "__typename": [
                103
            ]
        },
        "IndexValue": {
            "label": [
                103
            ],
            "value": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "IneligiblePhases": {},
        "Int": {},
        "JsonData": {},
        "MetricAccessUserFilters": {
            "fullnames": [
                103
            ],
            "ids": [
                63
            ],
            "logins": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "MetricApplicationFilters": {
            "applicants": [
                69
            ],
            "applicationIds": [
                63
            ],
            "closedAfterDateTime": [
                61
            ],
            "closedBeforeDateTime": [
                61
            ],
            "periods": [
                71
            ],
            "startedAfterDateTime": [
                61
            ],
            "startedBeforeDateTime": [
                61
            ],
            "submittedAfterDateTime": [
                61
            ],
            "submittedBeforeDateTime": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "MetricPeriodFilters": {
            "codes": [
                103
            ],
            "ids": [
                63
            ],
            "names": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "Mutation": {
            "acceptOffer": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "addNote": [
                107,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "content": [
                        103,
                        "String!"
                    ],
                    "persistent": [
                        48
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "advanceWorkflow": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "cancelAppRequest": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "dataVersion": [
                        67
                    ]
                }
            ],
            "closeAppRequest": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeApplication": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeRequest": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "completeReview": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "createAnnouncement": [
                104,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createAppRequest": [
                105,
                {
                    "login": [
                        103,
                        "String!"
                    ],
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "createPeriod": [
                108,
                {
                    "copyPeriodId": [
                        103
                    ],
                    "period": [
                        87,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "deleteAnnouncement": [
                109,
                {
                    "announcementId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "deleteNote": [
                48,
                {
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "deletePeriod": [
                109,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "markPeriodReviewed": [
                108,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "reclaimFromApplicant": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "discardChanges": [
                        48
                    ]
                }
            ],
            "reopenAppRequest": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reopenApplication": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "requestCorrections": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "rescind": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ],
                    "reason": [
                        103,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "restore": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ],
                    "reason": [
                        103,
                        "String!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "returnToApplicant": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToNonBlocking": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToOffer": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "returnToReview": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "reverseWorkflow": [
                105,
                {
                    "applicationId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "roleAddGrant": [
                13,
                {
                    "grant": [
                        8,
                        "AccessRoleGrantCreate!"
                    ],
                    "roleId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleCreate": [
                13,
                {
                    "copyRoleId": [
                        63
                    ],
                    "role": [
                        12,
                        "AccessRoleInput!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleDelete": [
                109,
                {
                    "roleId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "roleDeleteGrant": [
                13,
                {
                    "grantId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "roleUpdate": [
                13,
                {
                    "role": [
                        12,
                        "AccessRoleInput!"
                    ],
                    "roleId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "roleUpdateGrant": [
                13,
                {
                    "grant": [
                        9,
                        "AccessRoleGrantUpdate!"
                    ],
                    "grantId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "setCorrectionRequirement": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ],
                    "promptKey": [
                        103,
                        "String!"
                    ],
                    "requirement": [
                        59,
                        "CorrectionRequirement!"
                    ]
                }
            ],
            "submitAppRequest": [
                105,
                {
                    "appRequestId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "togglePersistence": [
                107,
                {
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "updateAnnouncement": [
                104,
                {
                    "announcement": [
                        24,
                        "AnnouncementUpdate!"
                    ],
                    "announcementId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateConfiguration": [
                106,
                {
                    "data": [
                        68,
                        "JsonData!"
                    ],
                    "key": [
                        103,
                        "String!"
                    ],
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updateNote": [
                107,
                {
                    "content": [
                        103,
                        "String!"
                    ],
                    "noteId": [
                        63,
                        "ID!"
                    ]
                }
            ],
            "updatePeriod": [
                108,
                {
                    "periodId": [
                        63,
                        "ID!"
                    ],
                    "update": [
                        87,
                        "PeriodUpdate!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "updatePeriodRequirement": [
                109,
                {
                    "disabled": [
                        48,
                        "Boolean!"
                    ],
                    "periodId": [
                        103,
                        "String!"
                    ],
                    "requirementKey": [
                        103,
                        "String!"
                    ]
                }
            ],
            "updatePrompt": [
                105,
                {
                    "data": [
                        68,
                        "JsonData!"
                    ],
                    "dataVersion": [
                        67
                    ],
                    "overrideInvalidated": [
                        48
                    ],
                    "promptId": [
                        63,
                        "ID!"
                    ],
                    "validateOnly": [
                        48
                    ]
                }
            ],
            "__typename": [
                103
            ]
        },
        "MutationMessage": {
            "arg": [
                103
            ],
            "message": [
                103
            ],
            "type": [
                74
            ],
            "__typename": [
                103
            ]
        },
        "MutationMessageType": {},
        "Note": {
            "actions": [
                76
            ],
            "appRequest": [
                25
            ],
            "author": [
                17
            ],
            "content": [
                103
            ],
            "createdAt": [
                61
            ],
            "id": [
                63
            ],
            "persistent": [
                48
            ],
            "updatedAt": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "NoteActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "updatePersistent": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "Pagination": {
            "page": [
                67
            ],
            "perPage": [
                67
            ],
            "__typename": [
                103
            ]
        },
        "PaginationInfoWithTotalItems": {
            "categories": [
                49
            ],
            "currentPage": [
                62
            ],
            "hasNextPage": [
                48
            ],
            "perPage": [
                62
            ],
            "totalItems": [
                62
            ],
            "__typename": [
                103
            ]
        },
        "PaginationResponse": {
            "accessUsers": [
                78
            ],
            "appRequests": [
                78
            ],
            "appRequestsActivity": [
                78
            ],
            "__typename": [
                103
            ]
        },
        "Period": {
            "actions": [
                81
            ],
            "archiveDate": [
                61
            ],
            "closeDate": [
                61
            ],
            "code": [
                103
            ],
            "configurations": [
                51,
                {
                    "filter": [
                        53
                    ]
                }
            ],
            "id": [
                63
            ],
            "name": [
                103
            ],
            "openDate": [
                61
            ],
            "programs": [
                83
            ],
            "prompts": [
                86
            ],
            "requirements": [
                85
            ],
            "reviewed": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "PeriodActions": {
            "createAppRequest": [
                48
            ],
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "PeriodFilters": {
            "archiveAfter": [
                61
            ],
            "archiveBefore": [
                61
            ],
            "closesAfter": [
                61
            ],
            "closesBefore": [
                61
            ],
            "codes": [
                103
            ],
            "ids": [
                63
            ],
            "names": [
                103
            ],
            "openNow": [
                48
            ],
            "opensAfter": [
                61
            ],
            "opensBefore": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "PeriodProgram": {
            "actions": [
                84
            ],
            "applicantDescription": [
                103
            ],
            "configuration": [
                51
            ],
            "eligibilityDescription": [
                103
            ],
            "enabled": [
                48
            ],
            "key": [
                63
            ],
            "navTitle": [
                103
            ],
            "period": [
                80
            ],
            "requirements": [
                85
            ],
            "shortTitle": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "PeriodProgramActions": {
            "configure": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "PeriodProgramRequirement": {
            "configuration": [
                51
            ],
            "description": [
                103
            ],
            "enabled": [
                48
            ],
            "key": [
                103
            ],
            "navTitle": [
                103
            ],
            "prompts": [
                86
            ],
            "title": [
                103
            ],
            "type": [
                101
            ],
            "__typename": [
                103
            ]
        },
        "PeriodPrompt": {
            "configuration": [
                51
            ],
            "description": [
                103
            ],
            "key": [
                103
            ],
            "navTitle": [
                103
            ],
            "periodId": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "PeriodUpdate": {
            "archiveDate": [
                61
            ],
            "closeDate": [
                61
            ],
            "code": [
                103
            ],
            "name": [
                103
            ],
            "openDate": [
                61
            ],
            "__typename": [
                103
            ]
        },
        "PeriodWorkflowStage": {
            "blocking": [
                48
            ],
            "key": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "Program": {
            "applicantDescription": [
                103
            ],
            "eligibilityDescription": [
                103
            ],
            "key": [
                63
            ],
            "navTitle": [
                103
            ],
            "shortTitle": [
                103
            ],
            "title": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "ProgramFilters": {
            "keys": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "PromptFieldReason": {
            "fields": [
                103
            ],
            "message": [
                103
            ],
            "status": [
                100
            ],
            "__typename": [
                103
            ]
        },
        "PromptStatusReason": {
            "blamed": [
                48
            ],
            "fieldReasons": [
                91
            ],
            "programName": [
                103
            ],
            "status": [
                100
            ],
            "statusReason": [
                103
            ],
            "__typename": [
                103
            ]
        },
        "PromptVisibility": {},
        "Query": {
            "access": [
                0
            ],
            "accessUsers": [
                17,
                {
                    "filter": [
                        19
                    ],
                    "paged": [
                        77
                    ]
                }
            ],
            "announcements": [
                22,
                {
                    "filter": [
                        23
                    ]
                }
            ],
            "appRequestActivity": [
                27,
                {
                    "filters": [
                        28
                    ],
                    "id": [
                        103,
                        "String!"
                    ],
                    "paged": [
                        77
                    ]
                }
            ],
            "appRequestActivityActions": [
                103,
                {
                    "id": [
                        103,
                        "String!"
                    ]
                }
            ],
            "appRequestActivityUsers": [
                17,
                {
                    "id": [
                        103,
                        "String!"
                    ]
                }
            ],
            "appRequestIndexes": [
                64,
                {
                    "categories": [
                        103,
                        "[String!]"
                    ],
                    "for": [
                        33
                    ]
                }
            ],
            "appRequests": [
                25,
                {
                    "filter": [
                        31
                    ],
                    "paged": [
                        77
                    ]
                }
            ],
            "applicationMetrics": [
                40,
                {
                    "filter": [
                        70
                    ]
                }
            ],
            "controlGroups": [
                2
            ],
            "countAppRequestApplicants": [
                30,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "countAppRequests": [
                67,
                {
                    "filter": [
                        31
                    ]
                }
            ],
            "pageInfo": [
                79
            ],
            "periods": [
                80,
                {
                    "filter": [
                        82
                    ]
                }
            ],
            "programs": [
                89,
                {
                    "filter": [
                        90
                    ]
                }
            ],
            "roles": [
                4,
                {
                    "filter": [
                        5
                    ]
                }
            ],
            "scopes": [
                103
            ],
            "userIndexes": [
                64,
                {
                    "for": [
                        33
                    ]
                }
            ],
            "__typename": [
                103
            ]
        },
        "ReclaimOutcome": {},
        "RequirementBlame": {
            "fields": [
                103
            ],
            "message": [
                103
            ],
            "promptKey": [
                103
            ],
            "status": [
                100
            ],
            "__typename": [
                103
            ]
        },
        "RequirementPrompt": {
            "actions": [
                98
            ],
            "answered": [
                48
            ],
            "awaitingCorrection": [
                48
            ],
            "configurationData": [
                68
            ],
            "correctionRequirement": [
                59
            ],
            "correctionsCaused": [
                54
            ],
            "data": [
                68,
                {
                    "schemaVersion": [
                        103
                    ]
                }
            ],
            "description": [
                103
            ],
            "fetchedData": [
                68,
                {
                    "schemaVersion": [
                        103
                    ]
                }
            ],
            "gatheredConfigData": [
                68
            ],
            "hasSavedData": [
                48
            ],
            "id": [
                63
            ],
            "invalidated": [
                48
            ],
            "invalidatedByPromptKey": [
                103
            ],
            "invalidatedReason": [
                103
            ],
            "key": [
                103
            ],
            "moot": [
                48
            ],
            "navTitle": [
                103
            ],
            "noDisplay": [
                48
            ],
            "optOut": [
                48
            ],
            "preloadData": [
                68,
                {
                    "schemaVersion": [
                        103
                    ]
                }
            ],
            "prestageData": [
                68,
                {
                    "schemaVersion": [
                        103
                    ]
                }
            ],
            "requirement": [
                44
            ],
            "title": [
                103
            ],
            "visibility": [
                93
            ],
            "__typename": [
                103
            ]
        },
        "RequirementPromptActions": {
            "confirmOnly": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "RequirementPromptFilter": {
            "answered": [
                48
            ],
            "appRequestIds": [
                63
            ],
            "applicationIds": [
                63
            ],
            "ids": [
                63
            ],
            "promptKeys": [
                103
            ],
            "reachable": [
                48
            ],
            "requirementIds": [
                63
            ],
            "__typename": [
                103
            ]
        },
        "RequirementStatus": {},
        "RequirementType": {},
        "RoleActions": {
            "delete": [
                48
            ],
            "update": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "String": {},
        "ValidatedAnnouncementResponse": {
            "announcement": [
                22
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ValidatedAppRequestResponse": {
            "appRequest": [
                25
            ],
            "applicantNotified": [
                48
            ],
            "correctionImpact": [
                55
            ],
            "messages": [
                73
            ],
            "reclaimOutcome": [
                95
            ],
            "statusReasons": [
                92
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ValidatedConfigurationResponse": {
            "configuration": [
                51
            ],
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ValidatedNoteResponse": {
            "messages": [
                73
            ],
            "note": [
                75
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ValidatedPeriodResponse": {
            "messages": [
                73
            ],
            "period": [
                80
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        },
        "ValidatedResponse": {
            "messages": [
                73
            ],
            "success": [
                48
            ],
            "__typename": [
                103
            ]
        }
    }
}