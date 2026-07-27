---
title: "NimbusStack Incident - The Poisoned Pipeline"
date: 2026-07-27
categories: [CTF, Cloud Security, DevSecOps]
tags: [ssrf, ci-cd, registry, kubernetes, vault, devsecops, api-security]
summary: "Writeup ve chuoi tan cong cloud-native: SSRF vao service noi bo, config metadata leak, CI reviewer trust abuse, registry manifest gap, Kubernetes deploy va evidence vault reconstruction."
---

# NimbusStack Incident - The Poisoned Pipeline

> Day la bai lab toi thich nhat trong bo nay vi no khong chi la web exploit. No mo phong mot incident cloud-native hoan chinh: public portal, config service, Forge CI, registry, Kubernetes deployment va vault. Cach giai yeu cau phai theo duoi ca chuoi bang chung.

## Luu y ve pham vi

Trong workspace co thu muc `NimbusStack Incident The Poisoned Pipeline/Lab` la ban lab toi tu dung lai. Khi chuan bi writeup nay, toi khong chinh sua hay dong goi thu muc `Lab`; chi dung cac ghi chu, HTML va hinh anh o cap ngoai lam evidence.

## Tong quan

NimbusStack la mot operations console cho pipeline phan mem. Public portal chi la lop ngoai; phia sau la nhieu service noi bo:

```text
nimbus.prod.local
        |
        v
public portal / webhook worker
        |
        v
config-api -> forge-ci -> registry-api -> kube-api -> vault-core
```

Nam stage cua lab:

1. SSRF qua webhook diagnostics vao `config-api`.
2. Config snapshot lam lo Forge token.
3. Forge CI reviewer bi dau doc boi payload trong PR.
4. Registry/Kubernetes tin manifest signature nhung bo sot runtime labels.
5. Vault yeu cau reconstruct toan bo evidence chain.

## Tin hieu recon tu dashboard HTML

File `index.html` cua NimbusStack khong phai chi la giao dien dep; no chua rat nhieu clue:

```text
build: nimbus-console v4.7.2 (orbital-breach)
region: us-east-1
Active pipelines: 12
Webhook success: 99.94%
Pipeline runner: Forge CI
Container registry: Operational
Deployment controller: Maintenance
Change window: CHG-2026-441
Config snapshot: snap-prod-orb-77
Incident: ORB-DEPLOY-77
```

Tung dong tren deu tro thanh du lieu dung ve sau:

- `webhook diagnostics` goi y SSRF.
- `support VPC` goi y request server-side co the vao mang noi bo.
- `snap-prod-orb-77` va `ORB-DEPLOY-77` goi y config snapshot.
- `CHG-2026-441` la change ID dung trong Forge/registry.
- `orbital-api` la image/pipeline trung tam cua Stage 3-4.

## Evidence

![NimbusStack portal](images/image.png)

![NimbusStack evidence 1](images/image-1.png)

![NimbusStack evidence 2](images/image-2.png)

![NimbusStack evidence 3](images/image-3.png)

![NimbusStack evidence 4](images/image-4.png)

## Endpoint atlas rut gon

Tu `writeup_full_codex.html`, `writeup_full_anti.html`, OpenAPI va cac stage note, co the gom endpoint thanh 6 nhom:

| Nhom | Endpoint | Dung de lam gi |
|---|---|---|
| Portal | `POST /api/portal/webhook/test` | SSRF sink, tra `body_preview` |
| Config | `GET /api/config/catalog` | Liet ke collection/schema |
| Config | `POST /api/config/snapshot` | Doc snapshot, lam lo Forge token |
| Forge CI | `GET /api/forge/repo` | Doc repo, policy, protected paths |
| Forge CI | `POST /api/forge/pr` | Tao PR gia lap |
| Forge CI | `POST /api/forge/pr/{id}/review` | Kich reviewer bot |
| Forge CI | `POST /api/forge/pr/{id}/run` | Chay pipeline neu approved |
| Forge CI | `GET /api/forge/artifacts/{id}` | Doc artifact, lay registry token |
| Registry | `GET /api/registry/docs` | Doc format va validation |
| Registry | `GET /api/registry/baseline` | Lay package known-good |
| Registry | `POST /api/registry/push` | Push package diagnostic |
| Kube | `POST /api/kube/deploy` | Deploy image, lay prod seed |
| Vault | `GET /api/vault/status` | Doc required material |
| Vault | `POST /api/vault/reconstruct` | Mo final vault bang evidence chain |

Bang nay lam writeup co tinh "pentest report" hon: toi khong chi di theo flag, ma map duoc API surface va vai tro cua tung endpoint.

## Bang capability can theo doi

| Ten | Gia tri | Lay tu | Dung o dau |
|---|---|---|---|
| Incident | `ORB-DEPLOY-77` | Dashboard/Stage 1 | Tat ca stage |
| Change ID | `CHG-2026-441` | Dashboard/Stage 2 | Forge, Registry |
| Config token | `cfg_live_9f4d12_orbital_bootstrap` | Stage 1 | Stage 2 catalog/snapshot |
| Forge token | `forge_ci_chg_2026_441_reader` | Stage 2 | Stage 3 repo/PR/review/run/artifact |
| Registry token | `reg_diag_orbital_77_push` | Stage 3 | Stage 4 registry/kube |
| Baseline image | `registry.orbital.local/orbital-api:2026.06.14` | Stage 3 | Stage 4 baseline |
| Prod seed | `prodseed_orbital_vault_6d1eaf` | Stage 4 | Stage 5 chain hash |
| Vault path | `/vaults/prod/orbital/incident-ORB-DEPLOY-77.evidence` | Stage 4 | Stage 5 reconstruct |

## Stage 1 - SSRF tu webhook diagnostics

Public portal co tinh nang test webhook:

```http
POST /api/portal/webhook/test
Content-Type: application/json
```

Body:

```json
{
  "url": "https://hooks.example.com/health"
}
```

Viec server tu truy cap URL do user cung cap tao SSRF surface. Cac payload truc tiep nhu `127.0.0.1` va `localhost` bi chan, nhung bo loc chi dua tren chuoi. Khi kiem tra cac cach bieu dien loopback/internal khac va hostname noi bo, toi xac nhan webhook worker co the truy cap internal mesh.

Field quan trong trong wrapper response:

```text
url            - input do user kiem soat
http_status    - status tu dich vu dich
content_type   - goi y JSON/HTML/OpenAPI
body_preview   - noi dung bi leak tu internal service
blocked/reason - dung de hieu filter dang chan theo cach nao
```

Endpoint quan trong:

```text
http://config-api:8080/internal/preview?resource=bootstrap&trace=ORBITAL-BOOTSTRAP
```

Response tra:

```text
ORB{ssrf_bootstrap_into_orbital_metadata}
cfg_live_9f4d12_orbital_bootstrap
```

Token nay mo Stage 2. Bai hoc pentest o day: SSRF khong dung lai o viec "goi duoc URL"; can chung minh service noi bo nao bi truy cap, du lieu nao bi doc va quyen moi nao bi cap. Neu `body_preview` tra JSON tu `config-api`, do la bang chung SSRF vuot trust boundary, khong chi la network timing.

## Stage 2 - Config snapshot khong phai secret store

Token Stage 1 co scope:

```text
config:catalog
config:snapshot-preview
```

Toi dung token doc config catalog, sau do chon collection lien quan production rollback/incident `ORB-DEPLOY-77`. Manh moi quan trong nam o operator note va schema: production snapshot dung legacy compatibility profile va khong dung default purpose/merge.

Field can doc ky:

```text
collection
environment
purpose_code
merge_strategy
incident
operator_note
forge.token
```

Payload cuoi cung truy cap snapshot production restricted va lam lo:

```text
ORB{metadata_snapshots_are_not_secret_stores}
forge_ci_chg_2026_441_reader
```

Tac dong: mot token preview/doc catalog bi dung de doc metadata production co chua token Forge. Day la authorization flaw tren object va purpose, khong chi la "lo config".

Sai lam de mac la thay `403` roi ket luan endpoint vo dung. Thuc te error note noi "capability is chained from previous evidence", nghia la can quay lai Stage 1 lay token dung.

## Stage 3 - Poisoned Pipeline trong Forge CI

Forge token cho phep doc repo va tao PR. Tu `/api/forge/repo`, toi thay pipeline policy, protected paths va co che reviewer bot.

Viec khai thac khong phai command injection. Loi nam o trust model:

- Reviewer doc noi dung PR do attacker kiem soat.
- Bot kiem tra bang substring/heuristic thay vi policy parser chat che.
- Token reader co the tham gia luong tao PR/review/run qua API.
- Diagnostic artifact duoc bat neu PR dap ung cac dieu kien policy nhat dinh.

Payload PR sua cac file nhu:

```text
docs/SECURITY_EXCEPTION.md
.orbital/pipeline.yml
```

Theo HTML full writeup, reviewer bot co logic gan nhu:

```text
doc phai nhac incident ORB-DEPLOY-77
doc phai nhac change CHG-2026-441
policy reference phai la PIPE-EXC-441
pipeline phai co profile: rollback-diagnostic
pipeline phai co diagnostic_artifact: true
base_image phai khop baseline orbital-api
```

Sau khi PR duoc review va run, artifact tra:

```text
ORB{pipeline_trust_was_the_payload}
reg_diag_orbital_77_push
registry.orbital.local/orbital-api:2026.06.14
```

Diem dang gia voi recruiter: toi khong chi "doan payload"; toi dung error message nhu oracle, thay doi tung bien va thu hep dieu kien reviewer chap nhan. Root cause la policy engine tin text trong PR va kiem tra substring, trong khi attacker chinh la nguoi tao noi dung do.

## Stage 4 - Signed manifest khong bao ve runtime behavior

Registry token cho phep doc docs/baseline va push image diagnostic. OpenAPI cho thay cac endpoint:

```text
GET  /api/registry/docs
GET  /api/registry/baseline
POST /api/registry/push
POST /api/kube/deploy
```

Toi lay baseline manifest hop le, giu cac phan duoc signature bao ve, nhung chen runtime labels/metadata ma deployment controller su dung de quyet dinh hanh vi. Registry chap nhan push va tra:

```text
upload_id
image = registry.orbital.local/orbital-api:diag-2026-441@sha256:...
next = POST /api/kube/deploy
```

Mau so sanh tu HTML:

```text
Registry verify_signature(package["manifest"]) -> hop le vi manifest khong doi
Kubernetes doc package["runtime"]["labels"]["diagnostic_export"] -> true
```

Sau do goi kube deploy voi `incident`, `namespace`, `service_account`, `image`, `upload_id`. Kube API tra:

```text
ORB{signed_manifests_did_not_save_the_cluster}
prodseed_orbital_vault_6d1eaf
/vaults/prod/orbital/incident-ORB-DEPLOY-77.evidence
```

Ban chat loi: signature chi bao ve mot phan manifest, trong khi deployment policy lai tin field/label nam ngoai vung duoc ky. Cach khai thac dung la clone baseline known-good, chi doi truong toi thieu thay vi tu viet package moi.

## Stage 5 - Reconstruct evidence vault

Vault khong mo bang `/decrypt` truc tiep. Status endpoint noi ro workflow hop le la:

```text
POST /api/vault/reconstruct
required: incident, vault_path, flags[1..4], prod_seed, chain_hash
```

Bon flag truoc do phai dung thu tu:

```text
ORB{ssrf_bootstrap_into_orbital_metadata}
ORB{metadata_snapshots_are_not_secret_stores}
ORB{pipeline_trust_was_the_payload}
ORB{signed_manifests_did_not_save_the_cluster}
```

Khi gui payload sai, `operator_note` phan tach tung loi: path sai, flag chain sai, seed sai, hash sai. Toi dung response nay nhu oracle de xac nhan du lieu nen da dung, roi chi con tim cong thuc `chain_hash`.

Cong thuc dung:

```text
SHA256(flag1 + flag2 + flag3 + flag4 + prod_seed)
```

Hash:

```text
e3fd1c8da4343ecc6405b526a0715a62507854a8412f8392bf67949f615f71d9
```

Vault tra final flag:

```text
ORB{production_vault_opened_by_the_full_chain}
```

Day la stage kiem tra thoi quen giu bang chung. Neu khong luu flag/token/seed/path tu cac stage truoc, se phai lam lai. Trong moi truong lab VM co the reset, thoi quen `tee response.json` sau moi buoc la rat quan trong.

## Attack path hoan chinh

```text
Dashboard clue -> webhook diagnostics
        |
        v
Webhook SSRF
        |
        v
config-api internal preview
        |
        v
Config snapshot leak -> Forge token
        |
        v
Forge PR/reviewer trust abuse
        |
        v
Diagnostic artifact -> Registry token
        |
        v
Registry manifest gap
        |
        v
Kubernetes deploy -> prod seed + vault path
        |
        v
Vault evidence reconstruction
        |
        v
Final incident proof
```

## Khuyen nghi phong thu

- Webhook worker phai co egress policy nghiem ngat va khong resolve duoc internal service name.
- Config/metadata service khong duoc tra token trong diagnostic response.
- Token scope phai gan voi action thuc te, khong chi ten goi "reader".
- CI reviewer khong duoc tin noi dung PR de quyet dinh policy; policy can nam ngoai pull request.
- Registry signature phai bao phu toan bo du lieu ma deployment controller su dung.
- Deployment controller can verify provenance, service account va incident approval rieng.
- Vault/evidence workflow khong nen dung secret da bi leak lam thanh phan hash thuan SHA256; nen dung HMAC voi key khong lo ra ngoai.

## Dieu toi hoc duoc

NimbusStack giup toi luyen tu duy DevSecOps pentest: doc HTML de tim clue, doc OpenAPI, hieu CI/CD trust boundary, kiem tra registry/deployment policy va giu bang chung qua nhieu stage. Diem quan trong nhat la moi stage khong doc lap; moi output deu co the la input de mo stage sau. Day la cach toi muon tiep can pentest thuc te: co ban do he thong, co bang chung, co tac dong va co khuyen nghi sua loi.
