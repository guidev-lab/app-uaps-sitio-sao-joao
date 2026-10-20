import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

type PushSubscriptionRow = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth_key: string;
  enabled: boolean;
  created_at: string;
};

type PushJob = {
  user_id: string;
  child_id?: string | null;
  vaccine_code?: string | null;
  notification_type: string;
  title: string;
  body: string;
  url: string;
  dedupe_key: string;
};

type OutboxRow = {
  id: number;
  recipient_user_id: string | null;
  notification_type: string;
  title: string;
  body: string;
  url: string;
  dedupe_key: string;
  created_at: string;
};

function localDateFortaleza(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function localHourFortaleza(now = new Date()) {
  return Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Fortaleza",
    hour: "2-digit",
    hour12: false,
  }).format(now));
}

async function disableSubscription(id: string) {
  await supabase.from("push_subscriptions").update({ enabled: false }).eq("id", id);
}

async function alreadyDelivered(subscriptionId: string, dedupeKey: string) {
  const { data, error } = await supabase
    .from("push_notification_deliveries")
    .select("id")
    .eq("subscription_id", subscriptionId)
    .eq("dedupe_key", dedupeKey)
    .maybeSingle();

  if (error) throw error;
  return !!data;
}

async function deliveredBeforeSubscription(userId: string, dedupeKey: string, subscriptionCreatedAt: string) {
  const { data, error } = await supabase
    .from("push_notification_deliveries")
    .select("id,delivered_at")
    .eq("user_id", userId)
    .eq("dedupe_key", dedupeKey)
    .lt("delivered_at", subscriptionCreatedAt)
    .limit(1);

  if (error) throw error;
  return !!data?.length;
}

async function markDelivered(sub: PushSubscriptionRow, job: PushJob) {
  const { error } = await supabase.from("push_notification_deliveries").insert({
    user_id: job.user_id,
    subscription_id: sub.id,
    dedupe_key: job.dedupe_key,
    notification_type: job.notification_type,
    child_id: job.child_id ?? null,
    vaccine_code: job.vaccine_code ?? null,
  });

  if (error && error.code !== "23505") throw error;
}

async function markOutboxProcessed(id: number) {
  const { error } = await supabase
    .from("push_notification_outbox")
    .update({ processed_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

function getInviteIdFromDedupeKey(dedupeKey: string) {
  const match = /^invite:([0-9a-f-]{36})$/i.exec(String(dedupeKey || "").trim());
  return match?.[1] ?? null;
}

async function shouldSendOutboxItem(item: OutboxRow) {
  if (item.notification_type !== "invite") {
    return { send: true, reason: "not_invite" };
  }

  const inviteId = getInviteIdFromDedupeKey(item.dedupe_key);

  if (!inviteId) {
    console.warn("invite outbox item has invalid dedupe key", {
      outboxId: item.id,
      dedupeKey: item.dedupe_key,
    });
    return { send: false, reason: "invalid_invite_dedupe_key" };
  }

  const { data: invite, error } = await supabase
    .from("guardian_invites")
    .select("id,status,accepted_by,rejected_by,expires_at")
    .eq("id", inviteId)
    .maybeSingle();

  if (error) throw error;

  if (!invite) {
    return { send: false, reason: "invite_not_found" };
  }

  if (invite.status !== "pending") {
    return { send: false, reason: `invite_${invite.status}` };
  }

  if (invite.expires_at && new Date(invite.expires_at).getTime() <= Date.now()) {
    return { send: false, reason: "invite_expired" };
  }

  return { send: true, reason: "pending_invite" };
}


async function isVaccineJobStillEligible(job: PushJob) {
  if (!job.dedupe_key.startsWith("vaccine-group:")) return true;
  const { data, error } = await supabase.rpc("get_due_push_jobs", {
    p_date: localDateFortaleza(),
  });
  if (error) throw error;
  return (data ?? []).some((current: PushJob) => current.dedupe_key === job.dedupe_key);
}

async function reservePushDelivery(subscriptionId: string, dedupeKey: string) {
  const { data, error } = await supabase.rpc("claim_push_delivery_once", {
    p_subscription_id: subscriptionId,
    p_dedupe_key: dedupeKey,
  });
  if (error) throw error;
  return data === true;
}

async function releaseFailedDelivery(subscriptionId: string, dedupeKey: string) {
  const { error } = await supabase.rpc("release_failed_push_claim", {
    p_subscription_id: subscriptionId,
    p_dedupe_key: dedupeKey,
  });
  if (error) console.error("could not release failed push claim", { code: error.code });
}

async function sendJobToUser(job: PushJob) {
  const { data: subscriptions, error } = await supabase
    .from("push_subscriptions")
    .select("id,user_id,endpoint,p256dh,auth_key,enabled,created_at")
    .eq("user_id", job.user_id)
    .eq("enabled", true);

  if (error) throw error;
  if (!subscriptions?.length) return { sent: 0, noSubscription: true };

  let sent = 0;

  for (const sub of subscriptions as PushSubscriptionRow[]) {
    if (await alreadyDelivered(sub.id, job.dedupe_key)) continue;

    // Não reproduz alertas antigos quando uma nova assinatura é criada
    // após troca de conta/reinstalação. Dispositivos que já estavam ativos
    // antes do primeiro envio continuam recebendo normalmente.
    if (await deliveredBeforeSubscription(job.user_id, job.dedupe_key, sub.created_at)) {
      console.log("skipping historical replay on new subscription", {
        subscriptionId: sub.id,
        dedupeKey: job.dedupe_key,
      });
      continue;
    }

    // A dose, o vínculo e as preferências podem mudar entre as consultas.
    if (!(await isVaccineJobStillEligible(job))) continue;
    // Reserva transacional: execuções simultâneas não enviam o mesmo evento.
    if (!(await reservePushDelivery(sub.id, job.dedupe_key))) continue;
    let pushAccepted = false;
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth_key },
        },
        JSON.stringify({
          title: job.title,
          body: job.body,
          url: job.url || "/",
          tag: job.dedupe_key,
          type: job.notification_type,
          childId: job.child_id ?? null,
          vaccineCode: job.vaccine_code ?? null,
        }),
        { TTL: 60 * 60 * 24 }
      );

      pushAccepted = true;
      await markDelivered(sub, job);
      sent++;
    } catch (err: any) {
      const code = Number(err?.statusCode || err?.status || 0);
      console.error("push send failed", {
        subscriptionId: sub.id,
        code,
        message: err?.message,
      });

      // Não liberar uma reserva após aceite pelo provedor: isso geraria duplicação.
      if (!pushAccepted) await releaseFailedDelivery(sub.id, job.dedupe_key);
      if (code === 404 || code === 410) {
        await disableSubscription(sub.id);
      }
    }
  }

  return { sent, noSubscription: false };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const { data: configRows, error: configError } = await supabase.rpc("get_push_vapid_config");

  if (configError || !configRows?.length) {
    console.error("push config unavailable", configError);
    return new Response(JSON.stringify({ error: "push_config_unavailable" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  const config = configRows[0];

  if (!config?.public_key || !config?.private_key || !config?.cron_secret) {
    return new Response(JSON.stringify({ error: "push_config_incomplete" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }

  const requestSecret = req.headers.get("x-cron-secret");

  if (!requestSecret || requestSecret !== config.cron_secret) {
    return new Response("Unauthorized", { status: 401 });
  }

  webpush.setVapidDetails(
    "https://app-uaps-sitio-sao-joao.vercel.app",
    config.public_key,
    config.private_key
  );

  let vaccineJobs = 0;
  let outboxJobs = 0;
  let skippedOutboxJobs = 0;
  let sent = 0;

  try {
    const { data: dueJobs, error: dueError } = await supabase.rpc("get_due_push_jobs", {
      p_date: localDateFortaleza(),
    });

    if (dueError) throw dueError;

    const nowHour = localHourFortaleza();
    for (const row of dueJobs ?? []) {
      // Os lembretes do próprio dia têm janelas independentes e chaves únicas.
      // Não enviar a janela das 08h após as 14h, nem antecipar a janela das 14h.
      if (row.notification_type === "today_08" && (nowHour < 8 || nowHour >= 14)) continue;
      if (row.notification_type === "today_14" && nowHour < 14) continue;
      vaccineJobs++;
      // Reconsulta o estado da dose antes do envio: realização ou revogação
      // de acesso após a primeira consulta impede lembretes posteriores.
      const { data: latestJobs, error: latestError } = await supabase.rpc("get_due_push_jobs", { p_date: localDateFortaleza() });
      if (latestError) throw latestError;
      if (!(latestJobs ?? []).some((job: PushJob) => job.dedupe_key === row.dedupe_key)) continue;
      const result = await sendJobToUser(row as PushJob);
      sent += result.sent;
    }

    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: outbox, error: outboxError } = await supabase
      .from("push_notification_outbox")
      .select("id,recipient_user_id,notification_type,title,body,url,dedupe_key,created_at")
      .is("processed_at", null)
      .gte("created_at", cutoff)
      .order("created_at", { ascending: true })
      .limit(100);

    if (outboxError) throw outboxError;

    for (const item of (outbox ?? []) as OutboxRow[]) {
      if (!item.recipient_user_id) {
        await markOutboxProcessed(item.id);
        skippedOutboxJobs++;
        continue;
      }

      const eligibility = await shouldSendOutboxItem(item);

      if (!eligibility.send) {
        console.log("skipping obsolete outbox notification", {
          outboxId: item.id,
          notificationType: item.notification_type,
          dedupeKey: item.dedupe_key,
          reason: eligibility.reason,
        });

        await markOutboxProcessed(item.id);
        skippedOutboxJobs++;
        continue;
      }

      outboxJobs++;

      const result = await sendJobToUser({
        user_id: item.recipient_user_id,
        notification_type: item.notification_type,
        title: item.title,
        body: item.body,
        url: item.url,
        dedupe_key: item.dedupe_key,
      });

      if (result.sent > 0) {
        await markOutboxProcessed(item.id);
      }

      sent += result.sent;
    }

    return new Response(JSON.stringify({
      ok: true,
      vaccineJobs,
      outboxJobs,
      skippedOutboxJobs,
      sent,
      localDate: localDateFortaleza(),
      localHour: localHourFortaleza(),
    }), {
      headers: { "content-type": "application/json" },
    });
  } catch (error) {
    console.error("push worker error", error);

    return new Response(JSON.stringify({
      ok: false,
      error: String(error),
    }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
});
