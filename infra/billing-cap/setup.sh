#!/usr/bin/env bash
# Deploys the hard cap for the iknowaplace-places Google Cloud project (billing off just before the budget is reached).
#
#   bash infra/billing-cap/setup.sh
#
# Needs: gcloud signed in (`gcloud auth login`) as the project's owner, and the
# "iknowaplace cap" budget already sending notifications to the "billing-cap" topic.
# Safe to run again: each step either creates something or leaves it as it is.
set -euo pipefail

PROJECT_ID=iknowaplace-places
REGION=europe-west2 # London
TOPIC=billing-cap
FUNCTION=billing-cap
SA_NAME=billing-cap
SA="$SA_NAME@$PROJECT_ID.iam.gserviceaccount.com"
HERE="$(cd "$(dirname "$0")" && pwd)"

gcloud config set project "$PROJECT_ID"

echo "1. Switching on the Google services the function needs (all within the free tier)…"
gcloud services enable \
  cloudbilling.googleapis.com cloudfunctions.googleapis.com run.googleapis.com \
  cloudbuild.googleapis.com artifactregistry.googleapis.com eventarc.googleapis.com \
  pubsub.googleapis.com logging.googleapis.com

# A brand-new project doesn't have Google's own Eventarc and Pub/Sub agents yet; triggers need them.
gcloud beta services identity create --service=eventarc.googleapis.com --project "$PROJECT_ID" --quiet >/dev/null
gcloud beta services identity create --service=pubsub.googleapis.com --project "$PROJECT_ID" --quiet >/dev/null

echo "2. A dedicated identity for the function, allowed only to manage this project's billing link…"
gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 ||
  gcloud iam service-accounts create "$SA_NAME" --display-name "Billing cap (switches billing off at the budget)"
# "Project Billing Manager" can unlink this project from its billing account. Nothing else.
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member "serviceAccount:$SA" --role roles/billing.projectManager --condition None >/dev/null
# Let the topic's trigger wake the function up (Eventarc delivers Pub/Sub messages as this identity,
# and checks it may use the project's services when the trigger is created).
for role in roles/run.invoker roles/eventarc.eventReceiver roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member "serviceAccount:$SA" --role "$role" --condition None >/dev/null
done

echo "3. Deploying the function (London region, at most 1 copy running)…"
# New permissions take a few minutes to reach every part of Google, so retry a few times.
for attempt in 1 2 3 4 5; do
  if gcloud functions deploy "$FUNCTION" \
  --gen2 --runtime nodejs22 --region "$REGION" \
  --source "$HERE" --entry-point stopBilling \
  --trigger-topic "$TOPIC" \
  --service-account "$SA" --run-service-account "$SA" \
  --set-env-vars "PROJECT_ID=$PROJECT_ID" \
  --memory 256Mi --max-instances 1 \
  --quiet; then
    break
  fi
  [ "$attempt" = 5 ] && { echo "Deploy failed 5 times; see the error above."; exit 1; }
  echo "   …not ready yet (attempt $attempt of 5); waiting 90 seconds for permissions to spread."
  sleep 90
done

echo "Done. Check its logs with:"
echo "  gcloud functions logs read $FUNCTION --gen2 --region $REGION --limit 20"
