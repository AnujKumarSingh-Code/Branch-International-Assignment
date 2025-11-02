const natural = require('natural');
const tokenizer = new natural.WordTokenizer();

// Keywords and phrases that indicate urgency
const URGENCY_KEYWORDS = {
  critical: {
    keywords: [
      'urgent', 'emergency', 'immediately', 'asap', 'critical', 'stuck',
      'blocked', 'cant access', 'cannot access', 'locked out', 'suspended',
      'fraud', 'unauthorized', 'scam', 'hack', 'stolen'
    ],
    weight: 10
  },
  high: {
    keywords: [
      'loan approval', 'when will', 'disbursed', 'disburse', 'approve',
      'rejected', 'denied', 'deadline', 'due date', 'overdue', 'late fee',
      'default', 'repay', 'payment failed', 'error', 'issue', 'problem',
      'waiting', 'still waiting', 'havent received', 'not received'
    ],
    weight: 7
  },
  medium: {
    keywords: [
      'update', 'change', 'modify', 'help', 'need', 'want', 'how to',
      'question', 'clarify', 'confirm', 'check', 'status', 'review',
      'application', 'loan', 'payment', 'balance', 'account'
    ],
    weight: 4
  },
  low: {
    keywords: [
      'thank', 'thanks', 'info', 'information', 'query', 'general',
      'understand', 'know more', 'details'
    ],
    weight: 1
  }
};

// Loan-related categories for better context
const LOAN_CATEGORIES = {
  loan_approval: ['approval', 'approve', 'approved', 'when will', 'disbursed', 'disburse'],
  loan_rejection: ['rejected', 'denied', 'denial', 'why was', 'not approved'],
  payment_issue: ['payment', 'pay', 'paid', 'overdue', 'late', 'deadline', 'due date'],
  account_issue: ['account', 'access', 'login', 'password', 'locked', 'suspended'],
  loan_extension: ['extension', 'extend', 'delay', 'cant pay', 'cannot pay', 'difficult'],
  general_inquiry: ['how', 'what', 'info', 'information', 'help']
};

function calculateUrgencyScore(messageBody) {
  const text = messageBody.toLowerCase();
  const tokens = tokenizer.tokenize(text);
  
  let score = 0;
  let matchedKeywords = [];
  let category = 'general_inquiry';

  // Check for urgency keywords
  Object.entries(URGENCY_KEYWORDS).forEach(([level, data]) => {
    data.keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        score += data.weight;
        matchedKeywords.push({ keyword, level, weight: data.weight });
      }
    });
  });

  // Detect category
  let maxCategoryMatches = 0;
  Object.entries(LOAN_CATEGORIES).forEach(([cat, keywords]) => {
    let matches = 0;
    keywords.forEach(keyword => {
      if (text.includes(keyword)) matches++;
    });
    if (matches > maxCategoryMatches) {
      maxCategoryMatches = matches;
      category = cat;
    }
  });

  // Additional heuristics
  // Questions marks might indicate urgency
  const questionMarks = (text.match(/\?/g) || []).length;
  if (questionMarks > 1) score += 2;

  // Exclamation marks indicate emotion/urgency
  const exclamationMarks = (text.match(/!/g) || []).length;
  score += exclamationMarks * 1.5;

  // ALL CAPS words indicate urgency
  const capsWords = messageBody.match(/\b[A-Z]{3,}\b/g) || [];
  score += capsWords.length * 2;

  // Repeated punctuation
  if (/[!?]{2,}/.test(text)) score += 3;

  // Negative sentiment words
  const negativeWords = ['cant', 'cannot', 'wont', 'dont', 'never', 'no', 'not', 'bad', 'terrible', 'awful', 'worst'];
  negativeWords.forEach(word => {
    if (text.includes(word)) score += 1;
  });

  // Time-sensitive language
  if (/(today|now|asap|urgent|immediately|tomorrow)/.test(text)) {
    score += 5;
  }

  // Normalize score to 0-100
  const normalizedScore = Math.min(100, score * 2);

  // Determine urgency level
  let urgencyLevel;
  if (normalizedScore >= 70) urgencyLevel = 'critical';
  else if (normalizedScore >= 40) urgencyLevel = 'high';
  else if (normalizedScore >= 20) urgencyLevel = 'medium';
  else urgencyLevel = 'low';

  return {
    score: normalizedScore,
    level: urgencyLevel,
    category,
    matchedKeywords: matchedKeywords.slice(0, 5) // Top 5 matches
  };
}

function analyzeMessage(message) {
  const urgency = calculateUrgencyScore(message.message_body);
  return {
    ...message,
    urgency_score: urgency.score,
    urgency_level: urgency.level,
    category: urgency.category
  };
}

module.exports = {
  calculateUrgencyScore,
  analyzeMessage
};  