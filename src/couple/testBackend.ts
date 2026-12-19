import {
  buildDirectChatId,
  dateText,
  DEFAULT_PRIVACY_SETTINGS,
  isAcceptedAudioSource,
  isAcceptedImageSource,
  isValidAccountId,
  normalizeUsername,
  PROFILE_DEFAULTS,
  validateEmailAddress,
  validateGroupName,
  validateMessageText,
  validateOtpCode,
  validatePhoneNumber,
  validateProfile,
  validateSupportTicket,
  type CallIceCandidate,
  type CallRecord,
  type ChatMessage,
  type CoupleEntitlement,
  type CoupleEntry,
  type CoupleMembership,
  type CoupleProfile,
  type CoupleRecord,
  type DirectChat,
  type DirectoryUser,
  type FavoriteNote,
  type GroupChat,
  type IncomingInvite,
  type MessageScope,
  type OutgoingInvite,
  type PartnerMessage,
  type PersonalReminder,
  type SeparationRequest,
  type UserPrivacySettings,
  type VerificationRecord,
} from "./model";
import { matchDirectoryUserByQuery } from "./contacts";
import type { AuthUser, ChatFlagField, JaanifyBackend, SendMessageOptions } from "./backend";

type PresetState = "unconnected" | "pending" | "connected" | "phone_auth" | "admin";

function normalizeSendOptions(options?: string | SendMessageOptions): SendMessageOptions {
  if (!options) return {};
  if (typeof options === "string") return { imageUrl: options };
  return options;
}

/**
 * Localhost-only in-memory backend activated exclusively via `?testSession=<state>`
 * during automated browser verification. Never exposed in production builds or UI.
 */
export function resolveTestSessionPreset(): PresetState | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  if (host !== "localhost" && host !== "127.0.0.1") return null;
  const param = new URLSearchParams(window.location.search).get("testSession");
  if (
    param === "unconnected" ||
    param === "pending" ||
    param === "connected" ||
    param === "phone_auth" ||
    param === "admin"
  ) {
    return param;
  }
  return null;
}

export function createTestBackend(preset: PresetState): JaanifyBackend {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((fn) => fn());

  const isAdminPreset = preset === "admin";
  const userA: AuthUser = isAdminPreset
    ? {
        uid: "uid_account_a_7x92",
        email: "wajahaturrehman2395@gmail.com",
        phoneNumber: "+923001234567",
        displayName: "Wajahat Admin",
        emailVerified: true,
        providers: ["password", "phone"],
      }
    : {
        uid: "uid_account_a_7x92",
        email: "account.a@jaanify.test",
        phoneNumber: null,
        displayName: "Zara",
        emailVerified: false,
        providers: ["password"],
      };
  const partnerUid = "uid_account_b_4k18";
  const friend1Uid = "uid_ayesha_k901";
  const friend2Uid = "uid_ahmed_r552";
  const friend3Uid = "uid_sara_m318";

  let currentUser: AuthUser | null = preset === "phone_auth" ? null : userA;
  let pendingPhoneVerification: { id: string; phone: string } | null = null;
  let pendingLinkPhoneVerification: { id: string; phone: string } | null = null;
  const memberships = new Map<string, CoupleMembership>();
  const couples = new Map<string, CoupleRecord>();
  const incomingInvites = new Map<string, IncomingInvite[]>();
  const outgoingInvites = new Map<string, OutgoingInvite[]>();
  const profiles = new Map<string, CoupleProfile>();
  const directory = new Map<string, DirectoryUser>();
  const directChats = new Map<string, DirectChat>();
  const directMessages = new Map<string, ChatMessage[]>();
  const groupChats = new Map<string, GroupChat>();
  const groupMessages = new Map<string, ChatMessage[]>();
  const selfMessages = new Map<string, ChatMessage[]>();
  const calls = new Map<string, CallRecord>();
  const callCandidates = new Map<string, CallIceCandidate[]>();
  const separationRequests = new Map<string, SeparationRequest | null>();
  const verifications = new Map<string, VerificationRecord>();
  const privacySettings = new Map<string, UserPrivacySettings>();
  const messagesByCouple = new Map<string, PartnerMessage[]>();
  const entriesByCouple = new Map<string, Record<string, CoupleEntry[]>>();
  const remindersByUser = new Map<string, PersonalReminder[]>();
  const favoritesByUser = new Map<string, FavoriteNote[]>();
  const entitlements = new Map<string, CoupleEntitlement>();

  const now = Date.now();
  profiles.set(userA.uid, {
    ...PROFILE_DEFAULTS,
    name: "Zara",
    username: "zara_khan",
    nickname: "Zee",
    birthday: "1998-08-14",
    bio: "Life is better together ✨ Design, chai & weekend road trips.",
    occupation: "Product Designer",
    hobbies: "Photography, sketching, café hopping",
    interests: "UI craft, indie films, travel",
    food: "Biryani & Matcha",
    color: "Rose Pink",
    music: "Acoustic & Lo-fi",
    places: "Hunza & Istanbul",
    phone: "+92 300 1234567",
    email: "zara@jaanify.app",
    city: "Lahore, Pakistan",
    website: "https://zara.design",
    relationshipStatus: "In a relationship",
    shared: true,
    updatedAtMs: now,
  });
  profiles.set(partnerUid, {
    ...PROFILE_DEFAULTS,
    name: "Hamza",
    username: "hamza_ali",
    nickname: "Ham",
    birthday: "1997-03-22",
    bio: "Building cool apps & making the best late-night chai.",
    occupation: "Software Engineer",
    food: "Ramen & Mango Lassi",
    color: "Deep Plum",
    city: "Lahore, Pakistan",
    phone: "+92 321 9876543",
    email: "hamza@jaanify.app",
    preferences: JSON.stringify([
      { kind: "Like", category: "Food", text: "Late-night chai runs" },
      { kind: "Dislike", category: "Other", text: "Spoilers before movie night" },
    ]),
    shared: true,
    updatedAtMs: now,
  });

  // Seed directory users for automated multi-user verification
  const strangerUid = "uid_omar_z774";
  directory.set(userA.uid, {
    uid: userA.uid,
    name: "Zara",
    username: "zara_khan",
    phone: "+923001234567",
    email: "zara@jaanify.app",
    photo: "",
    bio: "Life is better together ✨ Design, chai & weekend road trips.",
    verified: true,
    online: true,
    lastSeenMs: now,
    hasPartner: preset === "connected",
    partnerUid: preset === "connected" ? partnerUid : undefined,
    partnerName: preset === "connected" ? "Hamza" : undefined,
    showPartnerOnProfile: true,
  });
  directory.set(partnerUid, {
    uid: partnerUid,
    name: "Hamza",
    username: "hamza_ali",
    phone: "+923219876543",
    email: "hamza@jaanify.app",
    photo: "",
    bio: "Building cool apps",
    verified: true,
    online: false,
    lastSeenMs: now - 5 * 60_000,
    hasPartner: preset === "connected",
    partnerUid: preset === "connected" ? userA.uid : undefined,
    partnerName: preset === "connected" ? "Zara" : undefined,
    showPartnerOnProfile: true,
  });
  directory.set(friend1Uid, {
    uid: friend1Uid,
    name: "Ayesha Khan",
    username: "ayesha_k",
    phone: "+923015558899",
    email: "ayesha.khan@jaanify.test",
    photo: "",
    bio: "Coffee & books",
    verified: true,
    online: true,
    lastSeenMs: now,
    hasPartner: true,
    partnerName: "Bilal Ahmed",
    showPartnerOnProfile: true,
  });
  directory.set(friend2Uid, {
    uid: friend2Uid,
    name: "Ahmed Raza",
    username: "ahmed_raza",
    phone: "+923215551122",
    email: "ahmed.raza@jaanify.test",
    photo: "",
    bio: "Photography & travel",
    verified: false,
    online: false,
    lastSeenMs: now - 3 * 3600_000,
    hasPartner: false,
    showPartnerOnProfile: true,
  });
  directory.set(friend3Uid, {
    uid: friend3Uid,
    name: "Sara Malik",
    username: "sara_malik",
    phone: "+923335559900",
    email: "sara.malik@jaanify.test",
    photo: "",
    bio: "UX & Design",
    verified: true,
    online: true,
    lastSeenMs: now - 2 * 24 * 3600_000,
    hasPartner: true,
    partnerName: "Usman Tariq",
    showPartnerOnProfile: true,
  });
  directory.set(strangerUid, {
    uid: strangerUid,
    name: "Omar Farooq",
    username: "omar_f",
    phone: "+923455550011",
    email: "omar.farooq@jaanify.test",
    photo: "",
    bio: "Architect & coffee enthusiast",
    verified: true,
    online: true,
    lastSeenMs: now - 600_000,
    hasPartner: true,
    partnerName: "Hina Shah",
    showPartnerOnProfile: true,
  });

  const sampleIdImage =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC";
  const sampleSelfieImage =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFElEQVR42mNkYGD4z0AEYBxVCA8AAP//AwB5tQH+QAAAAABJRU5ErkJggg==";

  verifications.set(userA.uid, {
    uid: userA.uid,
    status: isAdminPreset ? "verified" : "unverified",
    idDocType: "CNIC / National ID",
    idDocPreview: isAdminPreset ? sampleIdImage : "",
    selfiePreview: isAdminPreset ? sampleSelfieImage : "",
    submittedAtMs: isAdminPreset ? now - 86_400_000 * 14 : null,
    applicantName: userA.displayName,
    applicantEmail: userA.email,
    applicantPhone: userA.phoneNumber ?? "",
    emailVerified: userA.emailVerified,
    phoneVerified: Boolean(userA.phoneNumber),
  });

  verifications.set(friend2Uid, {
    uid: friend2Uid,
    status: "pending",
    idDocType: "CNIC / National ID",
    idDocPreview: sampleIdImage,
    selfiePreview: sampleSelfieImage,
    submittedAtMs: now - 3_600_000,
    applicantName: "Ahmed Raza",
    applicantEmail: "ahmed.raza@jaanify.test",
    applicantPhone: "+923215551122",
    emailVerified: true,
    phoneVerified: true,
    reviewedBy: "",
    reviewNote: "",
  });

  verifications.set(friend1Uid, {
    uid: friend1Uid,
    status: "verified",
    idDocType: "Passport",
    idDocPreview: sampleIdImage,
    selfiePreview: sampleSelfieImage,
    submittedAtMs: now - 86_400_000 * 6,
    applicantName: "Ayesha Khan",
    applicantEmail: "ayesha.khan@jaanify.test",
    applicantPhone: "+923015558899",
    emailVerified: true,
    phoneVerified: true,
    reviewedAtMs: now - 86_400_000 * 5,
    reviewedBy: "wajahaturrehman2395@gmail.com",
    reviewNote: "Passport photo and selfie match cleanly.",
  });

  selfMessages.set(userA.uid, [
    {
      id: "self-1",
      text: "Book weekend dinner reservation for Saturday night.",
      author: userA.uid,
      createdAtMs: now - 5_400_000,
      readBy: [userA.uid],
      starredBy: [userA.uid],
      hiddenBy: [],
      deletedFor: [],
    },
  ]);

  // Seed realistic direct chats, groups & call log for connected/unconnected/admin preset verification
  if (preset === "connected" || preset === "unconnected" || preset === "admin") {
    const chatAyeshaId = buildDirectChatId(userA.uid, friend1Uid);
    directChats.set(chatAyeshaId, {
      id: chatAyeshaId,
      participants: [userA.uid, friend1Uid],
      participantNames: { [userA.uid]: "Zara", [friend1Uid]: "Ayesha Khan" },
      participantPhotos: { [userA.uid]: "", [friend1Uid]: "" },
      lastMessageText: "Ki haal hain? Ready for coffee?",
      lastMessageAtMs: now - 3_600_000,
      lastMessageAuthor: friend1Uid,
      archivedBy: [],
      lockedBy: [],
      hiddenBy: [],
      mutedBy: [],
      pinnedBy: [],
      unreadBy: { [userA.uid]: 2, [friend1Uid]: 0 },
    });
    directMessages.set(chatAyeshaId, [
      {
        id: "dmsg-1",
        text: "Ki haal hain? Ready for coffee?",
        author: friend1Uid,
        authorName: "Ayesha Khan",
        createdAtMs: now - 3_600_000,
        readBy: [friend1Uid],
        starredBy: [userA.uid],
        reactions: { [userA.uid]: "❤️" },
        hiddenBy: [],
        deletedFor: [],
      },
    ]);

    const chatAhmedId = buildDirectChatId(userA.uid, friend2Uid);
    directChats.set(chatAhmedId, {
      id: chatAhmedId,
      participants: [userA.uid, friend2Uid],
      participantNames: { [userA.uid]: "Zara", [friend2Uid]: "Ahmed Raza" },
      participantPhotos: { [userA.uid]: "", [friend2Uid]: "" },
      lastMessageText: "Hey! How are you doing?",
      lastMessageAtMs: now - 7_200_000,
      lastMessageAuthor: friend2Uid,
      archivedBy: [],
      lockedBy: [],
      hiddenBy: [],
      mutedBy: [],
      pinnedBy: [],
      unreadBy: { [userA.uid]: 1, [friend2Uid]: 0 },
    });
    directMessages.set(chatAhmedId, [
      {
        id: "dmsg-2",
        text: "Hey! How are you doing?",
        author: friend2Uid,
        authorName: "Ahmed Raza",
        createdAtMs: now - 7_200_000,
        readBy: [friend2Uid],
        starredBy: [],
        hiddenBy: [],
        deletedFor: [],
      },
    ]);

    // Seed WhatsApp-style Group Chats
    const groupSquadId = "grp_weekend_squad";
    groupChats.set(groupSquadId, {
      id: groupSquadId,
      name: "Weekend Squad",
      description: "Dinner plans, trips & weekend hangouts",
      photo: "",
      createdBy: userA.uid,
      adminUids: [userA.uid],
      memberUids: [userA.uid, friend1Uid, friend2Uid, friend3Uid],
      memberNames: {
        [userA.uid]: "Zara",
        [friend1Uid]: "Ayesha Khan",
        [friend2Uid]: "Ahmed Raza",
        [friend3Uid]: "Sara Malik",
      },
      memberPhotos: {
        [userA.uid]: "",
        [friend1Uid]: "",
        [friend2Uid]: "",
        [friend3Uid]: "",
      },
      lastMessageText: "Count me in for Saturday dinner at 8!",
      lastMessageAtMs: now - 2_400_000,
      lastMessageAuthor: friend3Uid,
      lastMessageAuthorName: "Sara Malik",
      archivedBy: [],
      lockedBy: [],
      hiddenBy: [],
      mutedBy: [],
      pinnedBy: [userA.uid],
      unreadBy: { [userA.uid]: 1, [friend1Uid]: 0, [friend2Uid]: 0, [friend3Uid]: 0 },
      createdAtMs: now - 86_400_000 * 5,
    });
    groupMessages.set(groupSquadId, [
      {
        id: "gmsg-1",
        text: "Hey everyone! Are we still on for dinner this Saturday?",
        author: friend1Uid,
        authorName: "Ayesha Khan",
        createdAtMs: now - 3_200_000,
        readBy: [friend1Uid, userA.uid],
        starredBy: [],
        hiddenBy: [],
        deletedFor: [],
      },
      {
        id: "gmsg-2",
        text: "Count me in for Saturday dinner at 8!",
        author: friend3Uid,
        authorName: "Sara Malik",
        createdAtMs: now - 2_400_000,
        readBy: [friend3Uid],
        replyToId: "gmsg-1",
        replyToAuthor: "Ayesha Khan",
        replyToText: "Hey everyone! Are we still on for dinner this Saturday?",
        reactions: { [userA.uid]: "👍" },
        starredBy: [userA.uid],
        hiddenBy: [],
        deletedFor: [],
      },
    ]);

    const groupFamilyId = "grp_family_circle";
    groupChats.set(groupFamilyId, {
      id: groupFamilyId,
      name: "Family Circle",
      description: "Daily check-ins and family updates",
      photo: "",
      createdBy: partnerUid,
      adminUids: [partnerUid, userA.uid],
      memberUids: [userA.uid, partnerUid, friend1Uid],
      memberNames: {
        [userA.uid]: "Zara",
        [partnerUid]: "Hamza",
        [friend1Uid]: "Ayesha Khan",
      },
      memberPhotos: { [userA.uid]: "", [partnerUid]: "", [friend1Uid]: "" },
      lastMessageText: "Sunday brunch at noon!",
      lastMessageAtMs: now - 9_600_000,
      lastMessageAuthor: partnerUid,
      lastMessageAuthorName: "Hamza",
      archivedBy: [],
      lockedBy: [],
      hiddenBy: [],
      mutedBy: [],
      pinnedBy: [],
      unreadBy: { [userA.uid]: 0, [partnerUid]: 0, [friend1Uid]: 0 },
      createdAtMs: now - 86_400_000 * 12,
    });
    groupMessages.set(groupFamilyId, [
      {
        id: "gmsg-3",
        text: "Sunday brunch at noon!",
        author: partnerUid,
        authorName: "Hamza",
        createdAtMs: now - 9_600_000,
        readBy: [partnerUid, userA.uid],
        starredBy: [],
        hiddenBy: [],
        deletedFor: [],
      },
    ]);

    calls.set("call-1", {
      id: "call-1",
      participants: [partnerUid, userA.uid],
      callerUid: partnerUid,
      callerName: "Hamza",
      callerPhoto: "",
      calleeUid: userA.uid,
      calleeName: "Zara",
      calleePhoto: "",
      callType: "video",
      status: "ended",
      createdAtMs: now - 1_800_000,
      startedAtMs: now - 1_790_000,
      endedAtMs: now - 1_036_000,
      durationSec: 754,
    });
    calls.set("call-2", {
      id: "call-2",
      participants: [userA.uid, friend1Uid, friend2Uid, friend3Uid],
      callerUid: userA.uid,
      callerName: "Zara",
      callerPhoto: "",
      calleeUid: friend1Uid,
      calleeName: "Weekend Squad",
      calleePhoto: "",
      callType: "audio",
      status: "ended",
      isGroupCall: true,
      groupId: groupSquadId,
      groupName: "Weekend Squad",
      createdAtMs: now - 5_200_000,
      startedAtMs: now - 5_190_000,
      endedAtMs: now - 4_938_000,
      durationSec: 252,
    });
    calls.set("call-3", {
      id: "call-3",
      participants: [friend2Uid, userA.uid],
      callerUid: friend2Uid,
      callerName: "Ahmed Raza",
      callerPhoto: "",
      calleeUid: userA.uid,
      calleeName: "Zara",
      calleePhoto: "",
      callType: "audio",
      status: "missed",
      createdAtMs: now - 12_400_000,
      durationSec: 0,
    });
  }

  remindersByUser.set(userA.uid, [
    {
      id: "rem-1",
      title: "Renew passport before trip",
      description: "Bring printed photos to the appointment",
      author: userA.uid,
      createdAtMs: now - 3600_000,
      updatedAtMs: now - 3600_000,
      whenMs: now + 86_400_000,
      snoozeUntilMs: null,
      repeat: "None",
      priority: "High",
      notify: true,
      completed: false,
    },
  ]);

  if (preset === "pending") {
    outgoingInvites.set(userA.uid, [{ recipientUid: partnerUid, createdAtMs: now - 300_000 }]);
    incomingInvites.set(userA.uid, [{ senderUid: "uid_partner_c_91m2", createdAtMs: now - 120_000 }]);
  }

  if (preset === "connected") {
    const coupleId = "couple_live_001";
    couples.set(coupleId, {
      id: coupleId,
      first: userA.uid,
      second: partnerUid,
      active: true,
      startDate: "2026-06-14",
      createdAtMs: now - 86_400_000 * 180,
    });
    memberships.set(userA.uid, { coupleId });
    memberships.set(partnerUid, { coupleId });
    messagesByCouple.set(coupleId, [
      {
        id: "msg-1",
        text: "Just landed! Ready to plan our weekend dinner?",
        author: partnerUid,
        authorName: "Hamza",
        createdAtMs: now - 600_000,
        readBy: [partnerUid, userA.uid],
        starredBy: [userA.uid],
        hiddenBy: [],
        deletedFor: [],
      },
      {
        id: "msg-2",
        text: "Yes! I added the anniversary date to Couple Space too.",
        author: userA.uid,
        authorName: "Zara",
        createdAtMs: now - 240_000,
        readBy: [userA.uid, partnerUid],
        reactions: { [partnerUid]: "❤️" },
        starredBy: [],
        hiddenBy: [],
        deletedFor: [],
      },
      {
        id: "msg-3",
        text: "See you at 8 PM tonight!",
        author: userA.uid,
        authorName: "Zara",
        createdAtMs: now - 90_000,
        readBy: [userA.uid],
        starredBy: [],
        hiddenBy: [],
        deletedFor: [],
      },
    ]);
    entriesByCouple.set(coupleId, {
      dates: [
        {
          id: "date-1",
          title: "First Anniversary",
          description: "Dinner at our rooftop spot",
          author: userA.uid,
          category: "Anniversary",
          date: "2027-06-14",
          annual: true,
          reminder: "Week before",
          createdAtMs: now - 500_000,
          updatedAtMs: now - 500_000,
        },
      ],
      memories: [
        {
          id: "mem-1",
          title: "Sunset walk by the lake",
          description: "Talked for three hours straight with warm chai.",
          author: userA.uid,
          date: "2026-10-03",
          location: "Lahore",
          createdAtMs: now - 400_000,
          updatedAtMs: now - 400_000,
        },
      ],
      wishlist: [
        {
          id: "wish-1",
          title: "Weekend trip to Hunza",
          description: "Spring blossom season itinerary",
          author: partnerUid,
          category: "Travel",
          price: "",
          priority: "High",
          date: "2027-04-10",
          completed: false,
          image: "",
          createdAtMs: now - 300_000,
          updatedAtMs: now - 300_000,
        },
      ],
      goals: [
        {
          id: "goal-1",
          title: "Cook 12 new recipes together",
          description: "One homemade dinner every Sunday",
          author: userA.uid,
          category: "Home",
          startDate: "2026-09-01",
          date: "2027-03-01",
          progress: 65,
          status: "In progress",
          milestones: "Completed 8 of 12 dinners",
          completedDate: "",
          createdAtMs: now - 200_000,
          updatedAtMs: now - 200_000,
        },
      ],
      notes: [
        {
          id: "note-1",
          title: "Proud of you today",
          description: "Thank you for always listening and cheering me on.",
          author: partnerUid,
          background: "Rose",
          replyTo: "",
          createdAtMs: now - 150_000,
          updatedAtMs: now - 150_000,
        },
      ],
    });
  }

  let seq = 100;
  const nextId = (prefix: string) => `${prefix}-${++seq}`;

  const subscribe = (emit: () => void) => {
    listeners.add(emit);
    emit();
    return () => {
      listeners.delete(emit);
    };
  };

  function getMessageList(scope: MessageScope, threadId: string): ChatMessage[] {
    if (scope === "partner") return messagesByCouple.get(threadId) ?? [];
    if (scope === "direct") return directMessages.get(threadId) ?? [];
    if (scope === "group") return groupMessages.get(threadId) ?? [];
    return selfMessages.get(threadId) ?? [];
  }

  function setMessageList(scope: MessageScope, threadId: string, next: ChatMessage[]) {
    if (scope === "partner") messagesByCouple.set(threadId, next);
    else if (scope === "direct") directMessages.set(threadId, next);
    else if (scope === "group") groupMessages.set(threadId, next);
    else selfMessages.set(threadId, next);
  }

  function buildMessageObject(
    prefix: string,
    authorUid: string,
    text: string,
    opts: SendMessageOptions
  ): ChatMessage {
    return {
      id: nextId(prefix),
      text: text.trim(),
      imageUrl: opts.imageUrl,
      audioUrl: opts.audioUrl,
      audioDurationSec: opts.audioDurationSec,
      author: authorUid,
      authorName: opts.authorName,
      createdAtMs: Date.now(),
      readBy: [authorUid],
      replyToId: opts.replyTo?.id,
      replyToText: opts.replyTo?.text.slice(0, 140),
      replyToAuthor: opts.replyTo?.authorName.slice(0, 80),
      forwarded: opts.forwarded,
      reactions: {},
      starredBy: [],
      hiddenBy: [],
      deletedFor: [],
      deletedForEveryone: false,
    };
  }

  return {
    mode: "test",
    projectId: "jaanify-prod",

    subscribeAuth(cb) {
      return subscribe(() => cb(currentUser));
    },

    async signIn(email) {
      currentUser = {
        ...userA,
        email: email.trim() || userA.email,
        needsProfileSetup: false,
      };
      notify();
    },

    async signInWithGoogle() {
      currentUser = {
        ...userA,
        email: userA.email || "account.a@gmail.com",
        emailVerified: true,
        providers: ["google.com"],
        needsProfileSetup: false,
      };
      const dir = directory.get(currentUser.uid);
      if (dir) {
        directory.set(currentUser.uid, {
          ...dir,
          emailVerified: true,
        });
      }
      notify();
    },

    async signUp(fullName, email) {
      currentUser = {
        ...userA,
        displayName: fullName.trim(),
        email: email.trim(),
        providers: ["password"],
        needsProfileSetup: false,
      };
      notify();
    },

    async requestPasswordReset() {
      // No-op in test harness
    },

    async startPhoneSignIn(e164Phone) {
      const err = validatePhoneNumber(e164Phone);
      if (err) throw new Error(err);
      const id = `test_ver_${Date.now()}`;
      pendingPhoneVerification = { id, phone: e164Phone.trim() };
      return id;
    },

    async verifyPhoneCode(verificationId, code) {
      const err = validateOtpCode(code);
      if (err) throw new Error(err);
      if (!pendingPhoneVerification || pendingPhoneVerification.id !== verificationId) {
        throw new Error("Verification session expired. Request a fresh SMS code.");
      }
      if (code.trim() === "000000") {
        throw new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
      }
      currentUser = {
        uid: userA.uid,
        email: "",
        phoneNumber: pendingPhoneVerification.phone,
        displayName: "",
        emailVerified: false,
        providers: ["phone"],
        needsProfileSetup: true,
      };
      pendingPhoneVerification = null;
      notify();
      return { isNewProfile: true };
    },

    async completePhoneOnboarding(displayName, optionalEmail, optionalPassword) {
      if (!currentUser) throw new Error("Sign in with your phone number first.");
      const cleanName = displayName.trim().slice(0, 100);
      if (!cleanName) throw new Error("Enter your display name to continue.");
      const cleanEmail = (optionalEmail ?? "").trim();
      const cleanPass = optionalPassword ?? "";
      if (cleanEmail || cleanPass) {
        if (!cleanEmail) throw new Error("Enter an email address or leave both optional fields empty.");
        if (cleanPass.length < 6) {
          throw new Error("Optional password must be at least 6 characters.");
        }
      }
      const nextProviders = cleanEmail ? ["phone", "password"] : ["phone"];
      currentUser = {
        ...currentUser,
        displayName: cleanName,
        email: cleanEmail,
        providers: nextProviders,
        needsProfileSetup: false,
      };
      profiles.set(currentUser.uid, {
        ...(profiles.get(currentUser.uid) ?? PROFILE_DEFAULTS),
        name: cleanName,
        updatedAtMs: Date.now(),
      });
      notify();
    },

    async linkOptionalEmailPassword(email, password) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const cleanEmail = email.trim();
      if (!cleanEmail) throw new Error("Enter a valid email address.");
      if (password.length < 6) throw new Error("Use a password with at least 6 characters.");
      currentUser = {
        ...currentUser,
        email: cleanEmail,
        emailVerified: false,
        providers: Array.from(new Set([...currentUser.providers, "password"])),
      };
      notify();
    },

    async linkGoogleAccount() {
      if (!currentUser) throw new Error("You must be signed in first.");
      const nextEmail = currentUser.email || "zara.jaanify@gmail.com";
      currentUser = {
        ...currentUser,
        email: nextEmail,
        emailVerified: true,
        providers: Array.from(new Set([...currentUser.providers, "google.com"])),
      };
      const dir = directory.get(currentUser.uid);
      if (dir) {
        directory.set(currentUser.uid, {
          ...dir,
          emailVerified: true,
        });
      }
      notify();
    },

    async sendEmailVerificationLink() {
      if (!currentUser) throw new Error("You must be signed in first.");
      if (!currentUser.email) throw new Error("Add an email address to your account first.");
      // In test mode, leave pending until refreshAuthUser() or verify check
    },

    async getCustomVerificationConfig() {
      return {
        emailConfigured: true,
        emailProvider: "resend",
        phoneConfigured: true,
        phoneProvider: "twilio",
        firebaseAdminConfigured: true,
      };
    },

    async sendEmailVerificationOtp(email) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const targetEmail = (currentUser.email || email || "").trim();
      if (!targetEmail) throw new Error("Enter an email address to verify.");
      if (!currentUser.email) {
        const emailErr = validateEmailAddress(targetEmail);
        if (emailErr) throw new Error(emailErr);
      } else if (currentUser.emailVerified) {
        return { sent: false, alreadyVerified: true, email: targetEmail };
      }
      return {
        sent: true,
        alreadyVerified: false,
        email: targetEmail,
        resendCooldownSec: 30,
        testPreviewCode: "123456",
      };
    },

    async confirmEmailVerificationOtp(code, email) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const targetEmail = (currentUser.email || email || "").trim();
      if (!targetEmail) throw new Error("Enter an email address to verify.");
      if (!currentUser.email) {
        const emailErr = validateEmailAddress(targetEmail);
        if (emailErr) throw new Error(emailErr);
      }
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);
      if (code.trim() !== "123456") {
        throw new Error("Incorrect 6-digit email code. In Test Mode use 123456.");
      }
      currentUser = {
        ...currentUser,
        email: currentUser.email || targetEmail,
        emailVerified: true,
      };
      const dir = directory.get(currentUser.uid);
      if (dir) {
        directory.set(currentUser.uid, {
          ...dir,
          email: currentUser.email,
          emailVerified: true,
          phoneVerified: Boolean(currentUser.phoneNumber),
        });
      }
      notify();
      return { verified: true, email: targetEmail, firebaseAuthSynced: true };
    },

    async sendCustomPhoneOtp(e164Phone) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const cleanPhone = e164Phone.trim();
      const err = validatePhoneNumber(cleanPhone);
      if (err) throw new Error(err);
      return {
        sent: true,
        phone: cleanPhone,
        resendCooldownSec: 30,
        testPreviewCode: "123456",
      };
    },

    async confirmCustomPhoneOtp(e164Phone, code) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const cleanPhone = e164Phone.trim();
      const err = validatePhoneNumber(cleanPhone);
      if (err) throw new Error(err);
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);
      if (code.trim() !== "123456") {
        throw new Error("Incorrect 6-digit SMS code. In Test Mode use 123456.");
      }
      currentUser = {
        ...currentUser,
        phoneNumber: cleanPhone,
        providers: Array.from(new Set([...currentUser.providers, "phone"])),
      };
      const dir = directory.get(currentUser.uid);
      if (dir) {
        directory.set(currentUser.uid, {
          ...dir,
          phone: cleanPhone,
          phoneVerified: true,
          emailVerified: Boolean(currentUser.emailVerified),
        });
      }
      notify();
      return { verified: true, phone: cleanPhone, firebaseAuthSynced: true };
    },

    async refreshAuthUser() {
      if (!currentUser) return null;
      if (currentUser.email) {
        currentUser = { ...currentUser, emailVerified: true };
        const dir = directory.get(currentUser.uid);
        if (dir) {
          directory.set(currentUser.uid, {
            ...dir,
            emailVerified: true,
            phoneVerified: Boolean(currentUser.phoneNumber),
          });
        }
        notify();
      }
      return currentUser;
    },

    async startLinkPhoneNumber(e164Phone) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const err = validatePhoneNumber(e164Phone);
      if (err) throw new Error(err);
      const id = `test_link_phone_${Date.now()}`;
      pendingLinkPhoneVerification = { id, phone: e164Phone.trim() };
      return id;
    },

    async confirmLinkPhoneNumber(verificationId, code) {
      if (!currentUser) throw new Error("You must be signed in first.");
      const err = validateOtpCode(code);
      if (err) throw new Error(err);
      if (!pendingLinkPhoneVerification || pendingLinkPhoneVerification.id !== verificationId) {
        throw new Error("SMS session expired. Request a fresh 6-digit code.");
      }
      if (code.trim() === "000000") {
        throw new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
      }
      const verifiedPhone = pendingLinkPhoneVerification.phone;
      pendingLinkPhoneVerification = null;
      currentUser = {
        ...currentUser,
        phoneNumber: verifiedPhone,
        providers: Array.from(new Set([...currentUser.providers, "phone"])),
      };
      const prof = profiles.get(currentUser.uid) ?? { ...PROFILE_DEFAULTS, name: currentUser.displayName };
      profiles.set(currentUser.uid, { ...prof, phone: verifiedPhone, updatedAtMs: Date.now() });
      const dir = directory.get(currentUser.uid);
      if (dir) directory.set(currentUser.uid, { ...dir, phoneVerified: true });
      notify();
    },

    async logout() {
      currentUser = null;
      notify();
    },

    async deleteAccount(uid, currentPassword, activeCoupleId) {
      const hasPassword = currentUser?.providers.includes("password");
      if (hasPassword && !currentPassword) {
        throw new Error("Enter your current password to confirm deletion.");
      }
      if (activeCoupleId) {
        const couple = couples.get(activeCoupleId);
        if (couple) couples.set(activeCoupleId, { ...couple, active: false, endedAtMs: Date.now() });
      }
      profiles.delete(uid);
      remindersByUser.delete(uid);
      favoritesByUser.delete(uid);
      currentUser = null;
      notify();
    },

    // --- Directory & Direct Chats ---
    async syncDirectoryProfile(uid, profile) {
      const existing = directory.get(uid) ?? {
        uid,
        name: "Jaanify User",
        username: "",
        photo: "",
        bio: "",
        verified: false,
        online: true,
        lastSeenMs: Date.now(),
      };
      directory.set(uid, { ...existing, ...profile, lastSeenMs: Date.now() });
      notify();
    },

    subscribeDirectoryUsers(currentUid, cb) {
      const emit = () => {
        const list = Array.from(directory.values())
          .filter((u) => u.uid !== currentUid)
          .sort((a, b) => {
            if (a.online !== b.online) return a.online ? -1 : 1;
            return a.name.localeCompare(b.name);
          });
        cb(list);
      };
      emit();
      listeners.add(emit);
      return () => listeners.delete(emit);
    },

    async searchUsers(queryText, currentUid) {
      const clean = queryText.trim();
      const all = Array.from(directory.values()).filter((u) => u.uid !== currentUid);
      if (!clean) return all;
      return all.filter((u) => matchDirectoryUserByQuery(u, clean));
    },

    subscribeDirectChats(uid, cb) {
      return subscribe(() => {
        const list = Array.from(directChats.values())
          .filter((c) => c.participants.includes(uid))
          .sort((a, b) => (b.lastMessageAtMs ?? 0) - (a.lastMessageAtMs ?? 0));
        cb(list);
      });
    },

    async openOrCreateDirectChat(currentUid, currentName, currentPhoto, target) {
      const chatId = buildDirectChatId(currentUid, target.uid);
      const existing = directChats.get(chatId);
      if (existing) return existing;
      const chat: DirectChat = {
        id: chatId,
        participants: currentUid < target.uid ? [currentUid, target.uid] : [target.uid, currentUid],
        participantNames: { [currentUid]: currentName, [target.uid]: target.name },
        participantPhotos: { [currentUid]: currentPhoto, [target.uid]: target.photo },
        lastMessageText: "",
        lastMessageAtMs: Date.now(),
        lastMessageAuthor: "",
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy: { [currentUid]: 0, [target.uid]: 0 },
      };
      directChats.set(chatId, chat);
      directMessages.set(chatId, []);
      notify();
      return chat;
    },

    subscribeDirectMessages(chatId, cb) {
      return subscribe(() => cb([...(directMessages.get(chatId) ?? [])]));
    },

    async sendDirectMessage(chatId, authorUid, recipientUid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const list = directMessages.get(chatId) ?? [];
      const created = buildMessageObject("dmsg", authorUid, text, opts);
      directMessages.set(chatId, [...list, created]);
      const chat = directChats.get(chatId);
      if (chat) {
        const preview =
          text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
        directChats.set(chatId, {
          ...chat,
          lastMessageText: preview,
          lastMessageAtMs: created.createdAtMs,
          lastMessageAuthor: authorUid,
          unreadBy: {
            ...chat.unreadBy,
            [recipientUid]: (chat.unreadBy[recipientUid] ?? 0) + 1,
          },
        });
      }
      notify();
    },

    async markDirectChatRead(chatId, uid) {
      const chat = directChats.get(chatId);
      if (!chat) return;
      directChats.set(chatId, {
        ...chat,
        unreadBy: { ...chat.unreadBy, [uid]: 0 },
      });
      notify();
    },

    async toggleDirectChatArchive(chatId, uid, archived) {
      await this.toggleDirectChatFlag(chatId, uid, "archivedBy", archived);
    },

    async toggleDirectChatLock(chatId, uid, locked) {
      await this.toggleDirectChatFlag(chatId, uid, "lockedBy", locked);
    },

    async toggleDirectChatFlag(chatId, uid, field: ChatFlagField, enabled) {
      const chat = directChats.get(chatId);
      if (!chat) return;
      const current = chat[field] ?? [];
      const next = enabled
        ? Array.from(new Set([...current, uid]))
        : current.filter((id) => id !== uid);
      directChats.set(chatId, { ...chat, [field]: next });
      notify();
    },

    // --- Group Chats ---
    subscribeGroupChats(uid, cb) {
      return subscribe(() => {
        const list = Array.from(groupChats.values())
          .filter((g) => g.memberUids.includes(uid))
          .sort(
            (a, b) =>
              (b.lastMessageAtMs ?? b.createdAtMs ?? 0) -
              (a.lastMessageAtMs ?? a.createdAtMs ?? 0)
          );
        cb(list);
      });
    },

    async createGroupChat(params) {
      const nameErr = validateGroupName(params.name);
      if (nameErr) throw new Error(nameErr);
      const uniqueMembers = params.members.filter((m) => m.uid !== params.creatorUid);
      if (uniqueMembers.length === 0) {
        throw new Error("Select at least one member to create a group.");
      }
      const id = nextId("grp");
      const memberUids = [params.creatorUid, ...uniqueMembers.map((m) => m.uid)];
      const memberNames: Record<string, string> = {
        [params.creatorUid]: params.creatorName || "You",
      };
      const memberPhotos: Record<string, string> = {
        [params.creatorUid]: params.creatorPhoto || "",
      };
      const unreadBy: Record<string, number> = { [params.creatorUid]: 0 };
      uniqueMembers.forEach((m) => {
        memberNames[m.uid] = m.name || "Jaanify User";
        memberPhotos[m.uid] = m.photo || "";
        unreadBy[m.uid] = 0;
      });
      const created: GroupChat = {
        id,
        name: params.name.trim(),
        description: (params.description || "").trim().slice(0, 240),
        photo: "",
        createdBy: params.creatorUid,
        adminUids: [params.creatorUid],
        memberUids,
        memberNames,
        memberPhotos,
        lastMessageText: `${params.creatorName || "Someone"} created group "${params.name.trim()}"`,
        lastMessageAtMs: Date.now(),
        lastMessageAuthor: params.creatorUid,
        lastMessageAuthorName: params.creatorName || "You",
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy,
        createdAtMs: Date.now(),
      };
      groupChats.set(id, created);
      groupMessages.set(id, []);
      notify();
      return created;
    },

    subscribeGroupMessages(groupId, cb) {
      return subscribe(() => cb([...(groupMessages.get(groupId) ?? [])]));
    },

    async sendGroupMessage(groupId, authorUid, authorName, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const list = groupMessages.get(groupId) ?? [];
      const created = buildMessageObject("gmsg", authorUid, text, {
        ...opts,
        authorName: authorName || "Member",
      });
      groupMessages.set(groupId, [...list, created]);
      const group = groupChats.get(groupId);
      if (group) {
        const preview =
          text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
        const nextUnread = { ...group.unreadBy };
        group.memberUids.forEach((uid) => {
          if (uid !== authorUid) {
            nextUnread[uid] = (nextUnread[uid] ?? 0) + 1;
          }
        });
        groupChats.set(groupId, {
          ...group,
          lastMessageText: preview,
          lastMessageAtMs: created.createdAtMs,
          lastMessageAuthor: authorUid,
          lastMessageAuthorName: authorName || "Member",
          unreadBy: nextUnread,
        });
      }
      notify();
    },

    async markGroupChatRead(groupId, uid) {
      const group = groupChats.get(groupId);
      if (!group) return;
      groupChats.set(groupId, {
        ...group,
        unreadBy: { ...group.unreadBy, [uid]: 0 },
      });
      notify();
    },

    async toggleGroupFlag(groupId, uid, field: ChatFlagField, enabled) {
      const group = groupChats.get(groupId);
      if (!group) return;
      const current = group[field] ?? [];
      const next = enabled
        ? Array.from(new Set([...current, uid]))
        : current.filter((id) => id !== uid);
      groupChats.set(groupId, { ...group, [field]: next });
      notify();
    },

    async addGroupMember(groupId, member) {
      const group = groupChats.get(groupId);
      if (!group) return;
      if (group.memberUids.includes(member.uid)) return;
      groupChats.set(groupId, {
        ...group,
        memberUids: [...group.memberUids, member.uid],
        memberNames: { ...group.memberNames, [member.uid]: member.name || "Member" },
        memberPhotos: { ...group.memberPhotos, [member.uid]: member.photo || "" },
        unreadBy: { ...group.unreadBy, [member.uid]: 0 },
      });
      notify();
    },

    async leaveGroupChat(groupId, uid) {
      const group = groupChats.get(groupId);
      if (!group) return;
      groupChats.set(groupId, {
        ...group,
        memberUids: group.memberUids.filter((id) => id !== uid),
        adminUids: group.adminUids.filter((id) => id !== uid),
      });
      notify();
    },

    // --- WhatsApp Message Actions ---
    async reactToMessage(scope, threadId, messageId, uid, emoji) {
      const list = getMessageList(scope, threadId);
      setMessageList(
        scope,
        threadId,
        list.map((msg) => {
          if (msg.id !== messageId) return msg;
          const nextReactions = { ...(msg.reactions ?? {}) };
          if (!emoji || nextReactions[uid] === emoji) {
            delete nextReactions[uid];
          } else {
            nextReactions[uid] = emoji;
          }
          return { ...msg, reactions: nextReactions };
        })
      );
      notify();
    },

    async toggleStarMessage(scope, threadId, messageId, uid, starred) {
      const list = getMessageList(scope, threadId);
      setMessageList(
        scope,
        threadId,
        list.map((msg) => {
          if (msg.id !== messageId) return msg;
          const curr = msg.starredBy ?? [];
          const next = starred
            ? Array.from(new Set([...curr, uid]))
            : curr.filter((id) => id !== uid);
          return { ...msg, starredBy: next };
        })
      );
      notify();
    },

    async toggleHideMessage(scope, threadId, messageId, uid, hidden) {
      const list = getMessageList(scope, threadId);
      setMessageList(
        scope,
        threadId,
        list.map((msg) => {
          if (msg.id !== messageId) return msg;
          const curr = msg.hiddenBy ?? [];
          const next = hidden
            ? Array.from(new Set([...curr, uid]))
            : curr.filter((id) => id !== uid);
          return { ...msg, hiddenBy: next };
        })
      );
      notify();
    },

    async markMessagesRead(scope, threadId, uid, messageIds) {
      if (scope === "self" || messageIds.length === 0) return;
      const targets = new Set(messageIds);
      const list = getMessageList(scope, threadId);
      let changed = false;
      const next = list.map((msg) => {
        if (!targets.has(msg.id) || msg.author === uid) return msg;
        const curr = msg.readBy ?? [];
        if (curr.includes(uid)) return msg;
        changed = true;
        return { ...msg, readBy: [...curr, uid] };
      });
      if (changed) {
        setMessageList(scope, threadId, next);
        notify();
      }
    },

    async deleteMessage(scope, threadId, messageId, uid, forEveryone) {
      const list = getMessageList(scope, threadId);
      setMessageList(
        scope,
        threadId,
        list.map((msg) => {
          if (msg.id !== messageId) return msg;
          if (forEveryone) {
            return {
              ...msg,
              text: "",
              imageUrl: undefined,
              audioUrl: undefined,
              deletedForEveryone: true,
            };
          }
          const curr = msg.deletedFor ?? [];
          return {
            ...msg,
            deletedFor: Array.from(new Set([...curr, uid])),
          };
        })
      );
      notify();
    },

    async editMessage(scope, threadId, messageId, uid, newText) {
      const err = validateMessageText(newText, false);
      if (err) throw new Error(err);
      const list = getMessageList(scope, threadId);
      setMessageList(
        scope,
        threadId,
        list.map((msg) =>
          msg.id === messageId && msg.author === uid
            ? { ...msg, text: newText.trim(), editedAtMs: Date.now() }
            : msg
        )
      );
      notify();
    },

    // --- Self Messages ---
    subscribeSelfMessages(uid, cb) {
      return subscribe(() => cb([...(selfMessages.get(uid) ?? [])]));
    },

    async sendSelfMessage(uid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      const list = selfMessages.get(uid) ?? [];
      selfMessages.set(uid, [...list, buildMessageObject("self", uid, text, opts)]);
      notify();
    },

    // --- Calls (Direct & Group) ---
    subscribeCalls(uid, cb) {
      return subscribe(() => {
        const list = Array.from(calls.values())
          .filter((c) => c.participants.includes(uid))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        cb(list);
      });
    },

    async startCall(params) {
      const id = nextId("call");
      const participants = Array.from(
        new Set([params.callerUid, params.calleeUid, ...(params.extraParticipantUids ?? [])])
      ).filter(Boolean);
      if (participants.length < 2) {
        throw new Error("A call requires at least one other participant.");
      }
      const record: CallRecord = {
        id,
        participants,
        callerUid: params.callerUid,
        callerName: params.callerName,
        callerPhoto: params.callerPhoto,
        calleeUid: params.calleeUid,
        calleeName: params.calleeName,
        calleePhoto: params.calleePhoto,
        callType: params.callType,
        status: "ringing",
        isGroupCall: Boolean(params.isGroupCall),
        groupId: params.groupId,
        groupName: params.groupName,
        offer: params.offer,
        createdAtMs: Date.now(),
        durationSec: 0,
      };
      calls.set(id, record);
      callCandidates.set(id, []);
      notify();
      return record;
    },

    async answerCall(callId, answer) {
      const rec = calls.get(callId);
      if (!rec) return;
      calls.set(callId, { ...rec, status: "active", answer, startedAtMs: Date.now() });
      notify();
    },

    async endCall(callId, durationSec) {
      const rec = calls.get(callId);
      if (!rec) return;
      calls.set(callId, {
        ...rec,
        status: durationSec > 0 ? "ended" : "missed",
        durationSec: Math.max(0, Math.round(durationSec)),
        endedAtMs: Date.now(),
      });
      notify();
    },

    async declineCall(callId, missed = false) {
      const rec = calls.get(callId);
      if (!rec) return;
      calls.set(callId, { ...rec, status: missed ? "missed" : "declined", endedAtMs: Date.now() });
      notify();
    },

    async addCallIceCandidate(callId, senderUid, candidateJson) {
      const list = callCandidates.get(callId) ?? [];
      callCandidates.set(callId, [
        ...list,
        { id: nextId("ice"), senderUid, candidate: candidateJson },
      ]);
      notify();
    },

    subscribeCallCandidates(callId, cb) {
      return subscribe(() => cb([...(callCandidates.get(callId) ?? [])]));
    },

    // --- Pairing & Mutual Consent Separation ---
    subscribeMembership(uid, cb) {
      return subscribe(() => cb(memberships.get(uid) ?? null));
    },

    subscribeCouple(coupleId, cb) {
      return subscribe(() => cb(couples.get(coupleId) ?? null));
    },

    subscribeIncomingInvites(uid, cb) {
      return subscribe(() => cb([...(incomingInvites.get(uid) ?? [])]));
    },

    subscribeOutgoingInvites(uid, cb) {
      return subscribe(() => cb([...(outgoingInvites.get(uid) ?? [])]));
    },

    async sendInvitation(senderUid, recipientUid) {
      const to = recipientUid.trim();
      if (!isValidAccountId(to) || to === senderUid) {
        throw new Error("Enter your partner’s valid account ID.");
      }
      const list = outgoingInvites.get(senderUid) ?? [];
      if (!list.some((item) => item.recipientUid === to)) {
        outgoingInvites.set(senderUid, [...list, { recipientUid: to, createdAtMs: Date.now() }]);
      }
      notify();
    },

    async cancelOutgoingInvitation(senderUid, recipientUid) {
      outgoingInvites.set(
        senderUid,
        (outgoingInvites.get(senderUid) ?? []).filter((item) => item.recipientUid !== recipientUid)
      );
      notify();
    },

    async acceptInvitation(recipientUid, senderUid) {
      const id = nextId("couple");
      couples.set(id, {
        id,
        first: senderUid,
        second: recipientUid,
        active: true,
        startDate: dateText(),
        createdAtMs: Date.now(),
      });
      memberships.set(senderUid, { coupleId: id });
      memberships.set(recipientUid, { coupleId: id });
      incomingInvites.set(
        recipientUid,
        (incomingInvites.get(recipientUid) ?? []).filter((i) => i.senderUid !== senderUid)
      );
      messagesByCouple.set(id, []);
      entriesByCouple.set(id, { dates: [], memories: [], wishlist: [], goals: [], notes: [] });
      notify();
    },

    async declineInvitation(recipientUid, senderUid) {
      incomingInvites.set(
        recipientUid,
        (incomingInvites.get(recipientUid) ?? []).filter((i) => i.senderUid !== senderUid)
      );
      notify();
    },

    async disconnectCouple(coupleId) {
      const existing = couples.get(coupleId);
      if (existing) {
        couples.set(coupleId, { ...existing, active: false, endedAtMs: Date.now() });
      }
      notify();
    },

    subscribeSeparationRequest(coupleId, cb) {
      return subscribe(() => cb(separationRequests.get(coupleId) ?? null));
    },

    async sendSeparationRequest(coupleId, requestedByUid) {
      separationRequests.set(coupleId, {
        coupleId,
        requestedBy: requestedByUid,
        status: "pending",
        createdAtMs: Date.now(),
        expiresAtMs: Date.now() + 7 * 86_400_000,
        respondedBy: null,
        respondedAtMs: null,
      });
      notify();
    },

    async approveSeparationRequest(coupleId, responderUid) {
      const req = separationRequests.get(coupleId);
      if (req) {
        separationRequests.set(coupleId, {
          ...req,
          status: "approved",
          respondedBy: responderUid,
          respondedAtMs: Date.now(),
        });
      }
      const existing = couples.get(coupleId);
      if (existing) {
        couples.set(coupleId, { ...existing, active: false, endedAtMs: Date.now() });
      }
      notify();
    },

    async declineSeparationRequest(coupleId, responderUid) {
      const req = separationRequests.get(coupleId);
      if (req) {
        separationRequests.set(coupleId, {
          ...req,
          status: "declined",
          respondedBy: responderUid,
          respondedAtMs: Date.now(),
        });
      }
      notify();
    },

    async cancelSeparationRequest(coupleId) {
      separationRequests.set(coupleId, null);
      notify();
    },

    // --- Profile, Verification & Privacy Settings ---
    subscribeProfile(uid, cb) {
      return subscribe(() => {
        const p = profiles.get(uid) ?? null;
        if (!p) {
          cb(null);
          return;
        }
        if (currentUser && uid !== currentUser.uid && !p.shared) {
          cb(null);
          return;
        }
        cb({ ...p });
      });
    },

    async saveProfile(uid, profile) {
      const err = validateProfile(profile);
      if (err) throw new Error(err);
      const cleanUsername = normalizeUsername(profile.username || "");
      profiles.set(uid, { ...profile, username: cleanUsername, updatedAtMs: Date.now() });
      const dir = directory.get(uid);
      if (dir) {
        directory.set(uid, {
          ...dir,
          name: profile.name.trim() || dir.name,
          username: cleanUsername || dir.username,
          photo: profile.photo,
          bio: profile.bio,
        });
      }
      notify();
    },

    async getIdToken(_forceRefresh = false) {
      return currentUser ? `test-token-${currentUser.uid}` : null;
    },

    subscribeEntitlement(uid, cb) {
      return subscribe(() => cb(entitlements.get(uid) ?? null));
    },

    subscribeVerification(uid, cb) {
      return subscribe(() => cb(verifications.get(uid) ?? null));
    },

    async submitVerification(uid, idDocType, idDocPreview, selfiePreview, applicantSnapshot) {
      verifications.set(uid, {
        uid,
        status: "pending",
        idDocType,
        idDocPreview,
        selfiePreview,
        submittedAtMs: Date.now(),
        applicantName: applicantSnapshot?.name ?? currentUser?.displayName ?? "Jaanify User",
        applicantEmail: applicantSnapshot?.email ?? currentUser?.email ?? "",
        applicantPhone: applicantSnapshot?.phone ?? currentUser?.phoneNumber ?? "",
        emailVerified: Boolean(applicantSnapshot?.emailVerified ?? currentUser?.emailVerified),
        phoneVerified: Boolean(applicantSnapshot?.phoneVerified ?? Boolean(currentUser?.phoneNumber)),
        reviewedAtMs: null,
        reviewedBy: "",
        reviewNote: "",
      });
      notify();
    },

    subscribeAllVerifications(cb) {
      return subscribe(() => {
        const list = Array.from(verifications.values()).sort((a, b) => {
          const rank = { pending: 0, rejected: 1, unverified: 2, verified: 3 } as const;
          const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
          if (diff !== 0) return diff;
          return (b.submittedAtMs ?? 0) - (a.submittedAtMs ?? 0);
        });
        cb(list);
      });
    },

    async reviewVerification(targetUid, decision, reviewNote = "", reviewerEmail = "") {
      const existing = verifications.get(targetUid);
      if (!existing) throw new Error("Applicant verification record not found.");
      const cleanNote = reviewNote.trim().slice(0, 400);
      if (decision === "rejected" && cleanNote.length < 3) {
        throw new Error("Enter a brief reason before rejecting a KYC request.");
      }
      verifications.set(targetUid, {
        ...existing,
        uid: targetUid,
        status: decision,
        reviewNote: cleanNote,
        reviewedBy: reviewerEmail || currentUser?.email || "Admin",
        reviewedAtMs: Date.now(),
      });
      const dir = directory.get(targetUid);
      if (dir) directory.set(targetUid, { ...dir, verified: decision === "verified" });
      notify();
    },

    subscribePrivacySettings(uid, cb) {
      return subscribe(() =>
        cb({ ...DEFAULT_PRIVACY_SETTINGS, ...(privacySettings.get(uid) ?? {}) })
      );
    },

    async savePrivacySettings(uid, settings) {
      privacySettings.set(uid, { ...DEFAULT_PRIVACY_SETTINGS, ...settings });
      notify();
    },

    // --- Partner Chat ---
    subscribeMessages(coupleId, cb) {
      return subscribe(() => cb([...(messagesByCouple.get(coupleId) ?? [])]));
    },

    async sendMessage(coupleId, authorUid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const list = messagesByCouple.get(coupleId) ?? [];
      messagesByCouple.set(coupleId, [...list, buildMessageObject("msg", authorUid, text, opts)]);
      notify();
    },

    // --- Couple Space ---
    subscribeCoupleEntries(coupleId, section, cb) {
      return subscribe(() => {
        const bucket = entriesByCouple.get(coupleId)?.[section] ?? [];
        cb([...bucket].sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)));
      });
    },

    async createCoupleEntry(coupleId, section, authorUid, payload) {
      const map = entriesByCouple.get(coupleId) ?? {
        dates: [],
        memories: [],
        wishlist: [],
        goals: [],
        notes: [],
      };
      const nowMs = Date.now();
      const created: CoupleEntry = {
        id: nextId(section),
        title: String(payload.title ?? ""),
        description: String(payload.description ?? ""),
        author: authorUid,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
        ...(payload as Partial<CoupleEntry>),
      };
      map[section] = [created, ...(map[section] ?? [])];
      entriesByCouple.set(coupleId, map);
      notify();
    },

    async updateCoupleEntry(coupleId, section, entryId, _expected, changes) {
      const map = entriesByCouple.get(coupleId);
      if (!map) return;
      map[section] = (map[section] ?? []).map((item) =>
        item.id === entryId
          ? { ...item, ...(changes as Partial<CoupleEntry>), updatedAtMs: Date.now() }
          : item
      );
      notify();
    },

    async deleteCoupleEntry(coupleId, section, entryId) {
      const map = entriesByCouple.get(coupleId);
      if (!map) return;
      map[section] = (map[section] ?? []).filter((item) => item.id !== entryId);
      notify();
    },

    // --- Reminders & Favorites ---
    subscribeReminders(uid, cb) {
      return subscribe(() =>
        cb([...(remindersByUser.get(uid) ?? [])].sort((a, b) => a.whenMs - b.whenMs))
      );
    },

    async createReminder(uid, payload) {
      const nowMs = Date.now();
      const list = remindersByUser.get(uid) ?? [];
      remindersByUser.set(uid, [
        ...list,
        { id: nextId("rem"), ...payload, author: uid, createdAtMs: nowMs, updatedAtMs: nowMs },
      ]);
      notify();
    },

    async updateReminder(uid, reminderId, _expected, changes) {
      remindersByUser.set(
        uid,
        (remindersByUser.get(uid) ?? []).map((item) =>
          item.id === reminderId ? { ...item, ...changes, updatedAtMs: Date.now() } : item
        )
      );
      notify();
    },

    async deleteReminder(uid, reminderId) {
      remindersByUser.set(
        uid,
        (remindersByUser.get(uid) ?? []).filter((item) => item.id !== reminderId)
      );
      notify();
    },

    subscribeFavorites(uid, cb) {
      return subscribe(() => cb([...(favoritesByUser.get(uid) ?? [])]));
    },

    async toggleFavoriteNote(uid, coupleId, noteId, isCurrentlyFavorite) {
      const list = favoritesByUser.get(uid) ?? [];
      favoritesByUser.set(
        uid,
        isCurrentlyFavorite
          ? list.filter((item) => item.noteId !== noteId)
          : [...list, { noteId, coupleId, createdAtMs: Date.now() }]
      );
      notify();
    },

    async submitSupportTicket(_uid, category, subject, message) {
      const err = validateSupportTicket(subject, message, category);
      if (err) throw new Error(err);
    },
  };
}
