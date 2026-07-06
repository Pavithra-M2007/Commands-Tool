// Gobuster Builder Module - CyberTools

// Current command state
let currentCommand = '';

/**
 * Initialize Gobuster builder
 */
function gobusterInit() {
  // Add change listeners to all inputs
  const inputs = document.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.addEventListener('change', buildCommand);
    if (input.type === 'text' || input.type === 'number') {
      input.addEventListener('input', buildCommand);
    }
  });
  
  // Mode change listener to show/hide mode-specific options
  document.getElementById('mode').addEventListener('change', updateModeOptions);
  
  // Check for load entry from history
  const loadEntry = getAndClearLoadEntry('gobuster');
  if (loadEntry && loadEntry.optionsJSON) {
    restoreFromSnapshot(loadEntry.optionsJSON);
  }
  
  // Initial build
  buildCommand();
}

/**
 * Update visible options based on selected mode
 */
function updateModeOptions() {
  const mode = document.getElementById('mode').value;
  const dirOptions = document.getElementById('dir-options');
  const dnsOptions = document.getElementById('dns-options');
  
  if (mode === 'dir' || mode === 'vhost') {
    dirOptions.style.display = 'block';
    dnsOptions.style.display = 'none';
  } else if (mode === 'dns') {
    dirOptions.style.display = 'none';
    dnsOptions.style.display = 'block';
  }
  
  buildCommand();
}

/**
 * Build the gobuster command from current options
 */
function buildCommand() {
  const mode = document.getElementById('mode').value;
  const target = document.getElementById('target').value.trim();
  const wordlist = document.getElementById('wordlist').value.trim();
  
  if (!target || !wordlist) {
    document.getElementById('command-preview').textContent = 'Enter target and wordlist to generate command';
    currentCommand = '';
    return;
  }
  
  let cmd = `gobuster ${mode}`;
  
  // Target (different flags for different modes)
  if (mode === 'dir' || mode === 'vhost') {
    cmd += ` -u ${target}`;
  } else if (mode === 'dns') {
    cmd += ` -d ${target}`;
  }
  
  // Wordlist
  cmd += ` -w ${wordlist}`;
  
  // Directory/VHost specific options
  if (mode === 'dir' || mode === 'vhost') {
    const extensions = document.getElementById('extensions').value.trim();
    if (extensions) cmd += ` -x ${extensions}`;
    
    const statusCodes = document.getElementById('status-codes').value.trim();
    if (statusCodes) cmd += ` -s ${statusCodes}`;
    
    const excludeStatus = document.getElementById('exclude-status').value.trim();
    if (excludeStatus) cmd += ` -b ${excludeStatus}`;
    
    if (document.getElementById('follow-redirects').checked) cmd += ' -r';
    if (document.getElementById('expanded').checked) cmd += ' -e';
    if (document.getElementById('skip-tls').checked) cmd += ' -k';
  }
  
  // DNS specific options
  if (mode === 'dns') {
    const dnsServer = document.getElementById('dns-server').value.trim();
    if (dnsServer) cmd += ` -r ${dnsServer}`;
    
    if (document.getElementById('show-cname').checked) cmd += ' -c';
    if (document.getElementById('show-ips').checked) cmd += ' -i';
  }
  
  // Performance options
  const threads = document.getElementById('threads').value.trim();
  if (threads) cmd += ` -t ${threads}`;
  
  const delay = document.getElementById('delay').value.trim();
  if (delay) cmd += ` --delay ${delay}`;
  
  const timeout = document.getElementById('timeout').value.trim();
  if (timeout) cmd += ` --timeout ${timeout}`;
  
  // Output options
  const outputFile = document.getElementById('output-file').value.trim();
  if (outputFile) cmd += ` -o ${outputFile}`;
  
  if (document.getElementById('quiet').checked) cmd += ' -q';
  if (document.getElementById('verbose').checked) cmd += ' -v';
  if (document.getElementById('no-progress').checked) cmd += ' --no-progress';
  
  // Advanced options
  const userAgent = document.getElementById('user-agent').value.trim();
  if (userAgent) cmd += ` -a "${userAgent}"`;
  
  const headers = document.getElementById('headers').value.trim();
  if (headers) cmd += ` -H "${headers}"`;
  
  const cookies = document.getElementById('cookies').value.trim();
  if (cookies) cmd += ` -c "${cookies}"`;
  
  const username = document.getElementById('username').value.trim();
  if (username) cmd += ` -U ${username}`;
  
  const password = document.getElementById('password').value.trim();
  if (password) cmd += ` -P ${password}`;
  
  if (document.getElementById('wildcard').checked) cmd += ' --wildcard';
  
  currentCommand = cmd;
  document.getElementById('command-preview').textContent = cmd;
}

/**
 * Get current options snapshot
 */
function getOptionsSnapshot() {
  return {
    mode: document.getElementById('mode').value,
    target: document.getElementById('target').value,
    wordlist: document.getElementById('wordlist').value,
    // Dir/VHost options
    extensions: document.getElementById('extensions').value,
    status_codes: document.getElementById('status-codes').value,
    exclude_status: document.getElementById('exclude-status').value,
    follow_redirects: document.getElementById('follow-redirects').checked,
    expanded: document.getElementById('expanded').checked,
    skip_tls: document.getElementById('skip-tls').checked,
    // DNS options
    dns_server: document.getElementById('dns-server').value,
    show_cname: document.getElementById('show-cname').checked,
    show_ips: document.getElementById('show-ips').checked,
    // Performance
    threads: document.getElementById('threads').value,
    delay: document.getElementById('delay').value,
    timeout: document.getElementById('timeout').value,
    // Output
    output_file: document.getElementById('output-file').value,
    quiet: document.getElementById('quiet').checked,
    verbose: document.getElementById('verbose').checked,
    no_progress: document.getElementById('no-progress').checked,
    // Advanced
    user_agent: document.getElementById('user-agent').value,
    headers: document.getElementById('headers').value,
    cookies: document.getElementById('cookies').value,
    username: document.getElementById('username').value,
    password: document.getElementById('password').value,
    wildcard: document.getElementById('wildcard').checked
  };
}

/**
 * Restore options from snapshot
 */
function restoreFromSnapshot(snapshot) {
  if (!snapshot) return;
  
  if (snapshot.mode) document.getElementById('mode').value = snapshot.mode;
  if (snapshot.target) document.getElementById('target').value = snapshot.target;
  if (snapshot.wordlist) document.getElementById('wordlist').value = snapshot.wordlist;
  
  // Dir/VHost options
  if (snapshot.extensions) document.getElementById('extensions').value = snapshot.extensions;
  if (snapshot.status_codes) document.getElementById('status-codes').value = snapshot.status_codes;
  if (snapshot.exclude_status) document.getElementById('exclude-status').value = snapshot.exclude_status;
  if (snapshot.follow_redirects !== undefined) document.getElementById('follow-redirects').checked = snapshot.follow_redirects;
  if (snapshot.expanded !== undefined) document.getElementById('expanded').checked = snapshot.expanded;
  if (snapshot.skip_tls !== undefined) document.getElementById('skip-tls').checked = snapshot.skip_tls;
  
  // DNS options
  if (snapshot.dns_server) document.getElementById('dns-server').value = snapshot.dns_server;
  if (snapshot.show_cname !== undefined) document.getElementById('show-cname').checked = snapshot.show_cname;
  if (snapshot.show_ips !== undefined) document.getElementById('show-ips').checked = snapshot.show_ips;
  
  // Performance
  if (snapshot.threads) document.getElementById('threads').value = snapshot.threads;
  if (snapshot.delay) document.getElementById('delay').value = snapshot.delay;
  if (snapshot.timeout) document.getElementById('timeout').value = snapshot.timeout;
  
  // Output
  if (snapshot.output_file) document.getElementById('output-file').value = snapshot.output_file;
  if (snapshot.quiet !== undefined) document.getElementById('quiet').checked = snapshot.quiet;
  if (snapshot.verbose !== undefined) document.getElementById('verbose').checked = snapshot.verbose;
  if (snapshot.no_progress !== undefined) document.getElementById('no-progress').checked = snapshot.no_progress;
  
  // Advanced
  if (snapshot.user_agent) document.getElementById('user-agent').value = snapshot.user_agent;
  if (snapshot.headers) document.getElementById('headers').value = snapshot.headers;
  if (snapshot.cookies) document.getElementById('cookies').value = snapshot.cookies;
  if (snapshot.username) document.getElementById('username').value = snapshot.username;
  if (snapshot.password) document.getElementById('password').value = snapshot.password;
  if (snapshot.wildcard !== undefined) document.getElementById('wildcard').checked = snapshot.wildcard;
  
  // Update mode options visibility
  updateModeOptions();
  
  // Rebuild command
  buildCommand();
}

/**
 * Presets
 */
const gobusterPresets = {
  dirBasic: function() {
    resetAllOptions();
    document.getElementById('mode').value = 'dir';
    document.getElementById('extensions').value = 'php,html,txt';
    document.getElementById('threads').value = '50';
    updateModeOptions();
  },
  
  dirPHP: function() {
    resetAllOptions();
    document.getElementById('mode').value = 'dir';
    document.getElementById('extensions').value = 'php,php3,php4,php5,phtml';
    document.getElementById('threads').value = '50';
    document.getElementById('skip-tls').checked = true;
    updateModeOptions();
  },
  
  dirComprehensive: function() {
    resetAllOptions();
    document.getElementById('mode').value = 'dir';
    document.getElementById('extensions').value = 'php,html,txt,asp,aspx,jsp,xml,json';
    document.getElementById('threads').value = '100';
    document.getElementById('expanded').checked = true;
    document.getElementById('skip-tls').checked = true;
    document.getElementById('follow-redirects').checked = true;
    updateModeOptions();
  },
  
  dns: function() {
    resetAllOptions();
    document.getElementById('mode').value = 'dns';
    document.getElementById('threads').value = '50';
    document.getElementById('show-ips').checked = true;
    updateModeOptions();
  },
  
  vhost: function() {
    resetAllOptions();
    document.getElementById('mode').value = 'vhost';
    document.getElementById('threads').value = '50';
    document.getElementById('skip-tls').checked = true;
    updateModeOptions();
  }
};

/**
 * Reset all options
 */
function resetAllOptions() {
  // Keep target and wordlist, reset everything else
  const target = document.getElementById('target').value;
  const wordlist = document.getElementById('wordlist').value;
  
  document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
  document.querySelectorAll('input[type="text"], input[type="number"]').forEach(input => {
    if (input.id !== 'target' && input.id !== 'wordlist') {
      input.value = input.id === 'threads' ? '10' : '';
    }
  });
  
  document.getElementById('mode').value = 'dir';
  document.getElementById('target').value = target;
  document.getElementById('wordlist').value = wordlist;
  document.getElementById('threads').value = '10';
}

/**
 * Copy command to clipboard
 */
function copyCommand() {
  if (!currentCommand) {
    showNotification('No command to copy', 'error');
    return;
  }
  
  navigator.clipboard.writeText(currentCommand).then(() => {
    showNotification('Command copied to clipboard!', 'success');
  }).catch(err => {
    console.error('Failed to copy:', err);
    showNotification('Failed to copy to clipboard', 'error');
  });
}

/**
 * Copy command with explanation
 */
function copyWithExplanation() {
  if (!currentCommand) {
    showNotification('No command to copy', 'error');
    return;
  }
  
  const headerObj = {
    project: 'CyberTools - Security Command Builder',
    tool: 'Gobuster',
    user: getCurrentUser(),
    timestamp: new Date().toLocaleString(),
    responsibleUse: 'Only execute this command on systems you are authorized to scan.'
  };
  
  const explanation = generateExplanation('gobuster', currentCommand);
  copyCommandExplanation(headerObj, explanation, currentCommand);
}

/**
 * Download command as file
 */
function downloadCommand() {
  if (!currentCommand) {
    showNotification('No command to download', 'error');
    return;
  }
  
  const user = getCurrentUser();
  const timestamp = Date.now();
  const filename = `${user}_gobuster_${timestamp}.sh`;
  
  const headerObj = {
    project: 'CyberTools - Security Command Builder',
    tool: 'Gobuster',
    user: user,
    timestamp: new Date(timestamp).toLocaleString(),
    warning: null,
    responsibleUse: 'Only execute this command on systems you are authorized to scan.'
  };
  
  downloadCommandFile(headerObj, currentCommand, filename);
  showNotification('Command downloaded!', 'success');
}

/**
 * Save command to history
 */
function saveToHistory() {
  if (!currentCommand) {
    showNotification('No command to save', 'error');
    return;
  }
  
  const timestamp = Date.now();
  const entry = {
    id: timestamp,
    user: getCurrentUser(),
    tool: 'gobuster',
    command: currentCommand,
    optionsJSON: getOptionsSnapshot(),
    title: null,
    format: 'sh',
    timestamp: timestamp
  };
  
  saveHistoryEntry(entry);
  showNotification('Command saved to history!', 'success');
}
