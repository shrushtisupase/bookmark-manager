// Utility functions for dynamic greetings

export const getGreeting = (name: string): string => {
  const hour = new Date().getHours();
  const firstName = name.split(' ')[0];

  if (hour < 12) {
    return `Good morning, ${firstName}!`;
  } else if (hour < 17) {
    return `Good afternoon, ${firstName}!`;
  } else {
    return `Good evening, ${firstName}!`;
  }
};

export const getMotivationalMessage = (): string => {
  const messages = [
    "Ready to organize your web?",
    "What are you bookmarking today?",
    "Let's make your browsing more productive!",
    "Time to save some great content!",
    "Your bookmarks are waiting for you!",
    "Ready to discover something new?",
    "Let's build your knowledge base!",
    "What's inspiring you today?",
  ];

  const randomIndex = Math.floor(Math.random() * messages.length);
  return messages[randomIndex];
};

export const getTimeBasedMessage = (): string => {
  const hour = new Date().getHours();

  if (hour < 6) {
    return "Early bird! Ready to start your day?";
  } else if (hour < 12) {
    return "Morning productivity mode activated!";
  } else if (hour < 14) {
    return "Lunch break browsing time!";
  } else if (hour < 18) {
    return "Afternoon inspiration session!";
  } else if (hour < 22) {
    return "Evening wind-down with some great content!";
  } else {
    return "Late night discovery time!";
  }
};
