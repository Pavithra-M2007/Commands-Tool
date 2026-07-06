// App Utilities Module - CyberTools
// Shared functions for history management, file operations, danger detection, and command explanations

/**
 * Save a command to history
 * @param {Object} entry - History entry object
 * @param {number} entry.id - Timestamp ID
 * @param {string} entry.user - Username
 * @param {string} entry.tool - Tool name ('nmap'|'gobuster')
 * @param {string} entry.command - Generated command string
 * @param {Object} entry.optionsJSON - Snapshot of options
 * @param {string|null} entry.title - Optional title
 * @param {string} entry.format - File format ('sh'|'txt')
 * @param {number} entry.timestamp - Timestamp in milliseconds
 */
function saveHistoryEntry(entry) {
  const history = JSON.parse(localStorage.getItem('ct_hist_v1') || '[]');
  history.unshift(entry); // Add to beginning (newest first)
  localStorage.setItem('ct_hist_v1', JSON.stringify(history));
}

/**
 * Load history entries for a specific user
 * @param {string} username - Username to filter by
 * @returns {Array} Array of history entries
 */
function loadHistoryForUser(username) {
  const history = JSON.parse(localStorage.getItem('ct_hist_v1') || '[]');
  return history.filter(entry => entry.user === username);
}

/**
 * Delete a history entry by ID
 * @param {number} id - Entry ID (timestamp)
 */
function deleteHistoryEntry(id) {
  const history = JSON.parse(localStorage.getItem('ct_hist_v1') || '[]');
  const filtered = history.filter(entry => entry.id !== id);
  localStorage.setItem('ct_hist_v1', JSON.stringify(filtered));
}

/**
 * Download a command file with header and command
 * @param {Object} headerObj - Header information
 * @param {string} command - Command string
 * @param {string} filename - Filename for download
 */
function downloadCommandFile(headerObj, command, filename) {
  let content = '';
  
  // Determine if it's a shell script or text file
  const isShellScript = filename.endsWith('.sh');
  
  if (isShellScript) {
    content += '#!/bin/bash\n';
    content += `# ${headerObj.project}\n`;
    content += `# Tool: ${headerObj.tool}\n`;
    content += `# User: ${headerObj.user}\n`;
    content += `# Timestamp: ${headerObj.timestamp}\n`;
    
    if (headerObj.warning) {
      content += `# WARNING: ${headerObj.warning}\n`;
    }
    
    content += '#\n';
    content += `# ${headerObj.responsibleUse}\n`;
    content += '\n';
    content += command + '\n';
  } else {
    content += `${headerObj.project}\n`;
    content += `Tool: ${headerObj.tool}\n`;
    content += `User: ${headerObj.user}\n`;
    content += `Timestamp: ${headerObj.timestamp}\n\n`;
    
    if (headerObj.warning) {
      content += `WARNING: ${headerObj.warning}\n\n`;
    }
    
    content += `${headerObj.responsibleUse}\n\n`;
    content += `Command:\n${command}\n`;
  }
  
  // Create blob and download
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copy command with explanation to clipboard
 * @param {Object} headerObj - Header information
 * @param {Array<string>} explanationBullets - Array of explanation lines
 * @param {string} command - Command string
 */
function copyCommandExplanation(headerObj, explanationBullets, command) {
  let content = '';
  
  content += `${headerObj.project}\n`;
  content += `Tool: ${headerObj.tool}\n`;
  content += `User: ${headerObj.user}\n`;
  content += `Timestamp: ${headerObj.timestamp}\n\n`;
  
  content += 'Explanation:\n';
  explanationBullets.forEach(bullet => {
    content += `  • ${bullet}\n`;
  });
  
  content += `\nCommand:\n${command}\n\n`;
  content += `Responsible use: ${headerObj.responsibleUse}\n`;
  
  navigator.clipboard.writeText(content).then(() => {
    showNotification('Copied command with explanation to clipboard!', 'success');
  }).catch(err => {
    console.error('Failed to copy:', err);
    showNotification('Failed to copy to clipboard', 'error');
  });
}

/**
 * Detect dangerous flags in command
 * @param {string} cmd - Command string
 * @returns {boolean} True if dangerous flags detected
 */
function detectDanger(cmd) {
  const dangerousPatterns = [
    '-A',
    '--script=exploit',
    '-sS',
    '-sU',
    '-f',
    '-D',
    '--script-exec',
    '-Pn',
    '--osscan-guess',
    '--data-length'
  ];
  
  return dangerousPatterns.some(pattern => cmd.includes(pattern));
}

/**
 * Generate explanation bullets for a command
 * @param {string} tool - Tool name
 * @param {string} cmd - Command string
 * @returns {Array<string>} Array of explanation bullet points
 */
function generateExplanation(tool, cmd) {
  const bullets = [];
  
  if (tool === 'nmap') {
    // Scan type explanations
    if (cmd.includes('-sS')) bullets.push('TCP SYN scan (stealth scan, requires root)');
    if (cmd.includes('-sT')) bullets.push('TCP connect scan (full connection)');
    if (cmd.includes('-sU')) bullets.push('UDP scan (slower, may require root)');
    if (cmd.includes('-sN')) bullets.push('TCP NULL scan (stealthy, firewall evasion)');
    if (cmd.includes('-sF')) bullets.push('TCP FIN scan (stealthy, firewall evasion)');
    if (cmd.includes('-sX')) bullets.push('TCP Xmas scan (stealthy, firewall evasion)');
    if (cmd.includes('-sA')) bullets.push('TCP ACK scan (mapping firewall rules)');
    if (cmd.includes('-sV')) bullets.push('Version detection (identifies service versions)');
    if (cmd.includes('-O')) bullets.push('OS detection (identifies operating system)');
    if (cmd.includes('-A')) bullets.push('Aggressive scan (OS, version, script, traceroute)');
    
    // Discovery
    if (cmd.includes('-Pn')) bullets.push('Skip host discovery (treat all hosts as online)');
    if (cmd.includes('-sn')) bullets.push('Ping scan only (no port scan)');
    
    // Port options
    if (cmd.includes('-p-')) bullets.push('Scan all 65535 ports');
    else if (cmd.includes('-p')) bullets.push('Scan specified ports');
    if (cmd.includes('--top-ports')) bullets.push('Scan most common ports');
    
    // Timing
    const timingMatch = cmd.match(/-T([0-5])/);
    if (timingMatch) {
      const timingNames = ['Paranoid', 'Sneaky', 'Polite', 'Normal', 'Aggressive', 'Insane'];
      bullets.push(`Timing template: T${timingMatch[1]} (${timingNames[parseInt(timingMatch[1])]})`);
    }
    
    // Scripts
    if (cmd.includes('--script')) bullets.push('Running NSE scripts for advanced scanning');
    if (cmd.includes('--script=vuln')) bullets.push('Running vulnerability detection scripts');
    
    // Output
    if (cmd.includes('-oN')) bullets.push('Save output in normal format');
    if (cmd.includes('-oX')) bullets.push('Save output in XML format');
    if (cmd.includes('-oG')) bullets.push('Save output in greppable format');
    
    // Evasion
    if (cmd.includes('-f')) bullets.push('Fragment packets (evasion technique)');
    if (cmd.includes('-D')) bullets.push('Using decoy addresses');
    if (cmd.includes('--source-port')) bullets.push('Spoofing source port');
    
  } else if (tool === 'gobuster') {
    // Mode
    if (cmd.includes('dir')) bullets.push('Directory/file enumeration mode');
    if (cmd.includes('dns')) bullets.push('DNS subdomain enumeration mode');
    if (cmd.includes('vhost')) bullets.push('Virtual host enumeration mode');
    
    // Options
    if (cmd.includes('-w')) bullets.push('Using specified wordlist');
    if (cmd.includes('-u')) bullets.push('Target URL specified');
    if (cmd.includes('-x')) bullets.push('Searching for specific file extensions');
    if (cmd.includes('-t')) {
      const threadsMatch = cmd.match(/-t\s+(\d+)/);
      if (threadsMatch) {
        bullets.push(`Using ${threadsMatch[1]} concurrent threads`);
      }
    }
    if (cmd.includes('-k')) bullets.push('Skip SSL certificate verification');
    if (cmd.includes('-r')) bullets.push('Follow redirects');
  }
  
  // If no specific flags found, add a generic message
  if (bullets.length === 0) {
    bullets.push(`Basic ${tool} scan with default options`);
  }
  
  // Limit to 8 bullets max
  return bullets.slice(0, 8);
}

/**
 * Show a notification message
 * @param {string} message - Message to display
 * @param {string} type - Type: 'success', 'error', 'info'
 */
function showNotification(message, type = 'info') {
  // Simple notification system
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? 'var(--green)' : type === 'error' ? 'var(--red)' : 'var(--cyan)'};
    color: var(--bg-primary);
    padding: 1rem 1.5rem;
    border-radius: var(--radius-md);
    box-shadow: 0 0 20px rgba(0, 255, 255, 0.4);
    z-index: 10000;
    font-weight: 600;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Add simple animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);

/**
 * Format timestamp to readable date string
 * @param {number} timestamp - Timestamp in milliseconds
 * @returns {string} Formatted date string
 */
function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Set entry to load on target tool page
 * @param {number} id - Entry ID
 * @param {string} tool - Tool name
 * @param {Object} optionsJSON - Options snapshot
 */
function setLoadEntry(id, tool, optionsJSON) {
  localStorage.setItem('ct_load_entry', JSON.stringify({ id, tool, optionsJSON }));
}

/**
 * Get and clear load entry
 * @param {string} expectedTool - Expected tool name to match
 * @returns {Object|null} Load entry or null
 */
function getAndClearLoadEntry(expectedTool) {
  const loadEntry = localStorage.getItem('ct_load_entry');
  if (!loadEntry) return null;
  
  try {
    const parsed = JSON.parse(loadEntry);
    if (parsed.tool === expectedTool) {
      localStorage.removeItem('ct_load_entry');
      return parsed;
    }
  } catch (e) {
    console.error('Failed to parse load entry:', e);
    localStorage.removeItem('ct_load_entry');
  }
  
  return null;
}
