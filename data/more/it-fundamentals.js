OR.mk('cs', { id: 'it-fundamentals', order: 127, tag: 'Cloud & IT', title: 'IT fundamentals and support', minutes: 50,
  blurb: 'Hardware, operating systems, networking basics, DNS/DHCP, Active Directory and identity, backups, virtualisation, troubleshooting method, ITIL service management and security hygiene.',
  s: [
    ['hardware', 'Computer hardware essentials', `**The main parts and what they do**
- **CPU (processor):** executes instructions. Key numbers: cores, threads, clock speed, cache. More cores help parallel work; clock speed helps single tasks.
- **RAM (memory):** fast, temporary working space. Lost when power is off. Too little RAM makes the system **swap** to disk, which is slow.
- **Storage:** **HDD** (spinning disks, cheap, slow), **SSD** (flash, fast, no moving parts), **NVMe** (SSD over PCIe, fastest). Capacity is permanent storage.
- **Motherboard:** connects everything; the **chipset** and **BIOS/UEFI firmware** start the machine and configure hardware.
- **GPU:** parallel processor for graphics and machine learning.
- **PSU (power supply):** converts mains power; undersized or failing PSUs cause random crashes.
- **NIC:** network interface (Ethernet, Wi-Fi). Cooling (fans, heat sinks, thermal paste) keeps temperatures safe.

**Boot sequence:** power on, **POST** (power-on self-test), firmware (UEFI) finds a boot device, the **bootloader** loads the operating system kernel, the OS starts services, and the login screen appears. Beep codes or no display point to RAM, GPU or motherboard issues.

**RAID** combines disks: **RAID 0** (striping: speed, no safety), **RAID 1** (mirroring: copies on two disks), **RAID 5** (striping with parity, survives one disk failure), **RAID 6** (survives two), **RAID 10** (mirrored stripes). **RAID is not a backup**: deleting a file deletes it from every disk.

**Peripherals and ports:** USB-A/C, HDMI/DisplayPort, Thunderbolt, Ethernet. **Form factors:** desktop, laptop, server (rack units, redundant power, remote management such as iDRAC/iLO), thin client.

**Preventive habits:** keep firmware and drivers updated, monitor temperatures and disk health (SMART), avoid static shocks (use an anti-static strap), and label cables.`],
    ['os-admin', 'Operating system administration', `**What an OS does:** manages processes, memory, files, devices and security, and provides a user interface. Common families: **Windows**, **macOS**, **Linux** distributions (Ubuntu, Red Hat, Debian), plus mobile (iOS, Android).

**Everyday admin tasks**
- **Users and groups:** create accounts, assign to groups, grant the minimum permissions. Standard users for daily work; administrator rights only when required.
- **Files and permissions:** Windows uses **NTFS permissions** (read, write, modify, full control) and shares; Unix uses **owner/group/other** with read, write, execute bits (~chmod 640 file~).
- **Software:** install, update and remove with package managers (**winget**, **Homebrew**, **apt**, **yum/dnf**); patch regularly; test updates on a few machines first.
- **Services and processes:** start/stop/enable services (Windows Services, ~systemctl~ on Linux); check what is using CPU or memory (Task Manager, ~top~).
- **Disk management:** partitions, file systems (NTFS, APFS, ext4), free space, mounting.
- **Startup and scheduling:** Task Scheduler on Windows, **cron** and systemd timers on Linux.
- **Logs:** **Event Viewer** (Windows), ~/var/log~ and ~journalctl~ (Linux), Console (macOS): the first place to look when something fails.

**Windows tools worth knowing:** Task Manager, Device Manager, Disk Management, Event Viewer, Services, Group Policy Editor, Registry Editor (careful), PowerShell, Command Prompt (~ipconfig~, ~ping~, ~tracert~, ~sfc /scannow~, ~chkdsk~).

**Patch management:** unpatched systems are the easiest path for attackers. Maintain an inventory, schedule updates, test, deploy in stages, verify, and keep a rollback plan.

**Imaging and automation:** deploy standard machines from **images** or provisioning tools (Windows Autopilot, Intune, Jamf, Ansible) so every device is configured the same way.

**Virtualisation:** a **hypervisor** (VMware ESXi, Hyper-V, KVM, VirtualBox) runs many virtual machines on one host; **snapshots** save a VM state before risky changes (they are not backups).`],
    ['networking-it', 'Networking for IT support', `**Addressing**
- **IPv4** addresses look like 192.168.1.25; **IPv6** is the larger, newer format. A **subnet mask** (255.255.255.0 or /24) says which part is the network and which is the host. The **default gateway** is the router that leads off the local network.
- **Private ranges:** 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (not routable on the internet). **NAT** lets many private devices share one public address. **APIPA** (169.254.x.x) means a device could not get an address from DHCP.
- **MAC address:** the hardware address of a network card, used on the local link.

**Core services**
- **DHCP** hands out IP address, mask, gateway and DNS settings automatically.
- **DNS** translates names to IP addresses. Record types: **A** (name to IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT** (text, used for email authentication), **NS**, **PTR** (reverse).
- **Ports:** 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 110/143 POP3/IMAP, 443 HTTPS, 3389 RDP, 445 SMB.

**Devices:** **switch** (connects devices on a LAN by MAC address), **router** (connects networks by IP), **access point** (Wi-Fi), **firewall** (filters traffic by rules), **modem** (links to the ISP), **load balancer**. **VLANs** split one physical switch into separate logical networks.

**Wi-Fi:** use WPA2 or WPA3 with a strong passphrase; separate guest and corporate networks; 2.4 GHz reaches farther, 5 GHz is faster.

**Troubleshooting commands**
| Command | Tells you |
|---|---|
| ~ipconfig /all~ (Windows) / ~ip a~ (Linux) | Your IP, mask, gateway, DNS |
| ~ping 8.8.8.8~ | Basic connectivity; then ping a name to test DNS |
| ~tracert~ / ~traceroute~ | The path packets take and where they stop |
| ~nslookup~ / ~dig~ | What DNS returns for a name |
| ~netstat -an~ / ~ss -tulpn~ | Open ports and connections |
| ~arp -a~ | IP to MAC mappings |

**The classic ladder:** can you ping yourself (127.0.0.1)? your gateway? an outside IP (8.8.8.8)? a name (google.com)? The first failure tells you the layer: local config, local network, internet routing, or DNS.`],
    ['identity', 'Identity, directories and access', `**Directory services** store users, groups, computers and policies centrally. **Active Directory (AD)** is Microsoft's on-premises directory; **Microsoft Entra ID** (formerly Azure AD) is the cloud identity service; others include **LDAP** servers, Okta, Google Workspace and JumpCloud.

**Active Directory vocabulary:** a **domain** (administrative boundary), **domain controller** (server holding the directory and authenticating logins), **organisational unit (OU)** (folder for organising objects and applying policy), **users, groups, computers**, and **Group Policy Objects (GPO)** that push settings (password rules, drive mappings, software, security baselines) to many machines. **Kerberos** is the ticket-based protocol used to authenticate; **NTLM** is the older fallback.

**Access control concepts**
- **Authentication:** prove who you are (password, MFA, certificate, biometric). **Authorisation:** what you may do. **Accounting:** record what you did (**AAA**).
- **Role-based access control (RBAC):** permissions attach to roles; people get roles. Use **security groups**, not individual permissions.
- **Least privilege** and **separation of duties:** admins use a separate admin account; no one person can complete a sensitive process alone.
- **MFA** (something you know, have, are) blocks the vast majority of account takeovers. Prefer authenticator apps or hardware keys to SMS.
- **SSO** (single sign-on) lets one login reach many apps through **SAML** or **OpenID Connect**.

**Joiner, mover, leaver process:** automate onboarding (create accounts, assign groups, issue equipment), adjust access when roles change, and **disable accounts promptly** on departure. Stale accounts are a common security gap.

**Password support tasks:** unlock accounts, reset passwords with identity verification (to defeat social engineering), enable self-service password reset, and enforce length over complexity (long passphrases beat short complex ones).

**Endpoint management:** MDM tools (Intune, Jamf, Workspace ONE) enrol devices, enforce encryption (BitLocker, FileVault), push updates and apps, and can remotely lock or wipe lost devices.`],
    ['troubleshooting', 'A troubleshooting method that works', `Good support is a **method**, not luck. The CompTIA-style sequence:

1. **Identify the problem:** gather information, question the user ("What exactly happens? Since when? What changed?"), reproduce it, check logs, and note recent changes. Back up first if a fix is risky.
2. **Establish a theory** of probable cause; start with the simple and likely ("Is it plugged in? Did it ever work? Did something update?").
3. **Test the theory.** If confirmed, plan the fix; if not, form a new theory or escalate.
4. **Plan the fix and identify effects:** will it affect others, require downtime, or need approval?
5. **Implement** the solution (or escalate to the right team).
6. **Verify** full system functionality with the user, and add preventive measures.
7. **Document** findings, actions and outcomes in the ticket so the next person benefits.

**Habits that save hours**
- **Change one thing at a time**, then test; otherwise you will not know what worked.
- **Divide and conquer:** is it one user or many? one device or all? wired or Wi-Fi? Narrow the scope.
- **Compare with a known-good** machine or configuration.
- **Reproduce** before fixing; **read the actual error message** aloud, and search it.
- **Restart is legitimate** (it clears stuck state), but find out why it was needed if it recurs.
- **Check the basics first:** power, cables, connections, battery, correct network, disk space, date and time (wrong time breaks certificates and Kerberos).

**Typical symptom to first checks**
- *Slow computer:* Task Manager for CPU/RAM/disk, startup programs, low disk space, malware, failing disk.
- *No internet:* the ping ladder above; check DHCP lease, DNS, proxy/VPN.
- *Cannot print:* queue stuck, wrong default printer, driver, network path, paper/toner.
- *Cannot log in:* locked account, expired password, caps lock, wrong domain, clock skew, MFA device.
- *Application crash:* logs, recent updates, reinstall, compatibility, permissions.

**Communication:** be patient, avoid jargon, confirm the fix with the user, and never blame them. Clear updates and honest timelines build trust.`],
    ['itil', 'IT service management: tickets, ITIL and SLAs', `**ITSM** treats IT as a service delivered to the business. **ITIL** is the best-known framework of good practices.

**Key processes**
- **Incident management:** restore service **as quickly as possible** when something is broken (a user cannot log in).
- **Problem management:** find and remove the **root cause** of recurring incidents so they stop.
- **Change management:** control changes to reduce risk: request, assess, approve, schedule, implement, review. Types: **standard** (pre-approved, low risk), **normal** (reviewed by a change board), **emergency**.
- **Request fulfilment:** handle routine requests (new laptop, software, access).
- **Configuration management:** track assets and their relationships in a **CMDB** (configuration management database).
- **Service desk:** the single point of contact for users.

**Tickets** record who reported, what happened, priority, category, steps taken and resolution. **Priority = impact × urgency.** A server outage affecting hundreds is P1; a single user's cosmetic issue is P4.

**Support tiers:** **Tier 1** (first contact, common fixes, scripts), **Tier 2** (deeper technical issues), **Tier 3** (engineers, vendors, root cause). Escalate with full notes so the user does not repeat themselves.

**Service levels:** an **SLA** is an agreement with the customer (respond within 15 minutes, resolve P1 within 4 hours); an **OLA** is internal between teams; **SLO** is the target. Track **first-contact resolution**, **mean time to resolve (MTTR)**, ticket backlog and customer satisfaction (CSAT).

**Knowledge base:** write short, tested how-to articles from solved tickets; it reduces repeat tickets and speeds onboarding.

**Asset lifecycle:** procure, deploy, maintain, retire. Securely **wipe or destroy** storage before disposal, and track warranties and licences (software compliance avoids audit penalties).

**Soft skills are a major part of IT:** listen, explain simply, stay calm, document, and own the follow-up.`],
    ['backup-dr', 'Backups, recovery and business continuity', `**Backups protect against deletion, corruption, hardware failure, ransomware and disasters.** They are only real if you have **restored** from them.

**The 3-2-1 rule:** keep **3** copies of data, on **2** different media or systems, with **1** off-site (or offline/immutable). Modern guidance adds **immutable** backups that ransomware cannot encrypt or delete, and **tested restores**.

**Types:** **full** (everything; slow, simple restore), **incremental** (changes since the last backup of any type; small, restore needs the chain), **differential** (changes since the last full; middle ground). Plus **snapshots** (point-in-time storage images) and **image-level** backups (whole system).

**Where:** local disks or NAS (fast restore), tape (cheap, long retention), cloud object storage (off-site, scalable). Encrypt backups and protect their credentials separately.

**Objectives:** **RPO** = how much data loss is acceptable (how often to back up); **RTO** = how long recovery may take (how fast the process must be). Business criticality sets both: payroll may need an RPO of an hour, an archive of a day.

**Disaster recovery (DR):** restoring IT after a major event. Sites: **hot** (fully running copy, fast, expensive), **warm** (equipment ready, data restored on demand), **cold** (empty space, slowest, cheapest). **Business continuity planning (BCP)** is the broader plan keeping the organisation operating, including people, processes and communication.

**Test it:** schedule **restore drills** and a **tabletop** DR exercise; document step-by-step runbooks; keep contact lists offline.

**Ransomware readiness:** offline/immutable backups, least privilege, MFA, patching, email filtering, user training, network segmentation, and a rehearsed response (isolate, assess, restore from clean backups; do not assume paying restores data).

**Personal practice:** back up your own laptop with automatic file history or Time Machine **and** a cloud copy. If your data exists in only one place, it is not safe.`],
    ['security-hygiene', 'Security hygiene for IT and users', `**Common threats**
- **Phishing:** deceptive email or text asking you to click, log in or pay. **Spear phishing** is targeted; **vishing** is by phone; **smishing** by SMS; **BEC** (business email compromise) impersonates an executive to request payments.
- **Malware:** viruses, worms, trojans, **ransomware** (encrypts files for payment), spyware, keyloggers, **cryptominers**.
- **Social engineering:** manipulating people (pretexting, tailgating through a door, "I'm from IT, give me your password").
- **Password attacks:** brute force, dictionary, credential stuffing, password spraying.
- **Insider threats** (malicious or accidental), **lost or stolen devices**, and **shadow IT** (unapproved apps and services).

**Defences that matter most**
1. **MFA** on email, VPN, admin and cloud accounts.
2. **Patching** operating systems, browsers and applications quickly.
3. **Endpoint protection** (EDR/antivirus) and full-disk encryption.
4. **Least privilege** and no daily-use admin accounts.
5. **Backups** that are tested and offline or immutable.
6. **Email and web filtering**, DNS filtering, and a firewall with sensible rules.
7. **Security awareness training** and an easy way to report suspicious messages (a "report phish" button).
8. **Network segmentation** (guest, IoT, servers separate), VPN or zero-trust access for remote work.
9. **Logging and alerting** (a SIEM collects logs and detects patterns).

**Spotting phishing:** mismatched sender or link domain (hover before clicking), urgent or threatening tone, unexpected attachments, requests for credentials or gift cards, poor grammar (though not always). When unsure, verify by another channel.

**Physical security:** lock screens (Win+L), badge access, visitor logs, cable locks, shredding, and secure disposal of drives.

**Policies:** acceptable use, password and MFA, BYOD, data classification and handling, incident reporting, and remote work. Policies work when they are short, explained and enforced consistently.

**Careers and certifications:** CompTIA A+, Network+, Security+; Microsoft MD-102 / AZ-900 / SC-900; Google IT Support Certificate; Cisco CCNA; ITIL 4 Foundation. IT support is a common first step into systems administration, networking, cloud and security.`]
  ],
  q: [
    ['What does RAID 1 provide?', ['Speed with no protection', 'Mirroring: a copy on a second disk', 'Backups', 'Encryption'], 1, 'RAID 1 survives a disk failure but is not a backup because deletions replicate.'],
    ['A PC shows an IP of 169.254.12.7 and cannot reach the network. What likely happened?', ['DNS failure', 'It could not obtain an address from DHCP (APIPA)', 'The firewall blocked ports', 'The disk is full'], 1, '169.254.x.x addresses are self-assigned when DHCP is unreachable.'],
    ['Which command shows the path packets take and where they stop?', ['ipconfig', 'tracert / traceroute', 'nslookup', 'netstat'], 1, 'Traceroute lists each hop, revealing where a path fails.'],
    ['What is the best first step in the troubleshooting method?', ['Replace the part', 'Identify the problem by gathering information and reproducing it', 'Reinstall the OS', 'Escalate immediately'], 1, 'Understand the problem and recent changes before changing anything.'],
    ['What does the 3-2-1 backup rule mean?', ['3 backups a day', '3 copies, 2 media/systems, 1 off-site', '3 users, 2 servers, 1 admin', '3 months of retention'], 1, 'Multiple copies on different media with one off-site (and ideally immutable).'],
    ['Priority of an incident is typically determined by…', ['The caller’s job title only', 'Impact and urgency', 'Time of day', 'Device brand'], 1, 'Impact × urgency drives priority.'],
    ['What is Group Policy used for in Active Directory?', ['Hosting websites', 'Pushing settings and security policies to many users and computers', 'Backups', 'DNS caching'], 1, 'GPOs centrally configure Windows machines.'],
    ['Which DNS record maps a name to an IPv4 address?', ['MX', 'A', 'CNAME', 'PTR'], 1, 'A records map names to IPv4; AAAA to IPv6.'],
    ['Why is SMS the weakest MFA factor?', ['It is slow', 'It can be intercepted or SIM-swapped', 'It needs an app', 'It costs money'], 1, 'Prefer authenticator apps or hardware keys.'],
    ['What distinguishes problem management from incident management?', ['Nothing', 'Problem management finds root causes; incident management restores service quickly', 'Incidents are for hardware only', 'Problems are for users'], 1, 'Incident: restore. Problem: prevent recurrence.']
  ],
  c: [
    ['it-ram', 'RAM vs storage?', 'RAM is fast temporary working memory lost at power off. Storage keeps data permanently.'],
    ['it-ssd', 'HDD vs SSD vs NVMe?', 'HDD spinning and slow; SSD flash and fast; NVMe SSD over PCIe, fastest.'],
    ['it-raid', 'RAID levels?', '0 stripe (speed), 1 mirror, 5 striped with parity (one disk may fail), 6 two disks may fail, 10 mirrored stripes. Not a backup.'],
    ['it-boot', 'Boot sequence?', 'POST, UEFI finds boot device, bootloader loads the kernel, OS starts services, login.'],
    ['it-dhcp', 'What does DHCP provide?', 'IP address, subnet mask, default gateway and DNS servers automatically.'],
    ['it-dns', 'DNS records?', 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (text/email auth), NS, PTR (reverse).'],
    ['it-ladder', 'Network ping ladder?', 'Loopback, gateway, outside IP, then a name. The first failure shows the layer.'],
    ['it-ports', 'Common ports?', '22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 445 SMB, 3389 RDP.'],
    ['it-ad', 'Active Directory pieces?', 'Domain, domain controller, OUs, users/groups/computers, Group Policy, Kerberos.'],
    ['it-aaa', 'AAA?', 'Authentication, authorisation, accounting.'],
    ['it-trouble', 'Troubleshooting steps?', 'Identify, theory, test, plan, implement, verify, document.'],
    ['it-itil', 'Incident vs problem vs change?', 'Incident: restore service. Problem: remove root cause. Change: controlled modification to reduce risk.'],
    ['it-sla', 'SLA vs OLA vs SLO?', 'SLA: with customer. OLA: between internal teams. SLO: a target.'],
    ['it-321', '3-2-1 backups?', '3 copies, 2 different media, 1 off-site; add immutable copies and test restores.'],
    ['it-rpo', 'RPO vs RTO?', 'RPO: acceptable data loss. RTO: acceptable downtime.'],
    ['it-mfa', 'Why MFA?', 'It blocks most account takeovers even if the password leaks. Prefer app or hardware key over SMS.']
  ]
});
