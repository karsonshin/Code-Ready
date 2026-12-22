OR.mk('cs', { id: 'linux-shell', order: 128, tag: 'Cloud & IT', title: 'Linux and the command line', minutes: 45,
  blurb: 'Files and permissions, essential commands, pipes and redirection, text processing, processes, packages, ssh, scripting, cron and debugging a server.',
  s: [
    ['fs', 'The filesystem and navigation', `Linux organises everything under one root, **/**. Key directories: **/home** (user files), **/etc** (configuration), **/var** (changing data: logs in /var/log), **/tmp** (temporary), **/usr** (programs), **/bin** and **/sbin** (essential commands), **/opt** (optional software), **/dev** (devices), **/proc** (kernel and process info). "Everything is a file" is the guiding idea: devices, sockets and processes appear as files.

~~~
pwd                  # where am I
ls -lah              # list, long format, hidden files, human sizes
cd /var/log          # change directory (cd alone goes home, cd - goes back)
mkdir -p a/b/c       # create nested directories
cp -r src dst        # copy recursively
mv old new           # move or rename
rm file ; rm -r dir  # delete (no recycle bin: be careful with -r and -f)
cat f ; less f       # show a file ; page through it
head -n 20 f ; tail -n 20 f ; tail -f app.log   # start, end, follow live
find . -name "*.py" -mtime -7   # find files by name, age, size
~~~

**Paths:** absolute starts with ~/~ (~/etc/hosts~); relative starts from where you are (~../config~). ~.~ is here, ~..~ is the parent, and the tilde character is your home directory. **Hidden files** start with a dot (~.bashrc~, ~.ssh~). **Globs:** ~*~ matches anything, ~?~ one character, ~[ab]~ a set, expanded by the shell before the command runs.

**Links:** a **hard link** is another name for the same data; a **symbolic link** (~ln -s target link~) is a pointer to a path and can break if the target moves.

**Disk and size:** ~df -h~ (free space per filesystem), ~du -sh *~ (what is using space), ~lsblk~ (disks).

**Help:** ~man ls~ (manual), ~ls --help~, and ~tldr~ for short examples. Tab completes names; Ctrl+R searches history; Ctrl+C stops a command; Ctrl+D ends input.`],
    ['perm', 'Users, permissions and ownership', `Every file has an **owner**, a **group** and permission bits for **user (u), group (g), other (o)**: **r**ead (4), **w**rite (2), e**x**ecute (1). For a directory, ~x~ means you may enter it and ~r~ means you may list it.

~~~
-rwxr-xr--  1 ada staff 1204 Jan 3 10:20 deploy.sh
 ^^^ ^^^ ^^^        owner  group
 u   g   o
~~~
This is 754: owner 7 (rwx), group 5 (r-x), other 4 (r--).

~~~
chmod 640 secret.txt      # numeric: rw- r-- ---
chmod u+x script.sh       # symbolic: add execute for the owner
chown ada:staff file      # change owner and group
sudo command              # run one command as root
su - otheruser            # switch user
id ; whoami ; groups      # who am I
~~~

**Root** (UID 0) can do anything, so work as a normal user and use ~sudo~ only when needed; never run applications as root without a reason. Common secure defaults: private keys ~600~, home directories ~700~/~750~, web content readable but not writable by the web server user, scripts ~755~.

**Special bits:** **setuid** runs a program as its owner (~passwd~ uses it); **sticky bit** on ~/tmp~ lets users delete only their own files. **umask** sets default permissions for new files.

**Users and groups** live in ~/etc/passwd~, ~/etc/group~ and hashed passwords in ~/etc/shadow~ (root only). ~useradd~, ~usermod -aG docker ada~ (add to a group), ~passwd~. **SSH keys** replace passwords for remote logins.

**Troubleshooting "Permission denied":** check ~ls -l~ on the file **and every directory above it**, check who you are (~id~), and check ownership. Use ~ls -ld /path~ for the directory itself.`],
    ['pipes', 'Pipes, redirection and text processing', `The Unix philosophy: small tools that do one thing, combined with **pipes**.

**Streams:** every program has **stdin** (0), **stdout** (1) and **stderr** (2).
~~~
cmd > out.txt        # write stdout to a file (overwrite)
cmd >> out.txt       # append
cmd 2> err.txt       # stderr to a file
cmd > all.txt 2>&1   # both to one file
cmd < input.txt      # read stdin from a file
a | b | c            # pipe a's stdout into b's stdin
cmd | tee out.txt    # show and save
~~~

**The text toolbox**
| Tool | Use |
|---|---|
| ~grep -rn "error" .~ | search text (~-i~ ignore case, ~-v~ invert, ~-E~ regex) |
| ~sort~, ~uniq -c~ | order lines; count duplicates |
| ~cut -d, -f2~ | pick delimited columns |
| ~awk '{print $1, $3}'~ | column processing and arithmetic |
| ~sed 's/old/new/g'~ | find and replace in a stream |
| ~wc -l~ | count lines |
| ~tr 'a-z' 'A-Z'~ | translate characters |
| ~xargs~ | turn lines into arguments |
| ~jq '.items[].name'~ | query JSON |

**A classic one-liner:** the 10 most common client IPs in a web log:
~~~
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10
~~~
**Find and act:** ~find . -name "*.log" -mtime +30 -delete~; ~grep -rl "TODO" src | xargs wc -l~.

**Quoting:** ~'single'~ is literal; ~"double"~ expands ~$variables~; use quotes around paths with spaces. **Variables:** ~name=Ada; echo "$name"~; ~export~ makes one visible to child processes. **Command substitution:** ~today=$(date +%F)~.

**Exit codes:** every command returns a number, 0 for success. ~echo $?~ shows it; ~&&~ runs the next command only on success, ~||~ only on failure.`],
    ['proc', 'Processes, services and system health', `A **process** is a running program with a PID. Look and control:
~~~
ps aux | grep nginx   # list processes
top  /  htop          # live CPU and memory view
kill 1234             # ask politely (SIGTERM)
kill -9 1234          # force (SIGKILL), last resort
pkill -f myapp        # by name
jobs ; bg ; fg        # shell job control
command &             # run in background
nohup cmd &           # survive logout
~~~
**Signals:** SIGTERM (15) lets a program shut down cleanly; SIGKILL (9) cannot be caught; SIGHUP (1) often means "reload config"; Ctrl+C sends SIGINT.

**Services with systemd** (most modern distributions)
~~~
systemctl status nginx
sudo systemctl restart nginx
sudo systemctl enable --now nginx   # start now and at boot
journalctl -u nginx -f              # follow that service's logs
journalctl --since "1 hour ago" -p err
~~~

**Health checks, in the order I run them**
1. **Load and CPU:** ~uptime~, ~top~ (load average above the core count means saturation).
2. **Memory:** ~free -h~ (look at "available"; a little swap use is normal, heavy use is a problem).
3. **Disk:** ~df -h~ and ~df -i~ (inodes can run out even with free space), then ~du -sh /var/*~.
4. **I/O wait:** ~iostat -x 1~, ~vmstat 1~.
5. **Network:** ~ss -tulpn~ (listening ports and owners), ~ip a~, ~curl -I http://localhost~.
6. **Logs:** ~/var/log/syslog~, ~journalctl~, application logs.
7. **Recent changes:** ~last~, deployments, config edits, package updates.

**Out of memory:** the kernel's OOM killer ends a process; ~dmesg | grep -i kill~ shows it. **Zombie** processes are finished children not yet reaped by their parent.

**Scheduling:** ~crontab -e~ with ~* * * * * command~ (minute, hour, day of month, month, day of week), for example ~0 2 * * * /opt/backup.sh~ runs at 02:00 daily. Cron has a minimal environment: use absolute paths and redirect output to a log.`],
    ['pkg-net', 'Packages, networking and ssh', `**Package managers** install software and its dependencies and keep it updated:
- Debian/Ubuntu: ~sudo apt update && sudo apt install nginx~
- Red Hat/Fedora: ~sudo dnf install nginx~
- macOS: ~brew install wget~
- Language-level: ~pip~, ~npm~, ~cargo~ (use virtual environments or project-local installs).
Prefer official repositories; verify sources before adding third-party ones; remove what you do not need. **Never pipe an unknown script from the internet straight into a shell** without reading it.

**Networking commands**
~~~
ip a ; ip route          # addresses and routes
ping -c 4 example.com    # reachability
curl -i https://api.example.com/health      # make an HTTP request, show headers
curl -X POST -H "Content-Type: application/json" -d '{"a":1}' URL
dig example.com ; nslookup example.com      # DNS
ss -tulpn                # which process listens on which port
sudo ufw allow 443/tcp   # simple firewall (iptables/nftables underneath)
wget URL ; scp file user@host:/path ; rsync -av src/ user@host:/dst/
~~~

**SSH** gives a secure remote shell and file transfer.
~~~
ssh-keygen -t ed25519            # make a key pair (keep the private key private)
ssh-copy-id user@host            # install the public key on the server
ssh user@host                    # log in
ssh -L 8080:localhost:80 user@host   # tunnel a remote port to your machine
~~~
Harden servers: disable password login and root login in ~/etc/ssh/sshd_config~, use keys, keep the OS patched, use a firewall, and use fail2ban or equivalent. The ~$HOME/.ssh/config~ file stores host shortcuts.

**Environment and config:** ~$HOME/.bashrc~ or ~$HOME/.zshrc~ for your shell; ~/etc/environment~ for system variables; ~PATH~ lists where commands are found (~which python~ shows which one runs).`],
    ['scripting', 'Shell scripting essentials', `A script is commands in a file. Start with a **shebang** and safe options:
~~~
#!/usr/bin/env bash
set -euo pipefail   # stop on error, error on unset variables, fail a pipeline if any step fails

name="\${1:-world}"          # first argument, default "world"
echo "Hello, $name"

if [[ -f config.txt ]]; then
  echo "config found"
elif [[ -d /etc/app ]]; then
  echo "directory instead"
else
  echo "nothing" >&2     # write errors to stderr
  exit 1
fi

for f in *.log; do
  [[ -e "$f" ]] || continue
  gzip "$f"
done

count=0
while read -r line; do
  count=$((count + 1))
done < input.txt
echo "$count lines"

backup() {                   # functions
  local dest="$1"
  tar czf "$dest/backup-$(date +%F).tgz" "$HOME/projects"
}
backup /tmp
~~~
Make it executable with ~chmod +x script.sh~ and run ~./script.sh~.

**Tests:** ~[[ -f file ]]~ exists as a file, ~-d~ directory, ~-z "$s"~ empty string, ~"$a" == "$b"~ string equal, ~$a -eq $b~ numbers equal, ~-gt~, ~-lt~.

**Pitfalls**
- **Always quote variables** (~"$var"~): unquoted values split on spaces and expand globs.
- Use ~[[ ]]~ in bash; ~[ ]~ is the portable POSIX form.
- Check dependencies (~command -v jq~), and use ~trap~ to clean up temporary files.
- Do not parse ~ls~ output; use globs or ~find -print0~.
- Run **ShellCheck** on every script; it catches most mistakes.

**When to stop using shell:** once a script needs data structures, real error handling, tests, or exceeds about 100 lines, move to Python. Shell is the glue; keep it short.`],
    ['container-basics', 'Linux in practice: containers, logs and a debugging playbook', `**Containers are Linux features:** **namespaces** isolate what a process sees (process IDs, network, mounts, hostname), and **cgroups** limit what it can use (CPU, memory). That is why a container is lighter than a virtual machine: it shares the host kernel.

~~~
docker run -d -p 8080:80 --name web nginx    # run a container
docker ps ; docker logs -f web ; docker exec -it web sh
docker build -t myapp:1.0 . ; docker images
docker stop web && docker rm web
~~~

**A minimal Dockerfile**
~~~
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER nobody
CMD ["python", "app.py"]
~~~
Order layers so rarely changing steps (dependencies) come before often-changing ones (your code), to use the build cache. Run as a non-root user, keep images small, and never put secrets in an image.

**Reading logs:** ~tail -f~, ~journalctl -u service -f~, ~grep -i "error\|exception"~, and look at the **first** error, not the last one (later errors are often consequences).

**A debugging playbook for "the site is down"**
1. Is it down for everyone? (~curl -I~ from your machine and another network.)
2. Is DNS right? (~dig~). Is the host reachable? (~ping~, ~ssh~.)
3. Is the process running and listening? (~systemctl status~, ~ss -tulpn~.)
4. Look at logs around the failure time.
5. Check resources: disk full, memory exhausted, CPU, file descriptors (~ulimit -n~).
6. Check what changed: deploy, config, certificate expiry (~openssl s_client -connect host:443~), a dependency (database, API).
7. Fix, verify, and write down the cause and the prevention.

**Commands that earn their keep:** ~lsof -i :8080~ (who uses a port), ~strace -p PID~ (system calls), ~tcpdump~ (packets), ~watch -n 2 cmd~, ~history | grep~, ~tmux~ (sessions that survive disconnects), and ~man~.

**Interview favourites:** explain file permissions, find which process listens on port 80, find the largest files, what happens when you type ~ls~ (shell parses, searches PATH, forks, execs, the kernel runs it), and the difference between a process and a thread.`]
  ],
  q: [
    ['What does chmod 640 file give?', ['rwx for everyone', 'Owner read/write, group read, others nothing', 'Owner read only', 'Execute for group'], 1, '6 = rw-, 4 = r--, 0 = ---.'],
    ['Which redirects both stdout and stderr to one file?', ['cmd > f', 'cmd > f 2>&1', 'cmd 2> f', 'cmd | f'], 1, 'Redirect stdout to the file, then point stderr (2) at stdout (1).'],
    ['What is the safest way to stop a process that handles signals normally?', ['kill -9', 'kill (SIGTERM)', 'rm the binary', 'reboot'], 1, 'SIGTERM allows cleanup; SIGKILL is a last resort.'],
    ['Which shows what is listening on network ports and the owning process?', ['df -h', 'ss -tulpn', 'free -h', 'ls -l'], 1, 'ss (or netstat) lists sockets and processes.'],
    ['Why quote variables in shell scripts?', ['Speed', 'To prevent word splitting and glob expansion', 'It is required for numbers', 'To make them global'], 1, 'Unquoted values with spaces break into multiple arguments.'],
    ['What does set -euo pipefail do?', ['Enables colours', 'Fails fast on errors, unset variables and pipeline failures', 'Runs the script as root', 'Disables logging'], 1, 'It makes scripts stop on mistakes instead of continuing silently.'],
    ['Which command shows disk usage per directory?', ['df', 'du -sh *', 'ls -l', 'free'], 1, 'du summarises how much space each item uses; df shows filesystem-level free space.'],
    ['What do cgroups do for containers?', ['Isolate the network view', 'Limit resource usage such as CPU and memory', 'Encrypt images', 'Store logs'], 1, 'Namespaces isolate; cgroups limit.'],
    ['What does the sticky bit on /tmp do?', ['Makes files executable', 'Lets users delete only their own files', 'Hides files', 'Mounts a disk'], 1, 'Prevents users deleting each other’s files in shared directories.'],
    ['Which is the better SSH practice?', ['Password login for root', 'Key-based login with password and root login disabled', 'Sharing a private key by email', 'Open port 22 to all and no updates'], 1, 'Keys plus disabled root and password logins reduce attack surface.']
  ],
  c: [
    ['lx-perm', 'What does 755 mean?', 'Owner rwx, group r-x, others r-x.'],
    ['lx-pipe', 'What does a pipe do?', 'Connects one command’s stdout to the next command’s stdin.'],
    ['lx-redir', 'Redirect stderr to stdout?', '2>&1'],
    ['lx-grep', 'Search recursively ignoring case?', 'grep -rni "text" .'],
    ['lx-find', 'Find files modified in the last 7 days?', 'find . -mtime -7'],
    ['lx-ps', 'List processes and filter?', 'ps aux | grep name'],
    ['lx-kill', 'SIGTERM vs SIGKILL?', 'SIGTERM (15) can be handled for clean shutdown; SIGKILL (9) cannot be caught.'],
    ['lx-df', 'df vs du?', 'df: filesystem free space. du: space used by files and directories.'],
    ['lx-sys', 'Follow a service’s logs?', 'journalctl -u name -f'],
    ['lx-cron', 'Cron fields?', 'minute hour day-of-month month day-of-week command.'],
    ['lx-sudo', 'Why prefer sudo to root login?', 'Least privilege and an audit trail for each privileged command.'],
    ['lx-ssh', 'SSH hardening basics?', 'Keys only, no root login, firewall, updates, fail2ban.'],
    ['lx-link', 'Hard vs symbolic link?', 'Hard: another name for the same data. Symbolic: pointer to a path that can dangle.'],
    ['lx-exit', 'What is an exit code?', '0 means success; non-zero means failure. $? shows it; && and || use it.'],
    ['lx-ns', 'What makes a container?', 'Namespaces (isolation) plus cgroups (limits) on a shared kernel.'],
    ['lx-inode', 'Disk "full" but df -h shows space?', 'Check inodes with df -i; many tiny files can exhaust them.']
  ]
});

OR.mk('cs', { id: 'devops-observability', order: 129, tag: 'Cloud & IT', title: 'DevOps, containers and observability', minutes: 50,
  blurb: 'DevOps culture, infrastructure as code, Docker and Kubernetes basics, CI/CD, monitoring, logs, traces, SLOs, alerting, incident response and reliability engineering.',
  s: [
    ['devops', 'DevOps and SRE: what and why', `**DevOps** is a culture and set of practices that bring development and operations together so software ships **faster and more reliably**. The old split ("devs throw code over the wall, ops keep it alive") created slow releases and blame. DevOps replaces it with shared ownership: **you build it, you run it**, supported by automation.

**CALMS** summarises it: **C**ulture (collaboration, blameless learning), **A**utomation (build, test, deploy, provision), **L**ean (small batches, remove waste), **M**easurement (data, not opinions), **S**haring (knowledge, tooling).

**The loop:** plan, code, build, test, release, deploy, operate, monitor, then feed what you learn back into planning.

**Site Reliability Engineering (SRE)**, from Google, applies software engineering to operations. Core ideas:
- **SLI** (service level indicator): a measured signal, such as the proportion of requests that succeed or finish under 300 ms.
- **SLO** (objective): a target for it, such as 99.9% over 30 days.
- **Error budget:** the allowed failure (0.1% above). While budget remains, ship features; when it is spent, slow down and fix reliability. This turns the speed-vs-stability argument into data.
- **Toil:** repetitive manual work that grows with the service; automate it.
- **Blameless postmortems:** after incidents, ask what in the system allowed this, not who is at fault.

**Metrics for delivery (DORA):** deployment frequency, lead time for changes, change failure rate, time to restore. Elite teams are fast **and** stable.

**What to learn first:** Linux and networking, Git, one cloud, a CI system, Docker, one IaC tool, one monitoring stack, and enough scripting to automate the boring parts.`],
    ['iac', 'Infrastructure as code and configuration management', `**Infrastructure as code (IaC)** defines servers, networks and services in version-controlled files, so environments are **reproducible, reviewable and automatable** instead of hand-clicked.

**Declarative vs imperative:** declarative tools (Terraform, CloudFormation, Bicep, Kubernetes YAML) describe the **desired end state** and the tool works out the steps; imperative scripts list the steps. Declarative is easier to reason about and to keep consistent.

~~~
# Terraform: a storage bucket and its settings
resource "aws_s3_bucket" "logs" {
  bucket = "acme-logs-prod"
}
resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
}
~~~
**Terraform workflow:** ~init~ (download providers), ~plan~ (preview changes; **read it**), ~apply~ (make changes). It tracks reality in a **state file**, which must be stored remotely with locking (a shared backend) and protected because it can contain secrets. **Drift** is when real infrastructure differs from the code; detect it with ~plan~.

**Configuration management** (Ansible, Chef, Puppet) configures what runs **on** servers: packages, files, services. **Ansible** is agentless over SSH, with YAML playbooks and idempotent modules. **Immutable infrastructure** goes further: do not patch servers; build a new image and replace them.

**Good practice:** small reusable **modules**; separate environments (dev, staging, prod) with the same code and different variables; code review for infrastructure changes; run ~plan~ in CI and require approval for ~apply~; **policy as code** (OPA, Sentinel) to stop unsafe changes; never hard-code secrets; tag everything.

**GitOps:** Git is the source of truth for the desired state, and an agent (Argo CD, Flux) continuously reconciles the cluster to match it. Rollback is a ~git revert~.`],
    ['k8s', 'Containers and Kubernetes essentials', `**Docker images and containers** package an app with its dependencies so it runs the same everywhere (see the Linux track for namespaces and cgroups). Build small images, pin versions, run as non-root, scan for vulnerabilities, and keep secrets out of images.

**Kubernetes (K8s)** runs and manages containers across many machines. You declare what you want; Kubernetes makes it so and keeps it so (a **control loop**).

**Vocabulary**
| Object | Meaning |
|---|---|
| **Pod** | The smallest unit: one or more containers sharing network and storage |
| **Deployment** | Declares "run N replicas of this pod"; handles rolling updates and rollback |
| **ReplicaSet** | Keeps the right number of pods running (managed by a Deployment) |
| **Service** | A stable address and load balancer in front of changing pods |
| **Ingress** | HTTP routing and TLS from outside the cluster to services |
| **ConfigMap / Secret** | Configuration and sensitive values injected into pods |
| **Namespace** | A virtual partition of a cluster |
| **Node** | A machine (worker) running pods; the **control plane** schedules and stores state |
| **HPA** | Horizontal Pod Autoscaler: scales replicas on metrics |
| **StatefulSet / PersistentVolume** | For apps that need stable identity and disks (databases) |

~~~
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: registry.example.com/web:1.4.2
          ports: [{ containerPort: 8080 }]
          resources: { requests: { cpu: 100m, memory: 128Mi }, limits: { memory: 256Mi } }
          readinessProbe: { httpGet: { path: /healthz, port: 8080 } }
~~~
**Probes:** **readiness** (is it ready for traffic?) and **liveness** (should it be restarted?). **Requests and limits** let the scheduler place pods and prevent noisy neighbours.

**Commands:** ~kubectl get pods~, ~kubectl describe pod X~ (events!), ~kubectl logs X~, ~kubectl apply -f file.yaml~, ~kubectl rollout undo deployment/web~. Common pod states: **CrashLoopBackOff** (starts and keeps crashing: read logs), **ImagePullBackOff** (wrong image or credentials), **Pending** (no node fits).

**Is it needed?** Kubernetes solves running many services at scale; for one small app a managed platform or serverless container service is simpler.`],
    ['pipeline', 'Delivery pipelines in practice', `A **pipeline** automates the path from a commit to production.

**Stages:** build, unit test, static analysis and security scans, package (container image, tagged with the commit SHA), deploy to a test environment, integration or smoke tests, approval (if needed), deploy to production with a safe strategy (rolling, blue-green, canary), verify with automated checks, and roll back automatically if health degrades.

**Principles:** **build once and promote** the same artifact through environments; **configuration is separate** from the artifact; **everything in version control** (code, pipeline definition, infrastructure); **fast feedback** (fail early, run cheap checks first, run in parallel); **small, frequent releases** (smaller changes mean smaller risk and easier diagnosis); and **secrets** come from a vault, not the repo.

**Tools:** GitHub Actions, GitLab CI, Jenkins, CircleCI, Azure DevOps, Argo Workflows; registries (Docker Hub, ECR, GHCR); deployment tools (Argo CD, Flux, Helm, Spinnaker).

**Deployment safety**
- **Health checks and automatic rollback** on failed probes or rising error rates.
- **Database migrations** that are backward compatible so old and new versions can coexist.
- **Feature flags** to decouple release from deploy.
- **Progressive delivery:** a canary receives 1 to 5 percent of traffic and is compared against the baseline on error rate and latency before promotion.
- **Change freezes** are a smell: fix the cause of deploy fear (tests, observability, rollbacks) rather than avoiding deploys.

**Environments:** keep staging **similar** to production (same configuration shape), use ephemeral preview environments per pull request when possible, and never test destructive actions on production data.

**Cost and speed hygiene:** cache dependencies, use smaller base images, run only affected tests where safe, and clean up old artifacts and environments.`],
    ['observability', 'Observability: metrics, logs and traces', `**Monitoring** tells you **when** something is wrong (known failure modes). **Observability** lets you ask **why** by exploring the system's outputs, including problems you did not predict. It rests on three signals:

1. **Metrics:** numbers over time (request rate, error rate, latency percentiles, CPU, queue depth). Cheap to store, great for dashboards and alerts. Tools: Prometheus, Datadog, CloudWatch, Grafana.
2. **Logs:** timestamped event records. Write **structured logs** (JSON with fields such as ~level~, ~service~, ~request_id~, ~user_id~) so they are searchable. Centralise them (ELK/OpenSearch, Loki, Splunk, cloud logging). Never log secrets or personal data.
3. **Traces:** the path of **one request** across services, as spans with timings. They reveal which hop is slow. A **trace ID** passed in headers links everything. Standard: **OpenTelemetry** (vendor-neutral instrumentation); backends: Jaeger, Tempo, Honeycomb.

**What to measure first:** the **four golden signals** (Google SRE): **latency** (separate successful from failed requests), **traffic**, **errors**, **saturation** (how full the resource is). **RED** for services: Rate, Errors, Duration. **USE** for resources: Utilisation, Saturation, Errors.

**Use percentiles, not averages.** An average latency of 100 ms can hide 1 percent of users waiting 5 seconds. Track p50, p95 and p99. With many calls per page, the tail dominates what users feel.

**Metric hygiene:** beware **high-cardinality labels** (a metric label per user ID explodes storage); use histograms for latency; name consistently; track business metrics too (orders per minute).

**Dashboards:** one overview per service (golden signals), then drill-down. A dashboard nobody looks at is waste; design for the person on call at 3 a.m.

**Synthetic checks** (a script that logs in every minute) and **real-user monitoring** show what customers experience, including problems monitoring inside the cluster cannot see.`],
    ['alerting', 'Alerting, on-call and incident response', `**Alert on symptoms users feel, not on every cause.** "Error rate above 2% for 5 minutes" or "checkout latency p95 above 2 s" is useful. "CPU at 80%" often is not: it may be perfectly healthy.

**Good alerts are:** **actionable** (someone can and must do something now), **urgent** (page only for what cannot wait; send the rest to a ticket or chat), **specific** (link to a runbook and a dashboard), and **rare** (alert fatigue makes people ignore pages). Every alert should have an owner; review noisy alerts weekly and delete or fix them.

**SLO-based alerting:** alert on the **burn rate** of the error budget (how fast you are consuming it), with a fast window for severe outages and a slow window for gradual degradation.

**Incident response**
1. **Detect** and **declare** the incident; assign an **incident commander** (coordinates, does not debug), a **communications lead**, and responders.
2. **Triage:** how many users are affected, how badly? Set severity.
3. **Mitigate first:** roll back, disable a feature flag, fail over, scale up, block bad traffic. **Restore service before finding the root cause.**
4. **Communicate** on a regular cadence to stakeholders and a status page; be honest and specific.
5. **Resolve**, verify with metrics, and stand down.
6. **Postmortem within days:** timeline, impact, what went well, what went badly, **root causes and contributing factors**, and **action items with owners and dates**. Blameless: people did reasonable things given what they knew; the system allowed the failure.

**Runbooks** document how to diagnose and fix known problems. **On-call health:** fair rotations, escalation paths, handoffs, time off after a bad night, and reducing toil so pages decrease over time.

**Resilience patterns:** timeouts everywhere, retries with exponential backoff and jitter, **circuit breakers**, **bulkheads** (isolate resources), **rate limiting and load shedding**, graceful degradation (serve cached or partial data), idempotent operations, and redundancy across zones. **Game days** and **chaos experiments** verify they work.`],
    ['security-platform', 'DevSecOps and platform engineering', `**DevSecOps** builds security into every stage of the pipeline rather than reviewing at the end.
- **Code:** secret scanning, linters with security rules, signed commits.
- **Dependencies:** SCA scans, lockfiles, SBOMs.
- **Build:** SAST, reproducible builds, signed artifacts and provenance (SLSA, Sigstore ~cosign~).
- **Images:** minimal base images (distroless), vulnerability scans (Trivy), no root, read-only filesystems.
- **Infrastructure:** IaC scanning (Checkov, tfsec), policy as code, least-privilege roles, network policies.
- **Runtime:** admission controls (only signed images), runtime detection (Falco), secrets from a vault, audit logging.

**Secrets:** use a manager (Vault, cloud secrets managers, Kubernetes secrets with external secret operators), short-lived credentials via workload identity (no static keys in CI), and rotate on a schedule.

**Platform engineering** builds an **internal developer platform**: self-service paths ("golden paths") that let product teams get a repository, pipeline, environment, database and dashboards in minutes, with security and reliability built in. The goal is to reduce cognitive load so developers focus on product, treating the platform as a product with its own users and feedback.

**FinOps** keeps cloud cost visible: tagging, budgets, showback, right-sizing, autoscaling, and shutting down unused environments.

**Career map:** DevOps engineer, SRE, platform engineer, cloud engineer, release engineer, DevSecOps engineer. Common certifications: AWS Solutions Architect / DevOps Professional, Azure AZ-400, Certified Kubernetes Administrator (CKA), HashiCorp Terraform Associate.

**Interview themes:** design a CI/CD pipeline; explain a rolling vs blue-green vs canary deployment; troubleshoot a crash-looping pod; define SLI, SLO and error budget; describe an incident you handled and what changed afterwards; how you would secure a pipeline.`]
  ],
  q: [
    ['What is an error budget?', ['Money for tools', 'The allowed amount of unreliability implied by the SLO', 'A bug list', 'Cloud spend limit'], 1, 'When the budget is spent, teams prioritise reliability over new features.'],
    ['Which Terraform command previews changes before applying?', ['terraform init', 'terraform plan', 'terraform destroy', 'terraform fmt'], 1, 'Always read the plan before apply.'],
    ['A pod is in CrashLoopBackOff. What is the best first step?', ['Delete the cluster', 'Read the pod logs and describe the pod events', 'Increase replicas', 'Restart the node'], 1, 'It starts and crashes repeatedly; logs and events reveal why.'],
    ['What is the difference between readiness and liveness probes?', ['None', 'Readiness controls traffic; liveness triggers restarts', 'Liveness is for databases only', 'Readiness restarts the pod'], 1, 'A not-ready pod is removed from the service; a failing liveness probe restarts the container.'],
    ['Why use percentiles for latency?', ['They are easier to compute', 'Averages hide slow tails that many users experience', 'Averages are always wrong', 'Percentiles cost less'], 1, 'p95/p99 reveal tail latency.'],
    ['What are the three pillars of observability?', ['CPU, RAM, disk', 'Metrics, logs, traces', 'Build, test, deploy', 'Alerts, tickets, reports'], 1, 'Metrics tell what, logs give detail, traces show request paths.'],
    ['During an incident, what comes first?', ['Finding the root cause', 'Mitigating to restore service', 'Writing the postmortem', 'Assigning blame'], 1, 'Restore service first, then investigate.'],
    ['What is GitOps?', ['Using Git for photos', 'Git as source of truth with an agent reconciling the cluster to it', 'A branching model', 'A CI tool'], 1, 'Rollback is reverting a commit.'],
    ['What makes a good alert?', ['It fires on every CPU spike', 'It is actionable, urgent and links to a runbook', 'It goes to everyone', 'It is silent'], 1, 'Alert on user-visible symptoms and keep pages rare.'],
    ['What is immutable infrastructure?', ['Servers never get updates', 'Replace servers with new images instead of patching in place', 'Read-only databases', 'Fixed IP addresses'], 1, 'Build a new image, deploy it, retire the old instances.']
  ],
  c: [
    ['do-calms', 'CALMS?', 'Culture, Automation, Lean, Measurement, Sharing.'],
    ['do-sli', 'SLI vs SLO vs SLA?', 'SLI: measurement. SLO: target for it. SLA: contract with consequences.'],
    ['do-budget', 'Error budget?', 'The allowed failure under the SLO; spend it on features, and when gone, fix reliability.'],
    ['do-toil', 'What is toil?', 'Repetitive manual work that scales with the service and should be automated.'],
    ['do-iac', 'Why IaC?', 'Reproducible, reviewable, versioned environments instead of manual clicks.'],
    ['do-tf', 'Terraform workflow?', 'init, plan, apply. State is stored remotely with locking.'],
    ['do-drift', 'What is drift?', 'Real infrastructure differing from the declared code.'],
    ['do-pod', 'What is a Pod?', 'The smallest Kubernetes unit: one or more containers sharing network and storage.'],
    ['do-deploy', 'Deployment vs Service?', 'Deployment runs and updates replicas. Service gives them a stable address and load balancing.'],
    ['do-probe', 'Readiness vs liveness?', 'Readiness: can it take traffic. Liveness: should it be restarted.'],
    ['do-golden', 'Four golden signals?', 'Latency, traffic, errors, saturation.'],
    ['do-red', 'RED and USE?', 'RED for services: Rate, Errors, Duration. USE for resources: Utilisation, Saturation, Errors.'],
    ['do-otel', 'What is OpenTelemetry?', 'Vendor-neutral standard for collecting metrics, logs and traces.'],
    ['do-canary', 'Canary vs blue-green?', 'Canary shifts a small share of traffic gradually. Blue-green switches all traffic between two environments.'],
    ['do-post', 'Blameless postmortem?', 'Focus on system causes and action items, not individual fault.'],
    ['do-slsa', 'Why sign artifacts?', 'To prove provenance and stop tampered images or packages from being deployed.']
  ]
});
