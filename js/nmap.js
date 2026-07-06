// Nmap Builder Module - CyberTools

// Current command state
let currentCommand = '';
let isDangerous = false;

/**
 * Initialize Nmap builder
 */
function nmapInit() {
  // Add change listeners to all inputs
  const inputs = document.querySelectorAll('#target, input[type="checkbox"], input[type="text"], select');
  inputs.forEach(input => {
    input.addEventListener('change', buildCommand);
    if (input.type === 'text') {
      input.addEventListener('input', buildCommand);
    }
  });
  
  // Check for load entry from history
  const loadEntry = getAndClearLoadEntry('nmap');
  if (loadEntry && loadEntry.optionsJSON) {
    restoreFromSnapshot(loadEntry.optionsJSON);
  }
  
  // Initial build
  buildCommand();
}

/**
 * Build the nmap command from current options
 */
function buildCommand() {
  const target = document.getElementById('target').value.trim();
  
  if (!target) {
    document.getElementById('command-preview').textContent = 'Enter a target to generate command';
    currentCommand = '';
    updateDangerWarning();
    return;
  }
  
  let cmd = 'nmap';
  
  // Host Discovery
  if (document.getElementById('opt-pn').checked) cmd += ' -Pn';
  if (document.getElementById('opt-sn').checked) cmd += ' -sn';
  if (document.getElementById('opt-ps').checked) cmd += ' -PS';
  if (document.getElementById('opt-pa').checked) cmd += ' -PA';
  
  // Scan Types
  if (document.getElementById('opt-ss').checked) cmd += ' -sS';
  if (document.getElementById('opt-st').checked) cmd += ' -sT';
  if (document.getElementById('opt-su').checked) cmd += ' -sU';
  if (document.getElementById('opt-sn-null').checked) cmd += ' -sN';
  if (document.getElementById('opt-sf').checked) cmd += ' -sF';
  if (document.getElementById('opt-sx').checked) cmd += ' -sX';
  if (document.getElementById('opt-sa').checked) cmd += ' -sA';
  
  // Port Specification
  const ports = document.getElementById('opt-p').value.trim();
  if (ports) cmd += ` -p ${ports}`;
  if (document.getElementById('opt-p-all').checked) cmd += ' -p-';
  const topPorts = document.getElementById('opt-top-ports').value.trim();
  if (topPorts) cmd += ` --top-ports ${topPorts}`;
  const portRatio = document.getElementById('opt-port-ratio').value.trim();
  if (portRatio) cmd += ` --port-ratio ${portRatio}`;
  if (document.getElementById('opt-f-fast').checked) cmd += ' -F';
  
  // Service/Version Detection
  if (document.getElementById('opt-sv').checked) cmd += ' -sV';
  const versionIntensity = document.getElementById('opt-version-intensity').value.trim();
  if (versionIntensity) cmd += ` --version-intensity ${versionIntensity}`;
  if (document.getElementById('opt-o').checked) cmd += ' -O';
  if (document.getElementById('opt-osscan-guess').checked) cmd += ' --osscan-guess';
  if (document.getElementById('opt-a').checked) cmd += ' -A';
  
  // Timing
  const timing = document.getElementById('opt-t').value;
  if (timing) cmd += ` -T${timing}`;
  const minRate = document.getElementById('opt-min-rate').value.trim();
  if (minRate) cmd += ` --min-rate ${minRate}`;
  const maxRetries = document.getElementById('opt-max-retries').value.trim();
  if (maxRetries) cmd += ` --max-retries ${maxRetries}`;
  const hostTimeout = document.getElementById('opt-host-timeout').value.trim();
  if (hostTimeout) cmd += ` --host-timeout ${hostTimeout}`;
  const scanDelay = document.getElementById('opt-scan-delay').value.trim();
  if (scanDelay) cmd += ` --scan-delay ${scanDelay}`;
  
  // NSE Scripts
  const script = document.getElementById('opt-script').value.trim();
  if (script) cmd += ` --script ${script}`;
  const scriptArgs = document.getElementById('opt-script-args').value.trim();
  if (scriptArgs) cmd += ` --script-args ${scriptArgs}`;
  if (document.getElementById('opt-script-trace').checked) cmd += ' --script-trace';
  
  // Firewall/IDS Evasion
  if (document.getElementById('opt-f').checked) cmd += ' -f';
  const decoy = document.getElementById('opt-d').value.trim();
  if (decoy) cmd += ` -D ${decoy}`;
  const spoof = document.getElementById('opt-s').value.trim();
  if (spoof) cmd += ` -S ${spoof}`;
  const dataLength = document.getElementById('opt-data-length').value.trim();
  if (dataLength) cmd += ` --data-length ${dataLength}`;
  const sourcePort = document.getElementById('opt-source-port').value.trim();
  if (sourcePort) cmd += ` --source-port ${sourcePort}`;
  const mtu = document.getElementById('opt-mtu').value.trim();
  if (mtu) cmd += ` --mtu ${mtu}`;
  
  // Output
  const oN = document.getElementById('opt-on').value.trim();
  if (oN) cmd += ` -oN ${oN}`;
  const oX = document.getElementById('opt-ox').value.trim();
  if (oX) cmd += ` -oX ${oX}`;
  const oG = document.getElementById('opt-og').value.trim();
  if (oG) cmd += ` -oG ${oG}`;
  if (document.getElementById('opt-append-output').checked) cmd += ' --append-output';
  if (document.getElementById('opt-v').checked) cmd += ' -v';
  
  // Miscellaneous
  if (document.getElementById('opt-6').checked) cmd += ' -6';
  if (document.getElementById('opt-r').checked) cmd += ' -r';
  if (document.getElementById('opt-traceroute').checked) cmd += ' --traceroute';
  if (document.getElementById('opt-reason').checked) cmd += ' --reason';
  
  // Add target
  cmd += ` ${target}`;
  
  currentCommand = cmd;
  document.getElementById('command-preview').textContent = cmd;
  
  // Check for danger
  updateDangerWarning();
}

/**
 * Update danger warning display
 */
function updateDangerWarning() {
  isDangerous = detectDanger(currentCommand);
  const warningEl = document.getElementById('danger-warning');
  const downloadBtn = document.getElementById('download-btn');
  const acknowledgeCheckbox = document.getElementById('danger-acknowledge');
  
  if (isDangerous) {
    warningEl.style.display = 'block';
    
    // Disable download unless acknowledged
    if (!acknowledgeCheckbox.checked) {
      downloadBtn.disabled = true;
      downloadBtn.style.opacity = '0.5';
      downloadBtn.style.cursor = 'not-allowed';
    } else {
      downloadBtn.disabled = false;
      downloadBtn.style.opacity = '1';
      downloadBtn.style.cursor = 'pointer';
    }
    
    // Add listener to acknowledge checkbox
    acknowledgeCheckbox.addEventListener('change', updateDangerWarning);
  } else {
    warningEl.style.display = 'none';
    downloadBtn.disabled = false;
    downloadBtn.style.opacity = '1';
    downloadBtn.style.cursor = 'pointer';
  }
}

/**
 * Get current options snapshot
 */
function getOptionsSnapshot() {
  return {
    target: document.getElementById('target').value,
    // Host Discovery
    pn: document.getElementById('opt-pn').checked,
    sn: document.getElementById('opt-sn').checked,
    ps: document.getElementById('opt-ps').checked,
    pa: document.getElementById('opt-pa').checked,
    // Scan Types
    ss: document.getElementById('opt-ss').checked,
    st: document.getElementById('opt-st').checked,
    su: document.getElementById('opt-su').checked,
    sn_null: document.getElementById('opt-sn-null').checked,
    sf: document.getElementById('opt-sf').checked,
    sx: document.getElementById('opt-sx').checked,
    sa: document.getElementById('opt-sa').checked,
    // Port Specification
    p: document.getElementById('opt-p').value,
    p_all: document.getElementById('opt-p-all').checked,
    top_ports: document.getElementById('opt-top-ports').value,
    port_ratio: document.getElementById('opt-port-ratio').value,
    f_fast: document.getElementById('opt-f-fast').checked,
    // Service/Version
    sv: document.getElementById('opt-sv').checked,
    version_intensity: document.getElementById('opt-version-intensity').value,
    o: document.getElementById('opt-o').checked,
    osscan_guess: document.getElementById('opt-osscan-guess').checked,
    a: document.getElementById('opt-a').checked,
    // Timing
    t: document.getElementById('opt-t').value,
    min_rate: document.getElementById('opt-min-rate').value,
    max_retries: document.getElementById('opt-max-retries').value,
    host_timeout: document.getElementById('opt-host-timeout').value,
    scan_delay: document.getElementById('opt-scan-delay').value,
    // NSE Scripts
    script: document.getElementById('opt-script').value,
    script_args: document.getElementById('opt-script-args').value,
    script_trace: document.getElementById('opt-script-trace').checked,
    // Evasion
    f: document.getElementById('opt-f').checked,
    d: document.getElementById('opt-d').value,
    s: document.getElementById('opt-s').value,
    data_length: document.getElementById('opt-data-length').value,
    source_port: document.getElementById('opt-source-port').value,
    mtu: document.getElementById('opt-mtu').value,
    // Output
    on: document.getElementById('opt-on').value,
    ox: document.getElementById('opt-ox').value,
    og: document.getElementById('opt-og').value,
    append_output: document.getElementById('opt-append-output').checked,
    v: document.getElementById('opt-v').checked,
    // Misc
    ipv6: document.getElementById('opt-6').checked,
    r: document.getElementById('opt-r').checked,
    traceroute: document.getElementById('opt-traceroute').checked,
    reason: document.getElementById('opt-reason').checked
  };
}

/**
 * Restore options from snapshot
 */
function restoreFromSnapshot(snapshot) {
  if (!snapshot) return;
  
  // Target
  if (snapshot.target) document.getElementById('target').value = snapshot.target;
  
  // Host Discovery
  if (snapshot.pn !== undefined) document.getElementById('opt-pn').checked = snapshot.pn;
  if (snapshot.sn !== undefined) document.getElementById('opt-sn').checked = snapshot.sn;
  if (snapshot.ps !== undefined) document.getElementById('opt-ps').checked = snapshot.ps;
  if (snapshot.pa !== undefined) document.getElementById('opt-pa').checked = snapshot.pa;
  
  // Scan Types
  if (snapshot.ss !== undefined) document.getElementById('opt-ss').checked = snapshot.ss;
  if (snapshot.st !== undefined) document.getElementById('opt-st').checked = snapshot.st;
  if (snapshot.su !== undefined) document.getElementById('opt-su').checked = snapshot.su;
  if (snapshot.sn_null !== undefined) document.getElementById('opt-sn-null').checked = snapshot.sn_null;
  if (snapshot.sf !== undefined) document.getElementById('opt-sf').checked = snapshot.sf;
  if (snapshot.sx !== undefined) document.getElementById('opt-sx').checked = snapshot.sx;
  if (snapshot.sa !== undefined) document.getElementById('opt-sa').checked = snapshot.sa;
  
  // Port Specification
  if (snapshot.p) document.getElementById('opt-p').value = snapshot.p;
  if (snapshot.p_all !== undefined) document.getElementById('opt-p-all').checked = snapshot.p_all;
  if (snapshot.top_ports) document.getElementById('opt-top-ports').value = snapshot.top_ports;
  if (snapshot.port_ratio) document.getElementById('opt-port-ratio').value = snapshot.port_ratio;
  if (snapshot.f_fast !== undefined) document.getElementById('opt-f-fast').checked = snapshot.f_fast;
  
  // Service/Version
  if (snapshot.sv !== undefined) document.getElementById('opt-sv').checked = snapshot.sv;
  if (snapshot.version_intensity) document.getElementById('opt-version-intensity').value = snapshot.version_intensity;
  if (snapshot.o !== undefined) document.getElementById('opt-o').checked = snapshot.o;
  if (snapshot.osscan_guess !== undefined) document.getElementById('opt-osscan-guess').checked = snapshot.osscan_guess;
  if (snapshot.a !== undefined) document.getElementById('opt-a').checked = snapshot.a;
  
  // Timing
  if (snapshot.t) document.getElementById('opt-t').value = snapshot.t;
  if (snapshot.min_rate) document.getElementById('opt-min-rate').value = snapshot.min_rate;
  if (snapshot.max_retries) document.getElementById('opt-max-retries').value = snapshot.max_retries;
  if (snapshot.host_timeout) document.getElementById('opt-host-timeout').value = snapshot.host_timeout;
  if (snapshot.scan_delay) document.getElementById('opt-scan-delay').value = snapshot.scan_delay;
  
  // NSE Scripts
  if (snapshot.script) document.getElementById('opt-script').value = snapshot.script;
  if (snapshot.script_args) document.getElementById('opt-script-args').value = snapshot.script_args;
  if (snapshot.script_trace !== undefined) document.getElementById('opt-script-trace').checked = snapshot.script_trace;
  
  // Evasion
  if (snapshot.f !== undefined) document.getElementById('opt-f').checked = snapshot.f;
  if (snapshot.d) document.getElementById('opt-d').value = snapshot.d;
  if (snapshot.s) document.getElementById('opt-s').value = snapshot.s;
  if (snapshot.data_length) document.getElementById('opt-data-length').value = snapshot.data_length;
  if (snapshot.source_port) document.getElementById('opt-source-port').value = snapshot.source_port;
  if (snapshot.mtu) document.getElementById('opt-mtu').value = snapshot.mtu;
  
  // Output
  if (snapshot.on) document.getElementById('opt-on').value = snapshot.on;
  if (snapshot.ox) document.getElementById('opt-ox').value = snapshot.ox;
  if (snapshot.og) document.getElementById('opt-og').value = snapshot.og;
  if (snapshot.append_output !== undefined) document.getElementById('opt-append-output').checked = snapshot.append_output;
  if (snapshot.v !== undefined) document.getElementById('opt-v').checked = snapshot.v;
  
  // Misc
  if (snapshot.ipv6 !== undefined) document.getElementById('opt-6').checked = snapshot.ipv6;
  if (snapshot.r !== undefined) document.getElementById('opt-r').checked = snapshot.r;
  if (snapshot.traceroute !== undefined) document.getElementById('opt-traceroute').checked = snapshot.traceroute;
  if (snapshot.reason !== undefined) document.getElementById('opt-reason').checked = snapshot.reason;
  
  // Rebuild command
  buildCommand();
}

/**
 * Presets
 */
const nmapPresets = {
  basic: function() {
    resetAllOptions();
    document.getElementById('opt-st').checked = true;
    document.getElementById('opt-p').value = '1-1000';
    document.getElementById('opt-t').value = '3';
    buildCommand();
  },
  
  aggressive: function() {
    resetAllOptions();
    document.getElementById('opt-a').checked = true;
    document.getElementById('opt-t').value = '4';
    document.getElementById('opt-v').checked = true;
    buildCommand();
  },
  
  stealth: function() {
    resetAllOptions();
    document.getElementById('opt-ss').checked = true;
    document.getElementById('opt-t').value = '2';
    document.getElementById('opt-f').checked = true;
    document.getElementById('opt-d').value = 'RND:10';
    buildCommand();
  },
  
  topPorts: function() {
    resetAllOptions();
    document.getElementById('opt-st').checked = true;
    document.getElementById('opt-top-ports').value = '1000';
    document.getElementById('opt-t').value = '4';
    buildCommand();
  },
  
  udp: function() {
    resetAllOptions();
    document.getElementById('opt-su').checked = true;
    document.getElementById('opt-top-ports').value = '100';
    document.getElementById('opt-t').value = '4';
    buildCommand();
  }
};

/**
 * Reset all options
 */
function resetAllOptions() {
  // Keep target, reset everything else
  const target = document.getElementById('target').value;
  
  document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    if (cb.id !== 'danger-acknowledge') cb.checked = false;
  });
  document.querySelectorAll('input[type="text"]').forEach(input => {
    if (input.id !== 'target') input.value = '';
  });
  document.querySelectorAll('select').forEach(select => {
    select.value = '';
  });
  
  document.getElementById('target').value = target;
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
    tool: 'Nmap',
    user: getCurrentUser(),
    timestamp: new Date().toLocaleString(),
    responsibleUse: 'Only execute this command on systems you are authorized to scan.'
  };
  
  const explanation = generateExplanation('nmap', currentCommand);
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
  
  if (isDangerous) {
    const acknowledged = document.getElementById('danger-acknowledge').checked;
    if (!acknowledged) {
      showNotification('Please acknowledge the warning first', 'error');
      return;
    }
  }
  
  const user = getCurrentUser();
  const timestamp = Date.now();
  const filename = `${user}_nmap_${timestamp}.sh`;
  
  const headerObj = {
    project: 'CyberTools - Security Command Builder',
    tool: 'Nmap',
    user: user,
    timestamp: new Date(timestamp).toLocaleString(),
    warning: isDangerous ? 'This command contains potentially intrusive flags. Ensure you have authorization.' : null,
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
    tool: 'nmap',
    command: currentCommand,
    optionsJSON: getOptionsSnapshot(),
    title: null,
    format: 'sh',
    timestamp: timestamp
  };
  
  saveHistoryEntry(entry);
  showNotification('Command saved to history!', 'success');
}
