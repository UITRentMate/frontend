export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/users/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  USERS: {
    ME: '/users/me',
    AVATAR: '/users/me/avatar',
    CHANGE_PASSWORD: '/users/me/password',
  },
  LANDLORD_VERIFICATIONS: {
    SUBMIT: '/landlord-verifications',
    ME: '/landlord-verifications/me',
    ADMIN_LIST: '/admin/landlord-verifications',
    ADMIN_DETAIL: (applicationId: string) =>
      `/admin/landlord-verifications/${encodeURIComponent(applicationId)}`,
    ADMIN_APPROVE: (applicationId: string) =>
      `/admin/landlord-verifications/${encodeURIComponent(applicationId)}/approve`,
    ADMIN_REJECT: (applicationId: string) =>
      `/admin/landlord-verifications/${encodeURIComponent(applicationId)}/reject`,
  },
  AMENITIES: {
    LIST: '/amenities',
  },
  ROOM_DISCOVERY: {
    SEARCH: '/rooms/search',
    DETAIL: (roomId: string) => `/rooms/${encodeURIComponent(roomId)}`,
  },
  LANDLORD_PROPERTIES: {
    LIST: '/landlord/properties',
    CREATE: '/landlord/properties',
    DETAIL: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}`,
    UPDATE: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}`,
    ARCHIVE: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}/archive`,
    UNARCHIVE: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}/unarchive`,
    PUBLIC_DETAIL: (propertyId: string) =>
      `/properties/${encodeURIComponent(propertyId)}`,
  },
  LANDLORD_ROOMS: {
    LIST_BY_PROPERTY: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}/rooms`,
    CREATE: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}/rooms`,
    DETAIL: (roomId: string) => `/landlord/rooms/${encodeURIComponent(roomId)}`,
    UPDATE: (roomId: string) => `/landlord/rooms/${encodeURIComponent(roomId)}`,
    OPERATIONAL_STATUS: (roomId: string) =>
      `/landlord/rooms/${encodeURIComponent(roomId)}/operational-status`,
    VISIBILITY: (roomId: string) =>
      `/landlord/rooms/${encodeURIComponent(roomId)}/visibility`,
  },
  MEDIA_UPLOADS: {
    PROPERTY_COVER_IMAGE: (propertyId: string) =>
      `/landlord/properties/${encodeURIComponent(propertyId)}/cover-image`,
    ROOM_IMAGES: (roomId: string) =>
      `/landlord/rooms/${encodeURIComponent(roomId)}/images`,
    DELETE_ROOM_IMAGE: (roomId: string, imageId: string) =>
      `/landlord/rooms/${encodeURIComponent(roomId)}/images/${encodeURIComponent(imageId)}`,
  },
  ROOMS: {
    LIST: '/rooms',
    DETAIL: (id: string) => `/rooms/${id}`,
  },
  RENTAL: {
    ROOM_INFO: (id: string) => `/rooms/${id}/rental-info`,
    TENANT_PROFILE: '/user/profile/tenant',
    REQUESTS: '/rental-requests',
  },
  TOUR: {
    ROOM_SNAPSHOT: (roomId: string) => `/rooms/${roomId}/tour-snapshot`,
    ROOM_SLOTS: (roomId: string) => `/rooms/${roomId}/tour-slots`,
    BOOKINGS: '/tour-bookings',
  },
  // Proposed FE-06 endpoints. Confirm these contracts when integrating the backend.
  PROPERTIES: {
    OVERVIEW: '/properties/management',
    CREATE: '/properties',
    UPDATE_SETTINGS: (propertyId: string) => `/properties/${encodeURIComponent(propertyId)}/settings`,
    CREATE_ROOM: (propertyId: string) => `/properties/${encodeURIComponent(propertyId)}/rooms`,
    UPDATE_ROOM_PRICING: (propertyId: string, roomId: string) =>
      `/properties/${encodeURIComponent(propertyId)}/rooms/${encodeURIComponent(roomId)}/pricing`,
  },
  BOOKING_CONFIRMATION: {
    DETAIL: (roomId: string) => `/rooms/${roomId}/booking-confirmation`,
    CONFIRM: '/booking-confirmations',
  },
  BOOKING_DETAIL: {
    DETAIL: (roomId: string) => `/rooms/${roomId}/booking-detail`,
    INITIATE_PAYMENT: '/booking-deposits/initiate',
  },
  DEPOSIT_PAYMENT: {
    SUMMARY: (roomId: string) => `/rooms/${roomId}/deposit-payment`,
    TRANSACTIONS: '/deposit-transactions',
  },
  CONTRACT_DETAIL: {
    DETAIL: (contractId: string) => `/contracts/${contractId}`,
  },
  CONTRACTS: {
    LIST: '/contracts',
    DETAIL: (contractId: string) => `/contracts/${contractId}`,
  },
  INVOICES: {
    LIST: '/invoices',
    DETAIL: (invoiceId: string) => `/invoices/${encodeURIComponent(invoiceId)}`,
    PAYMENT_PROOFS: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}/payment-proofs`,
  },
  CONTRACT_CONFIRMATION: {
    DETAIL: (contractId: string) => `/contracts/${contractId}`,
    ACCEPT: (contractId: string) => `/contracts/${contractId}/accept`,
    REQUEST_REVISION: (contractId: string) => `/contracts/${contractId}/request-revision`,
  },
  CONTRACT_RENEWAL: {
    DETAIL: (contractId: string) => `/contracts/${contractId}`,
    RENEWALS: (contractId: string) => `/contracts/${contractId}/renewals`,
    CANCEL: (contractId: string, renewalId: string) =>
      `/contracts/${contractId}/renewals/${renewalId}/cancel`,
  },
  CONTRACT_TERMINATION: {
    DETAIL: (contractId: string) => `/contracts/${contractId}`,
    NOTICES: (contractId: string) => `/contracts/${contractId}/termination-notices`,
  },
  CO_RESIDENTS: {
    LIST_BY_CONTRACT: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/co-residents`,
    DETAIL_BY_CONTRACT: (contractId: string, residentId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/co-residents/${encodeURIComponent(residentId)}`,
  },
  INCIDENTS: {
    LIST: '/incidents',
    CREATE: '/repair-tickets',
    DETAIL: (id: string) => `/repair-tickets/${encodeURIComponent(id)}`,
    CONFIRM: (id: string) => `/repair-tickets/${encodeURIComponent(id)}/confirm-completion`,
    REJECT: (id: string) => `/repair-tickets/${encodeURIComponent(id)}/reject-completion`,
  },
  COMPLAINTS: {
    LIST: '/complaints',
    DETAIL: (complaintId: string) => `/complaints/${encodeURIComponent(complaintId)}`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    READ: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
    READ_ALL: '/notifications/read-all',
  },
  MESSAGES: {
    LIST: '/messages',
    DETAIL: (id: string) => `/messages/${encodeURIComponent(id)}`,
    SEND: (id: string) => `/messages/${encodeURIComponent(id)}/messages`,
  },
  ROOMMATES: {
    LIST: '/roommates',
    MY_PROFILE: '/roommates/me',
    CONNECT: (candidateId: string) =>
      `/roommates/${encodeURIComponent(candidateId)}/connections`,
  },
  LANDLORD_DASHBOARD: {
    OVERVIEW: '/landlord/dashboard',
  },
  LANDLORD_APPOINTMENTS: {
    OVERVIEW: '/landlord/appointments-overview',
    APPROVE_REQUEST: (requestId: string) =>
      `/landlord/rental-requests/${encodeURIComponent(requestId)}/approve`,
    REJECT_REQUEST: (requestId: string) =>
      `/landlord/rental-requests/${encodeURIComponent(requestId)}/reject`,
    SEND_DEPOSIT_REMINDER: (holdId: string) =>
      `/landlord/deposit-holds/${encodeURIComponent(holdId)}/remind`,
    CONFIRM_DEPOSIT_PAYMENT: (holdId: string) =>
      `/landlord/deposit-holds/${encodeURIComponent(holdId)}/confirm-payment`,
    CANCEL_DEPOSIT_HOLD: (holdId: string) =>
      `/landlord/deposit-holds/${encodeURIComponent(holdId)}/cancel`,
    ACTIVATE_CONTRACT: (holdId: string) =>
      `/landlord/deposit-holds/${encodeURIComponent(holdId)}/activate-contract`,
    CREATE_APPOINTMENT: '/landlord/appointments',
    CONFIRM_APPOINTMENT: (appointmentId: string) =>
      `/landlord/appointments/${encodeURIComponent(appointmentId)}/confirm`,
    RESCHEDULE_APPOINTMENT: (appointmentId: string) =>
      `/landlord/appointments/${encodeURIComponent(appointmentId)}/reschedule`,
    COMPLETE_APPOINTMENT: (appointmentId: string) =>
      `/landlord/appointments/${encodeURIComponent(appointmentId)}/complete`,
    CANCEL_APPOINTMENT: (appointmentId: string) =>
      `/landlord/appointments/${encodeURIComponent(appointmentId)}/cancel`,
  },
  DISCOVERY: {
    FEATURED_ROOMS: '/discovery/featured-rooms',
    AVAILABLE_ROOMS: '/discovery/rooms',
    ROOM_DETAIL: (id: string) => `/discovery/rooms/${encodeURIComponent(id)}`,
    BUILDINGS: '/discovery/buildings',
  },
  LANDLORD_CONTRACTS: {
    OVERVIEW: '/landlord/contracts-overview',
    CREATE: '/landlord/contracts',
    SAVE_DRAFT: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/draft`,
    SIGN_AND_SEND: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/sign`,
    SAVE_RENEWAL_DRAFT: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/renew-draft`,
    SUBMIT_RENEWAL: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/renew`,
    SAVE_HANDOVER_DRAFT: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/handover-draft`,
    COMPLETE_HANDOVER: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/handover`,
    SAVE_SETTLEMENT_DRAFT: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/settle-deposit-draft`,
    COMPLETE_SETTLEMENT: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/settle-deposit`,
    UNILATERAL_TERMINATE: (contractId: string) =>
      `/landlord/contracts/${encodeURIComponent(contractId)}/unilateral-terminate`,
  },
  LANDLORD_RESIDENTS: {
    OVERVIEW: '/landlord/residents-overview',
    ADD_RESIDENT: '/landlord/residents',
    REMOVE_RESIDENT: (residentId: string) =>
      `/landlord/residents/${encodeURIComponent(residentId)}/remove`,
    REMIND_CCCD: (residentId: string) =>
      `/landlord/residents/${encodeURIComponent(residentId)}/remind-cccd`,
    MARK_REGISTERED: (residentId: string) =>
      `/landlord/residents/${encodeURIComponent(residentId)}/mark-registered`,
  },
  LANDLORD_UTILITIES_INVOICES: {
    OVERVIEW: '/landlord/utilities-invoices-overview',
    SAVE_METERS_DRAFT: '/landlord/utilities/meters-draft',
    FINALIZE_METERS: '/landlord/utilities/finalize-meters',
    ADD_SURCHARGE: '/landlord/utilities/surcharges',
    ISSUE_BATCH: '/landlord/invoices/issue-batch',
    APPROVE_PAYMENT: (invoiceId: string) =>
      `/landlord/invoices/${encodeURIComponent(invoiceId)}/approve`,
    BATCH_APPROVE: '/landlord/invoices/batch-approve',
    REJECT_TRANSFER: (invoiceId: string) =>
      `/landlord/invoices/${encodeURIComponent(invoiceId)}/reject`,
    RECORD_PARTIAL: (invoiceId: string) =>
      `/landlord/invoices/${encodeURIComponent(invoiceId)}/partial`,
    SEND_REMINDER: (invoiceId: string) =>
      `/landlord/invoices/${encodeURIComponent(invoiceId)}/remind`,
  },
  LANDLORD_DEBT_LEDGER: {
    OVERVIEW: '/landlord/debt-ledger-overview',
    SEND_REMINDER: (recordId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/remind`,
    BATCH_REMIND: '/landlord/debt-ledger/batch-remind',
    WAIVE_PENALTY: (recordId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/waive-penalty`,
    RECORD_PAYMENT: (recordId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/payments`,
    SEND_RECEIPT_APP: (recordId: string, receiptId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/receipts/${encodeURIComponent(receiptId)}/send-app`,
    UPDATE_LIQUIDATION_EVIDENCE: (recordId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/liquidation-evidence`,
    LIQUIDATE_BAD_DEBT: (recordId: string) =>
      `/landlord/debt-ledger/${encodeURIComponent(recordId)}/liquidate`,
  },
  LANDLORD_INCIDENTS: {
    OVERVIEW: '/landlord/incidents',
    CREATE: '/landlord/incidents',
    INTAKE: (ticketId: string) => `/landlord/incidents/${encodeURIComponent(ticketId)}/intake`,
    COMPLETE: (ticketId: string) => `/landlord/incidents/${encodeURIComponent(ticketId)}/complete`,
    REMIND_ACCEPTANCE: (ticketId: string) =>
      `/landlord/incidents/${encodeURIComponent(ticketId)}/remind-acceptance`,
    CLOSE_SLA: (ticketId: string) =>
      `/landlord/incidents/${encodeURIComponent(ticketId)}/close-sla`,
    TECHNICIANS: '/landlord/incidents/technicians',
  },
  ADMIN_PORTAL: {
    OVERVIEW: '/admin/overview',
    SAVE_KYC_DRAFT: (kycId: string) => `/admin/kyc/${encodeURIComponent(kycId)}/draft`,
    APPROVE_KYC: (kycId: string) => `/admin/kyc/${encodeURIComponent(kycId)}/approve`,
    REJECT_KYC: (kycId: string) => `/admin/kyc/${encodeURIComponent(kycId)}/reject`,
    USERS: '/admin/users',
    USER_DETAIL: (userId: string) => `/admin/users/${encodeURIComponent(userId)}`,
    USER_ACTION: (userId: string) => `/admin/users/${encodeURIComponent(userId)}/actions`,
    LISTINGS: '/admin/listings',
    LISTING_DETAIL: (listingId: string) => `/admin/listings/${encodeURIComponent(listingId)}`,
    LISTING_MODERATE: (listingId: string) =>
      `/admin/listings/${encodeURIComponent(listingId)}/moderate`,
    LISTING_REVIEW_REPORT: (listingId: string, reportId: string) =>
      `/admin/listings/${encodeURIComponent(listingId)}/reports/${encodeURIComponent(reportId)}/review`,
    COMPLAINTS: '/admin/complaints',
    COMPLAINT_DETAIL: (complaintId: string) =>
      `/admin/complaints/${encodeURIComponent(complaintId)}`,
    COMPLAINT_RESOLVE: (complaintId: string) =>
      `/admin/complaints/${encodeURIComponent(complaintId)}/resolve`,
    AUDIT_LOGS: '/admin/audit-logs',
    AUDIT_ACTOR_DETAIL: (actorId: string) =>
      `/admin/audit-logs/actors/${encodeURIComponent(actorId)}`,
  },
  // Group 6: Canonical backend OpenAPI contracts
  ROOMMATE_MATCHING: {
    MY_PROFILE: '/roommate-profiles/me',
    MY_VISIBILITY: '/roommate-profiles/me/visibility',
    CANDIDATES: '/roommate-matches/candidates',
    CANDIDATE_DETAIL: (profileId: string) =>
      `/roommate-matches/${encodeURIComponent(profileId)}`,
    COMPATIBILITY: (profileId: string) =>
      `/roommate-matches/${encodeURIComponent(profileId)}/compatibility`,
    CONNECTIONS: '/roommate-connections',
    ACCEPT_CONNECTION: (connectionId: string) =>
      `/roommate-connections/${encodeURIComponent(connectionId)}/accept`,
    REJECT_CONNECTION: (connectionId: string) =>
      `/roommate-connections/${encodeURIComponent(connectionId)}/reject`,
    CANCEL_CONNECTION: (connectionId: string) =>
      `/roommate-connections/${encodeURIComponent(connectionId)}/cancel`,
    GROUPS: '/roommate-groups',
    MY_GROUP: '/roommate-groups/me',
    JOIN_GROUP_BY_CODE: '/roommate-groups/join-by-code',
    GROUP_INVITATIONS: (groupId: string) =>
      `/roommate-groups/${encodeURIComponent(groupId)}/invitations`,
    INVITATIONS: '/roommate-group-invitations',
    RESPOND_INVITATION: (invitationId: string) =>
      `/roommate-group-invitations/${encodeURIComponent(invitationId)}/respond`,
    TRANSFER_LEADER: (groupId: string) =>
      `/roommate-groups/${encodeURIComponent(groupId)}/transfer-leader`,
    LEAVE_GROUP: (groupId: string) =>
      `/roommate-groups/${encodeURIComponent(groupId)}/leave`,
    REMOVE_MEMBER: (groupId: string, memberId: string) =>
      `/roommate-groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}/remove`,
    DISSOLVE_GROUP: (groupId: string) =>
      `/roommate-groups/${encodeURIComponent(groupId)}/dissolve`,
  },
  CONVERSATIONS: {
    LIST: '/conversations',
    OPEN: '/conversations',
    DETAIL: (conversationId: string) =>
      `/conversations/${encodeURIComponent(conversationId)}`,
    DELETE: (conversationId: string) =>
      `/conversations/${encodeURIComponent(conversationId)}`,
    MESSAGES: (conversationId: string) =>
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
    SEND_MESSAGE: (conversationId: string) =>
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
    MARK_READ: (conversationId: string) =>
      `/conversations/${encodeURIComponent(conversationId)}/read`,
  },
  AI_ASSISTANT: {
    QUERY: '/ai/assistant/query',
    STREAM: '/ai/assistant/stream',
    HISTORY: '/ai/assistant/history',
    ACTION_STATUS: (messageId: string) =>
      `/ai/assistant/messages/${encodeURIComponent(messageId)}/action-status`,
    ROOM_SEARCH: '/ai/room-search',
    ROOMMATE_MATCH_EXPLANATION: '/ai/roommate-match-explanation',
  },
  // Group 5: Canonical backend OpenAPI contracts
  ADMIN_DASHBOARD: {
    OVERVIEW: '/admin/dashboard',
    TRENDS: '/admin/dashboard/trends',
  },
  ADMIN_OPERATIONS: {
    USERS: '/admin/users',
    USER_DETAIL: (userId: string) =>
      `/admin/users/${encodeURIComponent(userId)}`,
    LOCK_USER: (userId: string) =>
      `/admin/users/${encodeURIComponent(userId)}/lock`,
    UNLOCK_USER: (userId: string) =>
      `/admin/users/${encodeURIComponent(userId)}/unlock`,
    WARN_USER: (userId: string) =>
      `/admin/users/${encodeURIComponent(userId)}/warnings`,
    ROOMS: '/admin/rooms',
    ROOM_DETAIL: (roomId: string) =>
      `/admin/rooms/${encodeURIComponent(roomId)}`,
    LOCK_ROOM: (roomId: string) =>
      `/admin/rooms/${encodeURIComponent(roomId)}/lock`,
    UNLOCK_ROOM: (roomId: string) =>
      `/admin/rooms/${encodeURIComponent(roomId)}/unlock`,
    AUDIT_LOGS: '/admin/audit-logs',
    AUDIT_LOG_DETAIL: (logId: string) =>
      `/admin/audit-logs/${encodeURIComponent(logId)}`,
  },
  // Group 4: Canonical backend OpenAPI contracts
  METERS_INVOICES: {
    RECORD_METER_READING: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/meter-readings`,
    LIST_ROOM_METER_READINGS: (roomId: string) =>
      `/rooms/${encodeURIComponent(roomId)}/meter-readings`,
    CREATE_INVOICE: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/invoices`,
    LIST_INVOICES: '/invoices',
    INVOICE_DETAIL: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}`,
    UPDATE_DRAFT_INVOICE: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}`,
    ISSUE_INVOICE: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}/issue`,
    CANCEL_INVOICE: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}/cancel`,
  },
  INVOICE_PAYMENTS_DEBTS: {
    FLAT_PAYMENT_PROOFS: '/payment-proofs',
    PAYMENT_PROOFS: (invoiceId: string) =>
      `/invoices/${encodeURIComponent(invoiceId)}/payment-proofs`,
    CONFIRM_PROOF: (proofId: string) =>
      `/payment-proofs/${encodeURIComponent(proofId)}/confirm`,
    REJECT_PROOF: (proofId: string) =>
      `/payment-proofs/${encodeURIComponent(proofId)}/reject`,
    DEBTS_LIST: '/debts',
    DEBT_DETAIL: (invoiceId: string) =>
      `/debts/${encodeURIComponent(invoiceId)}`,
    REMIND_DEBT: (invoiceId: string) =>
      `/debts/${encodeURIComponent(invoiceId)}/remind`,
  },
  REPAIR_TICKETS: {
    CREATE: '/repair-tickets',
    LIST: '/repair-tickets',
    DETAIL: (ticketId: string) =>
      `/repair-tickets/${encodeURIComponent(ticketId)}`,
    ACCEPT: (ticketId: string) =>
      `/repair-tickets/${encodeURIComponent(ticketId)}/accept`,
    COMPLETE: (ticketId: string) =>
      `/repair-tickets/${encodeURIComponent(ticketId)}/complete`,
    CONFIRM_COMPLETION: (ticketId: string) =>
      `/repair-tickets/${encodeURIComponent(ticketId)}/confirm-completion`,
    REJECT_COMPLETION: (ticketId: string) =>
      `/repair-tickets/${encodeURIComponent(ticketId)}/reject-completion`,
  },
  COMPLAINTS_MANAGEMENT: {
    CREATE: '/complaints',
    LIST: '/complaints',
    DETAIL: (complaintId: string) =>
      `/complaints/${encodeURIComponent(complaintId)}`,
    EVIDENCE: (complaintId: string) =>
      `/complaints/${encodeURIComponent(complaintId)}/evidence`,
    ADMIN_INVESTIGATE: (complaintId: string) =>
      `/admin/complaints/${encodeURIComponent(complaintId)}/investigate`,
    ADMIN_EVIDENCE_REQUESTS: (complaintId: string) =>
      `/admin/complaints/${encodeURIComponent(complaintId)}/evidence-requests`,
    ADMIN_RESOLUTION: (complaintId: string) =>
      `/admin/complaints/${encodeURIComponent(complaintId)}/resolution`,
  },
  IN_APP_NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    READ_ALL: '/notifications/read-all',
    DETAIL: (notificationId: string) =>
      `/notifications/${encodeURIComponent(notificationId)}`,
    MARK_READ: (notificationId: string) =>
      `/notifications/${encodeURIComponent(notificationId)}/read`,
  },
  // Group 3: Canonical backend OpenAPI contracts
  VIEWING_APPOINTMENTS: {
    LIST: '/viewing-appointments',
    CREATE: '/viewing-appointments',
    CREATE_EXTERNAL: '/landlord/viewing-appointments/external',
    DETAIL: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}`,
    CONFIRM: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}/confirm`,
    RESCHEDULE: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}/reschedule`,
    COMPLETE: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}/complete`,
    REJECT: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}/reject`,
    CANCEL: (appointmentId: string) =>
      `/viewing-appointments/${encodeURIComponent(appointmentId)}/cancel`,
  },
  RENTAL_REQUESTS: {
    LIST: '/rental-requests',
    CREATE: '/rental-requests',
    DETAIL: (requestId: string) =>
      `/rental-requests/${encodeURIComponent(requestId)}`,
    APPROVE: (requestId: string) =>
      `/rental-requests/${encodeURIComponent(requestId)}/approve`,
    REJECT: (requestId: string) =>
      `/rental-requests/${encodeURIComponent(requestId)}/reject`,
  },
  CONTRACTS_DEPOSITS: {
    LIST: '/contracts',
    DETAIL: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}`,
    UPDATE_DRAFT: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}`,
    SEND: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/send`,
    ACCEPT: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/accept`,
    REQUEST_REVISION: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/request-revision`,
    HANDOVER: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/handover`,
    ACTIVATE: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/activate`,
    CANCEL_HOLD: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/cancel-hold`,
    DEPOSIT_RECEIPTS: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/deposit-receipts`,
    DEPOSIT_REMINDER: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/deposit-reminder`,
    CONFIRM_RECEIPT: (receiptId: string) =>
      `/deposit-receipts/${encodeURIComponent(receiptId)}/confirm`,
    REJECT_RECEIPT: (receiptId: string) =>
      `/deposit-receipts/${encodeURIComponent(receiptId)}/reject`,
  },
  CONTRACT_RESIDENTS: {
    LIST: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/residents`,
    INVITE: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/invitations`,
    MY_INVITATIONS: '/resident-invitations',
    ACCEPT_INVITATION: (invitationId: string) =>
      `/resident-invitations/${encodeURIComponent(invitationId)}/accept`,
    REJECT_INVITATION: (invitationId: string) =>
      `/resident-invitations/${encodeURIComponent(invitationId)}/reject`,
    CANCEL_INVITATION: (invitationId: string) =>
      `/resident-invitations/${encodeURIComponent(invitationId)}/cancel`,
    REMOVE_RESIDENT: (contractId: string, userId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/residents/${encodeURIComponent(userId)}`,
  },
  CONTRACT_RENEWALS: {
    LIST: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/renewals`,
    CREATE: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/renewals`,
    RESPOND: (contractId: string, renewalId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/renewals/${encodeURIComponent(renewalId)}/respond`,
    CANCEL: (contractId: string, renewalId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/renewals/${encodeURIComponent(renewalId)}/cancel`,
  },
  CONTRACT_TERMINATION_LIQUIDATION: {
    NOTICES: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/termination-notices`,
    CREATE_LIQUIDATION: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/liquidations`,
    GET_LIQUIDATION: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/liquidation`,
    UPDATE_LIQUIDATION: (liquidationId: string) =>
      `/liquidations/${encodeURIComponent(liquidationId)}`,
    CONFIRM_LIQUIDATION: (liquidationId: string) =>
      `/liquidations/${encodeURIComponent(liquidationId)}/confirm`,
    DISPUTE_LIQUIDATION: (liquidationId: string) =>
      `/liquidations/${encodeURIComponent(liquidationId)}/dispute`,
    REFUND_PROOF: (liquidationId: string) =>
      `/liquidations/${encodeURIComponent(liquidationId)}/refund-proof`,
    CONFIRM_REFUND: (liquidationId: string) =>
      `/liquidations/${encodeURIComponent(liquidationId)}/confirm-refund`,
    UNILATERAL_LIQUIDATION: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/unilateral-liquidation`,
    UPLOAD_EVIDENCE: (contractId: string) =>
      `/contracts/${encodeURIComponent(contractId)}/liquidation-evidence`,
    ADMIN_BAD_DEBTS: '/admin/bad-debts',
  },
  RESIDENCE_REPORTS: {
    PREVIEW: (propertyId: string) =>
      `/properties/${encodeURIComponent(propertyId)}/residence-report`,
    EXPORT: (propertyId: string) =>
      `/properties/${encodeURIComponent(propertyId)}/residence-report/export`,
    REMIND: (propertyId: string) =>
      `/properties/${encodeURIComponent(propertyId)}/residence-report/remind`,
  },
} as const;
