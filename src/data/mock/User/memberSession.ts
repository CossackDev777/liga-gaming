export interface Session {
  session_id: string;
  ip_address: string;
  user_agent: string;
  device_info: {
    browser: string;
    browser_version: string;
    os: string;
    os_version: string;
    device: string;
  };
  location: {
    country: string;
    city: string;
  };
  created_at: number;
  last_activity: number;
  expires_at: number;
  is_mobile: boolean;
  is_suspicious: boolean;
}

type SessionStore = Record<string, Session[]>;

const mockSessionStore: SessionStore = {};

export function getMockSessions(userId: string): Session[] {
  if (!mockSessionStore[userId]) {
    const now = Math.floor(Date.now() / 1000);
    
    mockSessionStore[userId] = [
      {
        session_id: `sess-${userId}-mobile-1`, 
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1",
        device_info: {
          browser: "Safari",
          browser_version: "14.1.2",
          os: "iOS",
          os_version: "14.7.1",
          device: "Mobile",
        },
        location: { country: "Philippines", city: "Manila" },
        created_at: now - 3600,
        last_activity: now - 600,
        expires_at: now + 3600,
        is_mobile: true,
        is_suspicious: false,
      },
      {
        session_id: `sess-${userId}-desktop-1`, 
        ip_address: "10.0.0.50",
        user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36",
        device_info: {
          browser: "Chrome",
          browser_version: "96.0.4664.110",
          os: "Windows",
          os_version: "10",
          device: "Desktop",
        },
        location: { country: "Philippines", city: "Manila" },
        created_at: now - 86400,
        last_activity: now - 1800,
        expires_at: now + 1000,
        is_mobile: false,
        is_suspicious: true,
      },
      {
        session_id: `sess-${userId}-mac-1`, 
        ip_address: "203.177.12.45",
        user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        device_info: {
          browser: "Chrome",
          browser_version: "91.0.4472.124",
          os: "macOS",
          os_version: "10.15.7",
          device: "Desktop",
        },
        location: { country: "Philippines", city: "Quezon City" },
        created_at: now - 7200,
        last_activity: now - 300,
        expires_at: now + 7200,
        is_mobile: false,
        is_suspicious: false,
      },
    ];
    
  }
  
  return mockSessionStore[userId];
}

export function terminateSession(userId: string, sessionId: string): Session | null {
  const sessions = getMockSessions(userId);
  
  const index = sessions.findIndex((s) => s.session_id === sessionId);
  if (index === -1) {
    return null;
  }
  
  const terminatedSession = sessions.splice(index, 1)[0];
  return terminatedSession;
}

export function terminateAllSessions(userId: string): number {
  const count = getMockSessions(userId).length;
  delete mockSessionStore[userId];
  return count;
}